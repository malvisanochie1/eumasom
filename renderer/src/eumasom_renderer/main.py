"""Processes queued jobs: enhance photos, build each business's finished page, film it, publish.

Logs only ever hold counts and job numbers, because this repository and its logs are public.
"""

import os
import re
import shutil
import subprocess  # noqa: S404 (runs ffmpeg with fixed arguments)
import sys
import tempfile
import time
from dataclasses import dataclass, field
from datetime import UTC, datetime
from pathlib import Path

import cv2
import requests
from pydantic import ValidationError

from .config import Config, load_config
from .cutout import ranked_cutouts
from .film.capture import capture, capture_shop
from .film.compose import VOICEOVER, render_film
from .jobs import SHOP_NICHES, RenderJob
from .photos.enhance import (
    PhotoRejectedError,
    decode,
    encode_webp,
    enhance,
    fit_width,
    quality_score,
)
from .photos.palette import build_palette
from .publish.firebase import MANIFEST_KEY, FirebasePublisher, Release
from .publish.github_pages import GitHubPagesMirror
from .publish.pages import build_page, build_static, files_under, serve
from .storage import Storage

HERO_WIDTH = 1600
# Designs that float one dish, cut from its background, on their own backdrop.
CUTOUT_TEMPLATES = frozenset(
    {
        "bite",
        "feast",
        "crown",
        "savor",
        "bare",
        "fern",
        "nova",
        "chic",
        "stack",
        "zest",
        "platter",
        "ember",
        "noir",
    }
)
# Designs that also feature a second dish further down the page.
SECOND_CUTOUT_TEMPLATES = frozenset({"feast", "zest"})
# Designs whose cut-out is a person standing on the design (a circle, a shape), so a photo of
# the item being worn is cut out first.
PERSON_CUTOUT_TEMPLATES = frozenset({"fern", "nova", "chic"})
CUTOUT_WIDTH = 1400
GALLERY_WIDTH = 1200
# Phones load these smaller copies, published beside the full photos.
SMALL_WIDTH = 900
MAX_GALLERY = 24
# The layouts a business can pick; each gets a fixed showcase page at /designs/<layout>/.
LAYOUTS = ("nest", "atlas", "regent", "classic", "gala", "folio")
SHOWCASE_KEY = "site/showcase.json"
STYLE_KEY = "site/style.json"
# Films that already carry the narration; older silent films get it a few at a time.
VOICED_PREFIX = "film-voice/v1/"
VOICE_PER_RUN = int(os.environ.get("RENDER_VOICE_PER_RUN", "6"))
# Shops whose film is the full advert (every feature of their package); older ones are remade.
SHOP_FILM_PREFIX = "film-shop/v4/"
REFILM_PER_RUN = int(os.environ.get("RENDER_REFILM_PER_RUN", "3"))
# Page files a film needs beside the page, fetched from the live site rather than storage.
PAGE_PHOTOS = ("hero.webp", "hero-sm.webp", "hero-cut.webp", "offer-cut.webp")
# The rebuild marker that asks for every page, not one business's.
ALL_PAGES = "_all"
# Shortlets show at /designs/<layout>/, event centres at /designs/<layout>/venue/.
SHOWCASE_FOLDERS = {"shortlet": "", "event_centre": "venue/"}
# Shop designs show at /designs/<design>/shop/, always with the approved Denim City sample while
# it is live, so the dashboard's shop templates never change under you.
SHOP_DESIGNS = (
    "glam",
    "shop",
    "glow",
    "crown",
    "silk",
    "blush",
    "velvet",
    "bare",
    "blossom",
    "amber",
    "luna",
    "fern",
    "pearl",
    "nova",
    "chic",
)
SHOP_SHOWCASE = os.environ.get("RENDER_SHOP_SHOWCASE", "the-denimcity-lagos-cvsvt")
COVER_SIZE = (1200, 630)
MIN_PHOTOS = 3
# Gallery photos are served from the page's own folder: /d/<slug>/photo-1.webp.
PAGE_MEDIA_BASE = "/d"
# Photos that make a good first impression, best first; the rest still go in the gallery.
HERO_KINDS = ("living", "exterior", "pool", "view", "hall", "bedroom", "dining", "decor")


def log(message: str) -> None:
    print(message, flush=True)  # noqa: T201


@dataclass
class Finished:
    """A job whose page is ready, waiting for the release that makes it live."""

    slug: str
    page_dir: Path


@dataclass
class RunState:
    finished: list[Finished] = field(default_factory=list)
    failed: list[tuple[str, str]] = field(default_factory=list)


def cover_image(hero) -> bytes:  # noqa: ANN001 (an OpenCV image)
    """A 1200×630 crop of the hero, the shape link previews expect."""
    height, width = hero.shape[:2]
    target_ratio = COVER_SIZE[0] / COVER_SIZE[1]
    if width / height > target_ratio:
        new_width = int(height * target_ratio)
        left = (width - new_width) // 2
        cropped = hero[:, left : left + new_width]
    else:
        new_height = int(width / target_ratio)
        top = (height - new_height) // 2
        cropped = hero[top : top + new_height, :]
    resized = cv2.resize(cropped, COVER_SIZE, interpolation=cv2.INTER_AREA)
    ok, buffer = cv2.imencode(".jpg", resized, [cv2.IMWRITE_JPEG_QUALITY, 84])
    if not ok:
        raise RuntimeError("Could not encode cover")
    return buffer.tobytes()


def prepare_photos(storage: Storage, job: RenderJob, media_dir: Path) -> tuple[dict, dict, bytes]:
    """Enhances the photos, stores the gallery privately and keeps local copies for the page."""
    kinds = job.draft.photoKinds or []
    images: list[tuple[object, str | None]] = []
    kept: list[int] = []
    for index, key in enumerate(job.draft.sourcePhotos):
        try:
            images.append(
                (decode(storage.get_bytes(key)), kinds[index] if index < len(kinds) else None)
            )
            kept.append(index)
        except PhotoRejectedError:
            continue
    if len(images) < MIN_PHOTOS:
        raise PhotoRejectedError("not enough usable photos")
    if job.draft.niche in SHOP_NICHES:
        text = job.draft.photoText or []
        clean = [index < len(text) and not text[index] for index in kept]
        return shop_photos(
            storage,
            job.slug,
            images,
            kept,
            media_dir,
            clean,
            cutouts=(
                (2 if job.draft.template in SECOND_CUTOUT_TEMPLATES else 1)
                if job.draft.template in CUTOUT_TEMPLATES
                else 0
            ),
            person=job.draft.template in PERSON_CUTOUT_TEMPLATES,
        )

    def hero_rank(entry: tuple[object, str | None]) -> tuple[int, float]:
        kind = entry[1]
        preference = len(HERO_KINDS) - HERO_KINDS.index(kind) if kind in HERO_KINDS else 0
        return (preference if kinds else 0, quality_score(entry[0]))

    # The hero is the best photo of the most inviting kind; the gallery follows by quality.
    hero_entry = max(images, key=hero_rank)
    rest = sorted(
        (entry for entry in images if entry is not hero_entry),
        key=lambda entry: quality_score(entry[0]),
        reverse=True,
    )
    ranked = [hero_entry[0], *(entry[0] for entry in rest)]
    slug = job.slug
    media_dir.mkdir(parents=True, exist_ok=True)

    hero = enhance(ranked[0], HERO_WIDTH)
    hero_bytes = encode_webp(hero, 82)
    (media_dir / "hero.webp").write_bytes(hero_bytes)
    (media_dir / "hero-sm.webp").write_bytes(encode_webp(fit_width(hero, SMALL_WIDTH), 78))
    storage.put_bytes(f"media/{slug}/hero.webp", hero_bytes, "image/webp")

    gallery = []
    for index, image in enumerate(ranked[1 : MAX_GALLERY + 1], start=1):
        finished = enhance(image, GALLERY_WIDTH)
        data = encode_webp(finished)
        (media_dir / f"photo-{index}.webp").write_bytes(data)
        (media_dir / f"photo-{index}-sm.webp").write_bytes(
            encode_webp(fit_width(finished, SMALL_WIDTH), 78)
        )
        storage.put_bytes(f"media/{slug}/photo-{index}.webp", data, "image/webp")
        gallery.append(f"media/{slug}/photo-{index}.webp")

    photos: dict = {"hero": f"media/{slug}/hero.webp", "gallery": gallery, "small": True}
    if kinds:
        photos["kinds"] = [entry[1] for entry in rest[: len(gallery)]]
    return photos, build_palette(ranked[:4]), cover_image(hero)


def shop_photos(
    storage: Storage,
    slug: str,
    images: list[tuple[object, str | None]],
    kept: list[int],
    media_dir: Path,
    clean: list[bool] | None = None,
    cutouts: int = 0,
    person: bool = False,
) -> tuple[dict, dict, bytes]:
    """A shop's photos stay in posting order, so photo N is product N. The hero is the
    sharpest clean photo, with no price or writing laid over it, preferring the item being
    worn; only when every photo carries writing does one of those lead."""
    media_dir.mkdir(parents=True, exist_ok=True)
    flags = clean or []
    unmarked = [entry for index, entry in enumerate(images) if index < len(flags) and flags[index]]
    pool = unmarked or images
    worn = [entry for entry in pool if entry[1] == "worn"]
    hero_source = max(worn or pool, key=lambda entry: quality_score(entry[0]))[0]
    hero = enhance(hero_source, HERO_WIDTH)
    hero_bytes = encode_webp(hero, 82)
    (media_dir / "hero.webp").write_bytes(hero_bytes)
    (media_dir / "hero-sm.webp").write_bytes(encode_webp(fit_width(hero, SMALL_WIDTH), 78))
    storage.put_bytes(f"media/{slug}/hero.webp", hero_bytes, "image/webp")

    gallery = []
    for index, (image, _kind) in enumerate(images[:MAX_GALLERY], start=1):
        finished = enhance(image, GALLERY_WIDTH)
        data = encode_webp(finished)
        (media_dir / f"photo-{index}.webp").write_bytes(data)
        (media_dir / f"photo-{index}-sm.webp").write_bytes(
            encode_webp(fit_width(finished, SMALL_WIDTH), 78)
        )
        storage.put_bytes(f"media/{slug}/photo-{index}.webp", data, "image/webp")
        gallery.append(f"media/{slug}/photo-{index}.webp")

    # A person stands on the design's shape, so a photo of the item being worn is cut out.
    cut_pool = (worn or pool) if person else pool
    cuts = hero_cutouts(storage, slug, cut_pool, media_dir, cutouts) if cutouts else []

    photos: dict = {
        "hero": f"media/{slug}/hero.webp",
        **({"cutout": cuts[0]} if cuts else {}),
        **({"offerCutout": cuts[1]} if len(cuts) > 1 else {}),
        "gallery": gallery,
        "small": True,
        "kinds": [kind or "product" for _image, kind in images[: len(gallery)]],
        # Which photos carry no price or writing, so pages keep those for decorative spots.
        **({"clean": [bool(flag) for flag in flags[: len(gallery)]]} if any(flags) else {}),
        # Which of the draft's photos made it, so each product keeps its own picture.
        "kept": kept[: len(gallery)],
    }
    return photos, build_palette([entry[0] for entry in images[:4]]), cover_image(hero)


CUTOUT_NAMES = ("hero-cut.webp", "offer-cut.webp")


def hero_cutouts(
    storage: Storage,
    slug: str,
    pool: list[tuple[object, str | None]],
    media_dir: Path,
    keep: int = 1,
) -> list[str]:
    """The clean photos whose subjects separate best, with their backgrounds removed, for designs
    that float a dish on their own background. Any problem leaves the ordinary hero in place."""
    try:
        ranked = sorted(pool, key=lambda entry: quality_score(entry[0]), reverse=True)
        cuts = ranked_cutouts([entry[0] for entry in ranked], min(keep, len(CUTOUT_NAMES)))
        if not cuts:
            log("Cutout: no photo separated cleanly; the page keeps its hero")
            return []
        keys = []
        for cut, name in zip(cuts, CUTOUT_NAMES, strict=False):
            rgba = fit_width(cut.rgba, CUTOUT_WIDTH)
            ok, buffer = cv2.imencode(".webp", rgba, [cv2.IMWRITE_WEBP_QUALITY, 86])
            if not ok:
                break
            data = buffer.tobytes()
            (media_dir / name).write_bytes(data)
            storage.put_bytes(f"media/{slug}/{name}", data, "image/webp")
            keys.append(f"media/{slug}/{name}")
        log(f"Cutout: {len(keys)} made, best score {cuts[0].score}")
        return keys
    except (RuntimeError, OSError, ValueError, requests.RequestException) as error:
        log(f"Cutout skipped: {type(error).__name__}")
        return []


def process_job(
    storage: Storage, config: Config, job: RenderJob, font_dir: Path, workdir: Path
) -> Finished:
    slug = job.slug
    local_site = workdir / "local"
    build_static(config.site_cli, local_site)
    photos, palette, cover = prepare_photos(storage, job, local_site / "media" / slug)
    sample = {**job.draft.model_dump(mode="json"), "photos": photos, "palette": palette}
    kept = photos.pop("kept", None)
    if kept is not None and sample.get("products"):
        # A photo that couldn't be read takes its product out with it.
        sample["products"] = [
            sample["products"][index] for index in kept if index < len(sample["products"])
        ]
    storage.put_json(f"demos/{slug}.json", sample)

    # Screenshots come from a local copy, so nothing needs to be live yet.
    local_page = local_site / "d" / slug
    build_page(
        config.site_cli, sample, local_page, f"{config.samples_url}/d/{slug}/", "/media", True
    )
    for name in ("hero.webp", *CUTOUT_NAMES):
        if (local_site / "media" / slug / name).exists():
            shutil.copy(local_site / "media" / slug / name, local_page / name)
    with serve(local_site) as address:
        shoot = capture_shop if job.draft.niche in SHOP_NICHES else capture
        screens = shoot(f"{address}/d/{slug}/", os.environ.get("CHROME_PATH") or None)

    video, poster = render_film(screens, job.draft.business.name, palette, font_dir, workdir)
    storage.put_bytes(f"media/{slug}/film.mp4", video.read_bytes(), "video/mp4")
    storage.put_json(f"{VOICED_PREFIX}{slug}.json", {"voicedAt": time.time()})
    if job.draft.niche in SHOP_NICHES:
        storage.put_json(f"{SHOP_FILM_PREFIX}{slug}.json", {"filmedAt": time.time()})
    storage.put_bytes(f"media/{slug}/poster.jpg", poster.read_bytes(), "image/jpeg")

    # The public page: finished HTML, its colours, its photos and the link-preview cover.
    # Photos are published beside the page, so viewing a sample never touches file storage.
    page_dir = workdir / "public"
    build_page(
        config.site_cli,
        sample,
        page_dir,
        f"{config.samples_url}/d/{slug}/",
        PAGE_MEDIA_BASE,
        layouts=True,
    )
    for photo in (local_site / "media" / slug).glob("*.webp"):
        shutil.copy(photo, page_dir / photo.name)
    (page_dir / "cover.jpg").write_bytes(cover)
    return Finished(slug=slug, page_dir=page_dir)


def write_manifest(storage: Storage, slug: str, error: str | None) -> None:
    storage.put_json(
        f"done/{slug}.json",
        {
            "slug": slug,
            "ok": error is None,
            "error": error,
            "finishedAt": datetime.now(UTC).isoformat(),
        },
    )
    storage.delete(f"queue/{slug}.json")
    # The original downloads are only needed until the enhanced copies exist.
    storage.delete_prefix(f"raw/{slug}/")


def run_jobs(storage: Storage, config: Config, root: Path, font_dir: Path) -> RunState:
    state = RunState()
    started = time.monotonic()
    queued = storage.list_keys("queue/")
    log(f"Jobs waiting: {len(queued)}")

    for number, (key, _) in enumerate(queued[: config.max_jobs], start=1):
        if time.monotonic() - started > config.time_budget_seconds:
            log("Time budget reached; the rest wait for the next run.")
            break
        slug = key.removeprefix("queue/").removesuffix(".json")
        workdir = root / f"job-{number}"
        workdir.mkdir()
        try:
            job = RenderJob.model_validate(storage.get_json(key))
            if job.slug != slug:
                raise ValueError("job does not match its key")
            state.finished.append(process_job(storage, config, job, font_dir, workdir))
            log(f"Job {number}: built")
        except ValidationError as error:
            state.failed.append((slug, type(error).__name__))
            log(f"Job {number}: rejected")
        except (PhotoRejectedError, ValueError) as error:
            state.failed.append((slug, str(error)[:200]))
            log(f"Job {number}: rejected")
        except RuntimeError as error:
            # Our own failure messages carry no personal data, so they are safe to log.
            reason = str(error)[:160]
            state.failed.append((slug, f"render failed: {reason}"))
            log(f"Job {number}: failed ({reason})")
        except FileNotFoundError as error:
            # A missing program or file: its name says what to install, and holds no personal data.
            missing = Path(str(error.filename or "unknown")).name
            state.failed.append((slug, f"render failed: missing {missing}"))
            log(f"Job {number}: failed (missing {missing})")
        except Exception as error:  # noqa: BLE001 (one bad job must not stop the queue)
            state.failed.append((slug, f"render failed: {type(error).__name__}"))
            log(f"Job {number}: failed ({type(error).__name__})")
    return state


def add_missing_cutouts(storage: Storage, slug: str, sample: dict, page_dir: Path) -> bool:
    """A sample moved to a design that floats a cut-out gets one made from its own photos, so
    the rebuilt page looks the way the design was drawn. Returns whether the sample changed."""
    template = sample.get("template")
    if sample.get("niche") not in SHOP_NICHES or template not in CUTOUT_TEMPLATES:
        return False
    photos = sample.get("photos") or {}
    wanted = 2 if template in SECOND_CUTOUT_TEMPLATES else 1
    have = 1 if photos.get("cutout") else 0
    have += 1 if photos.get("offerCutout") else 0
    if have >= wanted:
        return False
    kinds = photos.get("kinds") or []
    images: list[tuple[object, str | None]] = []
    for index, key in enumerate(photos.get("gallery") or []):
        try:
            images.append(
                (decode(storage.get_bytes(key)), kinds[index] if index < len(kinds) else None)
            )
        except Exception:  # noqa: BLE001, S112 (an unreadable photo is left out)
            continue
    if not images:
        return False
    worn = [entry for entry in images if entry[1] == "worn"]
    pool = (worn or images) if template in PERSON_CUTOUT_TEMPLATES else images
    cuts = hero_cutouts(storage, slug, pool, page_dir, wanted)
    if not cuts:
        return False
    photos["cutout"] = cuts[0]
    if len(cuts) > 1:
        photos["offerCutout"] = cuts[1]
    sample["photos"] = photos
    return True


def rebuild_pages(
    storage: Storage, config: Config, root: Path, skip: set[str], only: set[str] | None = None
) -> dict[str, str]:
    """Rebuilds published sample pages with the current templates, keeping their photos."""
    files: dict[str, str] = {}
    published: dict[str, str] = storage.get_json_or("site/manifest.json", {})
    for key, _ in storage.list_keys("demos/"):
        slug = key.removeprefix("demos/").removesuffix(".json")
        if slug in skip or (only is not None and slug not in only):
            continue
        try:
            sample = storage.get_json(key)
            page_dir = root / "rebuild" / slug
            page_dir.mkdir(parents=True, exist_ok=True)
            media_base = PAGE_MEDIA_BASE
            # Older pages had their photos in file storage; copy them beside the page once.
            for photo_key in sample["photos"]["gallery"]:
                name = photo_key.rsplit("/", 1)[-1]
                if f"/d/{slug}/{name}" in published:
                    continue
                try:
                    (page_dir / name).write_bytes(storage.get_bytes(photo_key))
                except Exception:  # noqa: BLE001 (storage limits: keep serving from storage)
                    media_base = config.media_base_url
                    break
            if add_missing_cutouts(storage, slug, sample, page_dir):
                storage.put_json(key, sample)
            build_page(
                config.site_cli,
                sample,
                page_dir,
                f"{config.samples_url}/d/{slug}/",
                media_base,
                layouts=media_base == PAGE_MEDIA_BASE,
            )
            files.update(files_under(page_dir, f"/d/{slug}"))
        except Exception as error:  # noqa: BLE001 (one old sample must not stop the rest)
            log(f"Rebuild skipped one sample ({type(error).__name__})")
    log(f"Rebuilt {len({path.split('/')[2] for path in files})} sample pages")
    return files


def showcase_pages(
    storage: Storage, config: Config, root: Path, gone: set[str]
) -> dict[str, bytes]:
    """Fixed pages that show each layout with a real live sample, one per kind of business.

    The same sample is used until it is taken down, so the links in the dashboard keep showing
    the same example. Only samples whose photos are published beside the page can be used.
    """
    published: dict[str, str] = storage.get_json_or("site/manifest.json", {})
    live = {
        path.split("/")[2]
        for path in published
        if path.startswith("/d/") and path.endswith("/photo-1.webp")
    } - gone
    chosen: dict[str, str] = storage.get_json_or(SHOWCASE_KEY, {})

    def passed_photo_check(sample: dict) -> bool:
        # Only samples whose photos were checked and labelled, so the example never shows a
        # flyer or a crowd; samples found to have too few real photos are left out.
        return bool(sample.get("photos", {}).get("kinds")) and sample.get("photoKinds") != []

    picked: dict[str, dict] = {}
    for niche in SHOWCASE_FOLDERS:
        slug = chosen.get(niche)
        if slug in live:
            sample = storage.get_json_or(f"demos/{slug}.json", None)
            if sample and passed_photo_check(sample):
                picked[niche] = sample
    if len(picked) < len(SHOWCASE_FOLDERS):
        # Choose afresh from up to 30 live samples: the one with the most photos wins.
        kept = set(picked)
        for slug in sorted(live)[:40]:
            sample = storage.get_json_or(f"demos/{slug}.json", None)
            niche = sample.get("niche") if sample else None
            if niche not in SHOWCASE_FOLDERS or niche in kept or not passed_photo_check(sample):
                continue
            best = picked.get(niche)
            if best is None or len(sample["photos"]["gallery"]) > len(best["photos"]["gallery"]):
                picked[niche] = sample

    files: dict[str, bytes] = {}
    for niche, sample in picked.items():
        slug = sample["slug"]
        out = root / "showcase" / niche
        build_page(
            config.site_cli,
            sample,
            out,
            f"{config.samples_url}/d/{slug}/",
            PAGE_MEDIA_BASE,
            layouts=True,
        )
        for layout in LAYOUTS:
            page = out / "l" / layout / "index.html"
            files[f"/designs/{layout}/{SHOWCASE_FOLDERS[niche]}index.html"] = page.read_bytes()
    shop = pick_shop_showcase(storage, live)
    if shop:
        out = root / "showcase" / "shop"
        shop = with_clean_flags(shop)
        for design in SHOP_DESIGNS:
            build_page(
                config.site_cli,
                {**shop, "template": design},
                out / design,
                f"{config.samples_url}/d/{shop['slug']}/",
                PAGE_MEDIA_BASE,
            )
            page = (out / design / "index.html").read_bytes()
            files[f"/designs/{design}/shop/index.html"] = point_hero_home(page, shop["slug"])
            links = out / design / "links" / "index.html"
            if links.exists():
                # Its addresses are absolute, pointing at the sample's own page and photos.
                files[f"/designs/{design}/shop/links/index.html"] = links.read_bytes()

    choice = {niche: sample["slug"] for niche, sample in picked.items()}
    if choice != chosen:
        storage.put_json(SHOWCASE_KEY, choice)
    return files


HERO_FILE = re.compile(rb'(?<=["\s,])(hero(?:-sm)?\.webp)')


def point_hero_home(page: bytes, slug: str) -> bytes:
    """The page looks for its hero beside it, in both its src and its srcset; the showcase sits
    elsewhere, so every hero file is pointed at the sample's own folder."""
    return HERO_FILE.sub(lambda match: f"/d/{slug}/".encode() + match.group(1), page)


def with_clean_flags(sample: dict) -> dict:
    """Samples made before photos carried a clean flag still hold the photo check's writing
    flags; when those line up with the gallery, they say which photos are clean."""
    photos = sample.get("photos") or {}
    text = sample.get("photoText")
    gallery = photos.get("gallery") or []
    if "clean" in photos or not isinstance(text, list) or len(text) < len(gallery):
        return sample
    clean = [not bool(flag) for flag in text[: len(gallery)]]
    if all(clean) or not any(clean):
        return sample
    return {**sample, "photos": {**photos, "clean": clean}}


def pick_shop_showcase(storage: Storage, live: set[str]) -> dict | None:
    """The approved shop sample if it is live, otherwise the live shop with the most products."""
    candidates = [SHOP_SHOWCASE] + sorted(slug for slug in live if slug != SHOP_SHOWCASE)[:40]
    best: dict | None = None
    for slug in candidates:
        if slug not in live:
            continue
        sample = storage.get_json_or(f"demos/{slug}.json", None)
        if not sample or sample.get("niche") not in SHOP_NICHES or not sample.get("products"):
            continue
        if slug == SHOP_SHOWCASE:
            return sample
        if best is None or len(sample["products"]) > len(best["products"]):
            best = sample
    return best


def copy_to_github_pages(storage: Storage, config: Config, root: Path, release: Release) -> None:
    """Brings the GitHub Pages copy in step with what Firebase now serves. Firebase is the main
    host, so a failure here is logged and never stops a release."""
    if not (config.pages_repo and config.pages_token and all(config.pages_author)):
        return
    try:
        mirror = GitHubPagesMirror(
            config.pages_repo, config.pages_token, config.samples_url, config.pages_author
        )
        published = set(storage.get_json_or(MANIFEST_KEY, {}))
        result = mirror.sync(release.files, published, root)
        log(
            f"GitHub Pages: {result.written} written, {result.fetched} filled in, "
            f"{result.removed} removed"
        )
    except Exception as error:  # noqa: BLE001
        log(f"GitHub Pages copy skipped ({type(error).__name__}: {error})")


def site_colours(storage: Storage) -> str:
    """dark, light or a #rrggbb background, as saved from the dashboard; dark when unset."""
    choice = str(storage.get_json_or(STYLE_KEY, {}).get("colours", "dark")).lower()
    return (
        choice if choice in ("dark", "light") or re.fullmatch(r"#[0-9a-f]{6}", choice) else "dark"
    )


def voice_old_films(storage: Storage, root: Path) -> None:
    """Adds the narration to films made before it existed, without filming them again: the
    picture is copied as it is and only the sound is added."""
    if not VOICEOVER.exists() or not shutil.which("ffmpeg"):
        return
    voiced = {
        key.removeprefix(VOICED_PREFIX).removesuffix(".json")
        for key, _ in storage.list_keys(VOICED_PREFIX)
    }
    slugs = [
        key.removeprefix("demos/").removesuffix(".json") for key, _ in storage.list_keys("demos/")
    ]
    done = 0
    for slug in slugs:
        if done >= VOICE_PER_RUN:
            break
        if slug in voiced:
            continue
        done += 1
        try:
            silent = root / f"{slug}-silent.mp4"
            voiced_film = root / f"{slug}-voiced.mp4"
            silent.write_bytes(storage.get_bytes(f"media/{slug}/film.mp4"))
            subprocess.run(  # noqa: S603
                [  # noqa: S607
                    "ffmpeg",
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    str(silent),
                    "-i",
                    str(VOICEOVER),
                    "-map",
                    "0:v",
                    "-map",
                    "1:a",
                    "-c:v",
                    "copy",
                    "-c:a",
                    "aac",
                    "-b:a",
                    "96k",
                    "-shortest",
                    "-movflags",
                    "+faststart",
                    str(voiced_film),
                ],  # fmt: skip
                check=True,
            )
            storage.put_bytes(f"media/{slug}/film.mp4", voiced_film.read_bytes(), "video/mp4")
        except Exception as error:  # noqa: BLE001 (a missing or broken film must not stop the rest)
            log(f"Narration skipped for one film ({type(error).__name__})")
        # Marked either way, so a film that can't be read isn't tried on every run.
        storage.put_json(f"{VOICED_PREFIX}{slug}.json", {"voicedAt": time.time()})
    if done:
        log(f"Narration added to {done} older films")


def refilm_shop_films(storage: Storage, config: Config, root: Path, font_dir: Path) -> None:
    """Remakes older shop films as the full advert, a few each run. Each page is rebuilt from its
    stored sample with animations off, its photos read from the live site, and filmed again.
    Every sample is marked once looked at, so none is read or filmed twice."""
    if not shutil.which("ffmpeg"):
        return
    marked = {
        key.removeprefix(SHOP_FILM_PREFIX).removesuffix(".json")
        for key, _ in storage.list_keys(SHOP_FILM_PREFIX)
    }
    published: dict[str, str] = storage.get_json_or("site/manifest.json", {})
    site = root / "refilm"
    built = False
    done = 0
    for key, _ in storage.list_keys("demos/"):
        if done >= REFILM_PER_RUN:
            break
        slug = key.removeprefix("demos/").removesuffix(".json")
        if slug in marked:
            continue
        mark = f"{SHOP_FILM_PREFIX}{slug}.json"
        try:
            sample = storage.get_json(key)
            if sample.get("niche") not in SHOP_NICHES or f"/d/{slug}/index.html" not in published:
                storage.put_json(mark, {"skipped": True})
                continue
            done += 1
            if not built:
                build_static(config.site_cli, site)
                built = True
            live = f"{config.samples_url}/d/{slug}/"
            page_dir = site / "d" / slug
            build_page(config.site_cli, sample, page_dir, live, f"{config.samples_url}/d", True)
            for name in PAGE_PHOTOS:
                response = requests.get(live + name, timeout=30)
                if response.ok:
                    (page_dir / name).write_bytes(response.content)
            with serve(site) as address:
                screens = capture_shop(
                    f"{address}/d/{slug}/", os.environ.get("CHROME_PATH") or None
                )
            workdir = root / "refilm-out" / slug
            workdir.mkdir(parents=True, exist_ok=True)
            name = sample["business"]["name"]
            video, poster = render_film(screens, name, sample["palette"], font_dir, workdir)
            storage.put_bytes(f"media/{slug}/film.mp4", video.read_bytes(), "video/mp4")
            storage.put_bytes(f"media/{slug}/poster.jpg", poster.read_bytes(), "image/jpeg")
            storage.put_json(mark, {"filmedAt": time.time()})
        except Exception as error:  # noqa: BLE001 (one old film must not stop the rest)
            log(f"Film remake skipped for one shop ({type(error).__name__})")
            storage.put_json(mark, {"failed": True})
    if done:
        log(f"Shop films remade: {done}")


def run() -> None:
    config = load_config()
    storage = Storage(config)
    font_dir = Path(os.environ.get("RENDER_FONT_DIR", "fonts"))
    removals = [key for key, _ in storage.list_keys("unpublish/")]
    # Colours for every sample, chosen in the dashboard's settings.
    os.environ["SITE_COLOURS"] = site_colours(storage)
    # A design picked for one business in the dashboard: only its page is rebuilt.
    requests = [key for key, _ in storage.list_keys("rebuild/")]

    with tempfile.TemporaryDirectory() as temp:
        root = Path(temp)
        state = run_jobs(storage, config, root, font_dir)
        voice_old_films(storage, root)
        refilm_shop_films(storage, config, root, font_dir)

        first_release = not storage.list_keys("site/manifest.json")
        rebuild = os.environ.get("REBUILD_PAGES", "").strip().lower() == "true"
        if state.finished or removals or first_release or rebuild or requests:
            static_dir = root / "static"
            build_static(config.site_cli, static_dir)
            release = Release(files=files_under(static_dir, ""))
            removed = {key.removeprefix("unpublish/").removesuffix(".json") for key in removals}
            remade = {item.slug for item in state.finished}
            if rebuild or requests:
                # Only the page and its colours change; the hero, cover and media stay as they are.
                asked = {key.removeprefix("rebuild/").removesuffix(".json") for key in requests}
                # rebuild/_all.json: the site-wide colours changed, so every page is remade.
                only = None if rebuild or ALL_PAGES in asked else asked
                release.files.update(rebuild_pages(storage, config, root, removed | remade, only))
            for item in state.finished:
                release.files.update(files_under(item.page_dir, f"/d/{item.slug}"))
            try:
                release.files.update(showcase_pages(storage, config, root, removed))
            except Exception as error:  # noqa: BLE001 (the showcase must never block a release)
                log(f"Design showcase skipped ({type(error).__name__})")
            release.removed_slugs = {
                key.removeprefix("unpublish/").removesuffix(".json") for key in removals
            }
            publisher = FirebasePublisher(
                storage,
                config.firebase_site,
                config.firebase_service_account,
                config.media_base_url,
                config.storage_endpoint,
                config.dashboard_url,
            )
            uploaded = publisher.publish(release)
            log(f"Published: {len(state.finished)} new, {len(removals)} removed, {uploaded} files")
            copy_to_github_pages(storage, config, root, release)
            for key in removals + requests:
                storage.delete(key)

        # Only now are the pages live, so the dashboard may offer them.
        for item in state.finished:
            write_manifest(storage, item.slug, None)
        for slug, error in state.failed:
            write_manifest(storage, slug, error)

    log(f"Finished: {len(state.finished)} done, {len(state.failed)} failed")
    if state.failed and not state.finished:
        sys.exit(1)


if __name__ == "__main__":
    run()
