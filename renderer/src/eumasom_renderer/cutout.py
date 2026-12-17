"""Hero cutouts: the dish (or piece) with its background removed, for designs that float one
photo on their own background.

Every candidate photo has its subject separated with a small segmentation model (IS-Net,
general use). The photo whose subject comes out cleanest wins: crisp edges, one whole subject,
nothing cut off at the frame, and a sensible size. When no photo separates cleanly the page
keeps its ordinary hero, so a ragged cutout is never published.
"""

from __future__ import annotations

import hashlib
import os
from dataclasses import dataclass
from pathlib import Path

import cv2
import numpy as np
import requests

MODEL_URL = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx"
# The file is checked against this before it is ever loaded.
MODEL_SHA256 = "60920e99c45464f2ba57bee2ad08c919a52bbf852739e96947fbb4358c0d964a"
MODEL_SIZE = 1024

# Below this score no cutout is published.
MIN_SCORE = 0.55
# Photos tried per sample, best first.
MAX_CANDIDATES = 6


@dataclass(frozen=True)
class Cutout:
    index: int
    score: float
    rgba: np.ndarray  # height x width x 4, uint8


def model_path() -> Path:
    folder = Path(os.environ.get("RENDER_MODEL_DIR", Path.home() / ".cache" / "eumasom" / "models"))
    return folder / "isnet-general-use.onnx"


def _sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1 << 20), b""):
            digest.update(chunk)
    return digest.hexdigest()


def ensure_model() -> Path:
    """Downloads the model once and refuses any file that does not match its fingerprint."""
    path = model_path()
    if path.exists() and _sha256(path) == MODEL_SHA256:
        return path
    path.parent.mkdir(parents=True, exist_ok=True)
    partial = path.with_suffix(".part")
    with requests.get(MODEL_URL, stream=True, timeout=120) as response:
        response.raise_for_status()
        with partial.open("wb") as handle:
            for chunk in response.iter_content(1 << 20):
                handle.write(chunk)
    if _sha256(partial) != MODEL_SHA256:
        partial.unlink(missing_ok=True)
        raise RuntimeError("cutout model did not match its fingerprint; not used")
    partial.replace(path)
    return path


_session = None


def _model():
    global _session
    if _session is None:
        import onnxruntime  # loaded only when a design needs a cutout

        options = onnxruntime.SessionOptions()
        options.intra_op_num_threads = os.cpu_count() or 2
        _session = onnxruntime.InferenceSession(
            str(ensure_model()), options, providers=["CPUExecutionProvider"]
        )
    return _session


def subject_mask(image: np.ndarray) -> np.ndarray:
    """How sure the model is that each pixel belongs to the subject, from 0 to 1."""
    height, width = image.shape[:2]
    rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    small = cv2.resize(rgb, (MODEL_SIZE, MODEL_SIZE), interpolation=cv2.INTER_AREA)
    scaled = small.astype(np.float32) / max(float(small.max()), 1e-6)
    tensor = ((scaled - 0.5) / 1.0).transpose(2, 0, 1)[None].astype(np.float32)
    session = _model()
    output = session.run(None, {session.get_inputs()[0].name: tensor})[0][0, 0]
    low, high = float(output.min()), float(output.max())
    mask = (output - low) / max(high - low, 1e-6)
    return cv2.resize(mask, (width, height), interpolation=cv2.INTER_LINEAR)


def cut_score(mask: np.ndarray) -> float:
    """How cleanly a subject separates: 0 (unusable) to 1 (a clean, whole subject)."""
    solid = (mask > 0.5).astype(np.uint8)
    area = float(solid.mean())
    if area < 0.05:
        return 0.0
    # Crisp: most pixels are clearly in or clearly out.
    crisp = float(np.mean(np.abs(mask - 0.5) * 2))
    # Whole: the subject stays inside the frame instead of running off its edges.
    band = max(2, int(0.015 * max(solid.shape)))
    border = np.concatenate(
        [
            solid[:band].ravel(),
            solid[-band:].ravel(),
            solid[:, :band].ravel(),
            solid[:, -band:].ravel(),
        ]
    )
    inside = max(0.0, 1.0 - 3.0 * float(border.mean()))
    # One piece: the largest part holds almost all of the subject.
    count, labels, stats, _ = cv2.connectedComponentsWithStats(solid)
    largest = stats[1:, cv2.CC_STAT_AREA].max() if count > 1 else 0
    single = float(largest) / max(float(solid.sum()), 1.0)
    # A good size: neither a speck nor the whole picture.
    sized = max(0.0, 1.0 - abs(area - 0.4) / 0.4)
    return round(0.35 * crisp + 0.3 * inside + 0.2 * single + 0.15 * sized, 4)


def to_rgba(image: np.ndarray, mask: np.ndarray, pad: float = 0.03) -> np.ndarray:
    """The subject on a clear background, cropped to it with a little room around."""
    alpha = np.clip((mask - 0.15) / 0.7, 0, 1)
    alpha = cv2.GaussianBlur(alpha, (0, 0), 0.8)
    # Where the subject runs off the photo (a plate cut by the frame), it fades out softly
    # instead of ending in a hard straight line.
    height, width = alpha.shape
    ramp = 0.07 * max(height, width)
    ys = np.minimum(np.arange(height), np.arange(height)[::-1])[:, None]
    xs = np.minimum(np.arange(width), np.arange(width)[::-1])[None, :]
    alpha = alpha * np.clip(np.minimum(ys, xs) / ramp, 0, 1)
    rgba = np.dstack([image, (alpha * 255).astype(np.uint8)])
    ys, xs = np.nonzero(alpha > 0.05)
    if len(xs) == 0:
        return rgba
    height, width = alpha.shape
    margin = int(pad * max(height, width))
    top, bottom = max(0, ys.min() - margin), min(height, ys.max() + margin + 1)
    left, right = max(0, xs.min() - margin), min(width, xs.max() + margin + 1)
    return rgba[top:bottom, left:right]


def ranked_cutouts(
    images: list[np.ndarray], keep: int = 1, min_score: float = MIN_SCORE
) -> list[Cutout]:
    """Tries each photo and returns the cleanest cutouts, best first, that are good enough."""
    found: list[Cutout] = []
    for index, image in enumerate(images[:MAX_CANDIDATES]):
        mask = subject_mask(image)
        score = cut_score(mask)
        if score >= min_score:
            found.append(Cutout(index, score, to_rgba(image, mask)))
    found.sort(key=lambda cut: cut.score, reverse=True)
    return found[:keep]


def best_cutout(images: list[np.ndarray], min_score: float = MIN_SCORE) -> Cutout | None:
    """The one photo whose subject separates best, if any is good enough."""
    ranked = ranked_cutouts(images, 1, min_score)
    return ranked[0] if ranked else None
