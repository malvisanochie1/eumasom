"""Processes queued render jobs: enhance photos, publish the sample, capture it and film it.

Logs only ever hold counts and job numbers, because this repository and its logs are public.
"""

import os
import sys
import tempfile
import time
from datetime import UTC, datetime
from pathlib import Path

from pydantic import ValidationError

from .config import Config, load_config
from .film.capture import capture
from .film.compose import render_film
from .jobs import RenderJob
from .photos.enhance import PhotoRejectedError, decode, encode_webp, enhance, quality_score
from .photos.palette import build_palette
from .storage import Storage

HERO_WIDTH = 1600
GALLERY_WIDTH = 1200
MIN_PHOTOS = 3


def log(message: str) -> None:
    print(message, flush=True)  # noqa: T201


def process_photos(storage: Storage, job: RenderJob) -> tuple[dict, dict[str, str]]:
    images = []
    for key in job.draft.sourcePhotos:
        try:
            images.append(decode(storage.get_bytes(key)))
        except PhotoRejectedError:
            continue
    if len(images) < MIN_PHOTOS:
        raise PhotoRejectedError("not enough usable photos")

    ranked = sorted(images, key=quality_score, reverse=True)
    slug = job.slug
    hero_key = f"media/{slug}/hero.webp"
    storage.put_bytes(hero_key, encode_webp(enhance(ranked[0], HERO_WIDTH), 82), "image/webp")

    gallery = []
    for index, image in enumerate(ranked[1:7], start=1):
        key = f"media/{slug}/photo-{index}.webp"
        storage.put_bytes(key, encode_webp(enhance(image, GALLERY_WIDTH)), "image/webp")
        gallery.append(key)

    return {"hero": hero_key, "gallery": gallery}, build_palette(ranked[:4])


def wait_until_live(url: str, attempts: int = 10) -> None:
    """Polls the sample until it serves; the URL is always the configured https origin."""
    import urllib.request

    for _ in range(attempts):
        try:
            with urllib.request.urlopen(url, timeout=15) as response:  # noqa: S310
                if response.status == 200:
                    return
        except OSError:
            pass
        time.sleep(3)
    raise RuntimeError("Sample site did not come online")


def process_job(storage: Storage, config: Config, job: RenderJob, font_dir: Path) -> None:
    photos, palette = process_photos(storage, job)
    demo = {**job.draft.model_dump(mode="json"), "photos": photos, "palette": palette, "film": None}
    storage.put_json(f"demos/{job.slug}.json", demo)

    url = f"{config.demo_base_url}/d/{job.slug}?capture=1&v={int(time.time())}"
    wait_until_live(url)
    screens = capture(url, os.environ.get("CHROME_PATH") or None)

    with tempfile.TemporaryDirectory() as workdir:
        video, poster = render_film(
            screens, job.draft.business.name, palette, font_dir, Path(workdir)
        )
        storage.put_bytes(f"media/{job.slug}/film.mp4", video.read_bytes(), "video/mp4")
        storage.put_bytes(f"media/{job.slug}/poster.jpg", poster.read_bytes(), "image/jpeg")

    demo["film"] = {"video": f"media/{job.slug}/film.mp4", "poster": f"media/{job.slug}/poster.jpg"}
    storage.put_json(f"demos/{job.slug}.json", demo)


def finish(storage: Storage, slug: str, error: str | None) -> None:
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


def run() -> None:
    config = load_config()
    storage = Storage(config)
    font_dir = Path(os.environ.get("RENDER_FONT_DIR", "fonts"))
    started = time.monotonic()
    queued = storage.list_keys("queue/")
    done = failed = 0

    log(f"Jobs waiting: {len(queued)}")
    for number, (key, _) in enumerate(queued[: config.max_jobs], start=1):
        if time.monotonic() - started > config.time_budget_seconds:
            log("Time budget reached; the rest wait for the next run.")
            break
        slug = key.removeprefix("queue/").removesuffix(".json")
        try:
            job = RenderJob.model_validate(storage.get_json(key))
            if job.slug != slug:
                raise ValueError("job does not match its key")
            process_job(storage, config, job, font_dir)
            finish(storage, slug, None)
            done += 1
            log(f"Job {number}: done")
        except (PhotoRejectedError, ValidationError, ValueError) as error:
            finish(
                storage,
                slug,
                type(error).__name__ if isinstance(error, ValidationError) else str(error)[:200],
            )
            failed += 1
            log(f"Job {number}: rejected")
        except Exception as error:  # noqa: BLE001 (one bad job must not stop the queue)
            finish(storage, slug, f"render failed: {type(error).__name__}")
            failed += 1
            log(f"Job {number}: failed ({type(error).__name__})")

    log(f"Finished: {done} done, {failed} failed")
    if failed and not done:
        sys.exit(1)


if __name__ == "__main__":
    run()
