"""Gentle, honest photo enhancement: true colour and light, sharper detail, nothing invented."""

import hashlib
import os
from functools import lru_cache
from pathlib import Path

import cv2
import numpy as np

UPSCALER_SHA256 = "8dc7edb9ac80ccdc30c3a5dca6616509367f05fbc184ad95b731f05bece96292"
UPSCALE_BELOW_PX = 1100
MIN_SIDE_PX = 320


class PhotoRejectedError(ValueError):
    """The image is too small or unreadable to use."""


def decode(data: bytes) -> np.ndarray:
    image = cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        raise PhotoRejectedError("unreadable image")
    if min(image.shape[:2]) < MIN_SIDE_PX:
        raise PhotoRejectedError("image too small")
    return image


def balance_colour(image: np.ndarray) -> np.ndarray:
    """Grey-world white balance, held to small corrections so warm rooms stay warm."""
    means = image.reshape(-1, 3).mean(axis=0)
    gains = np.clip(means.mean() / np.maximum(means, 1), 0.9, 1.1)
    return np.clip(image * gains, 0, 255).astype(np.uint8)


def lift_light(image: np.ndarray) -> np.ndarray:
    """Local contrast and a soft lift for dim interiors, blended back for a natural look."""
    lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
    lightness, a_channel, b_channel = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=1.8, tileGridSize=(8, 8))
    contrasted = cv2.addWeighted(clahe.apply(lightness), 0.55, lightness, 0.45, 0)

    mean = float(contrasted.mean())
    if mean < 120:
        gamma = 0.75 + 0.25 * (mean / 120)
        table = ((np.arange(256) / 255.0) ** gamma * 255).astype(np.uint8)
        contrasted = cv2.LUT(contrasted, table)

    return cv2.cvtColor(cv2.merge((contrasted, a_channel, b_channel)), cv2.COLOR_LAB2BGR)


def sharpen(image: np.ndarray, amount: float = 0.35) -> np.ndarray:
    blurred = cv2.GaussianBlur(image, (0, 0), sigmaX=1.2)
    return cv2.addWeighted(image, 1 + amount, blurred, -amount, 0)


@lru_cache(maxsize=1)
def _load_upscaler():
    """Loads Real-ESRGAN (general x4 v3) once, after checking the weights are the expected file."""
    path = Path(os.environ.get("RENDER_MODEL_PATH", "models/realesr-general-x4v3.pth"))
    if not path.exists():
        return None
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest != UPSCALER_SHA256:
        raise RuntimeError("Upscaler weights do not match the pinned checksum")

    import torch
    from spandrel import ModelLoader

    torch.set_num_threads(max(1, os.cpu_count() or 1))
    model = ModelLoader(device="cpu").load_from_file(str(path))
    return model.eval()


def upscale(image: np.ndarray) -> np.ndarray:
    """Doubles the resolution of small photos; returns them unchanged without the model."""
    model = _load_upscaler()
    if model is None or min(image.shape[:2]) >= UPSCALE_BELOW_PX:
        return image

    import torch

    height, width = image.shape[:2]
    # The model is 4x; feeding a half-size image and getting back 2x keeps CPU time low.
    small = cv2.resize(image, (width // 2, height // 2), interpolation=cv2.INTER_AREA)
    tensor = torch.from_numpy(small[:, :, ::-1].copy()).permute(2, 0, 1).float().div(255)
    with torch.inference_mode():
        output = model(tensor.unsqueeze(0)).squeeze(0).clamp(0, 1)
    result = (output.permute(1, 2, 0).numpy()[:, :, ::-1] * 255).round().astype(np.uint8)
    return cv2.resize(result, (width * 2, height * 2), interpolation=cv2.INTER_AREA)


def fit_width(image: np.ndarray, width: int) -> np.ndarray:
    height, current = image.shape[:2]
    if current <= width:
        return image
    return cv2.resize(image, (width, round(height * width / current)), interpolation=cv2.INTER_AREA)


def quality_score(image: np.ndarray) -> float:
    """Higher for sharp, well-exposed, landscape photos: used to pick the hero image."""
    grey = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    sharpness = cv2.Laplacian(grey, cv2.CV_64F).var()
    exposure = 1 - abs(float(grey.mean()) - 135) / 135
    height, width = grey.shape
    landscape = 1.25 if width >= height * 1.2 else 1.0
    return float(np.log1p(sharpness)) * max(exposure, 0.2) * landscape


def enhance(image: np.ndarray, width: int) -> np.ndarray:
    improved = sharpen(lift_light(balance_colour(image)))
    return fit_width(upscale(improved), width)


def encode_webp(image: np.ndarray, quality: int = 80) -> bytes:
    ok, buffer = cv2.imencode(".webp", image, [cv2.IMWRITE_WEBP_QUALITY, quality])
    if not ok:
        raise RuntimeError("Could not encode image")
    return buffer.tobytes()
