<div align="center">

# Eumasom Media Engine

**Turns a business's own photos into a polished sample website preview and a 24-second film.**

![Python](https://img.shields.io/badge/python-3.12-0e0f11)
![Runs on](https://img.shields.io/badge/runs%20on-GitHub%20Actions-0e0f11)
![Version](https://img.shields.io/badge/version-0.1.0-0e0f11)
![License](https://img.shields.io/badge/license-all%20rights%20reserved-0e0f11)

<img src="docs/screenshots/film-frames.webp" width="900" alt="Frames from a preview film" />

</div>

## About

The media engine behind Eumasom, a studio that builds direct-booking
websites for shortlets, hotels and event centres. Given a few photos of a business, it enhances them
honestly, picks brand colours that stay readable, publishes a sample site, and records a short
vertical film of that site in action. It runs entirely on GitHub Actions, on a schedule.

## Features

| | |
| --- | --- |
| <img src="docs/screenshots/sample-site.webp" width="460" alt="A sample site" /> | **Honest photo enhancement.** Gentle white balance, local contrast, a soft lift for dim rooms and light sharpening. Small photos are upscaled with Real-ESRGAN. Nothing is invented. <br /><br /> **Brand colours from the photos.** The most characterful colour is picked and darkened until white text on it meets WCAG AA contrast. <br /><br /> **Preview films.** The live sample site is captured at phone size and assembled into a calm 24-second film: title, a scroll through the site, the booking flow, and an end card. Under 3 MB, H.264. |

## How it works

1. A job lands in the `queue/` folder of the storage bucket.
2. The photos are checked, ranked by sharpness and exposure, enhanced and published.
3. A colour palette is built from the best photos and the sample is published.
4. Playwright captures the sample and its booking flow; Pillow and FFmpeg compose the film.
5. A finished-or-failed note is written to `done/`, and the original downloads are deleted.

## Tech stack

| Layer | Technology |
| --- | --- |
| Language | Python 3.12 |
| Photos | OpenCV, Real-ESRGAN (general x4 v3, via Spandrel on CPU) |
| Capture | Playwright with Chrome |
| Film | Pillow and FFmpeg (libx264) |
| Storage | Cloudflare R2 through its S3 API (boto3) |
| Validation | Pydantic |
| Runs on | GitHub Actions (scheduled every 20 minutes) |

## Project structure

```text
eumasom/
├── renderer/
│   ├── src/eumasom_renderer/
│   │   ├── photos/        enhancement and colour palette
│   │   ├── film/          site capture and film composition
│   │   ├── jobs.py        job validation
│   │   ├── storage.py     R2 access
│   │   └── main.py        the queue runner
│   └── tests/
├── docs/screenshots/
└── .github/workflows/     CI and the scheduled renderer
```

## Getting started

**Prerequisites:** Python 3.12, FFmpeg and Google Chrome.

```bash
cd renderer
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install -e ".[dev]"
cp .env.example .env   # fill in the storage keys
pytest
```

Process the queue once:

```bash
set -a && . ./.env && set +a
eumasom-render
```

## Build and release

There is nothing to build. The **Render previews** workflow checks the queue every 20 minutes and only
starts the heavy job when work is waiting. The upscaler weights are downloaded once, verified against
a pinned SHA-256 and cached.

## Configuration

| Name | Description | Example |
| --- | --- | --- |
| `R2_ACCOUNT_ID` | Cloudflare account ID | `0123…` |
| `R2_ACCESS_KEY_ID` | Storage token, limited to one bucket | |
| `R2_SECRET_ACCESS_KEY` | Storage token secret | |
| `R2_BUCKET` | Bucket name | `eumasom-media` |
| `DEMO_BASE_URL` | Address of the sample sites (HTTPS) | `https://eumasom.your-subdomain.workers.dev` |
| `RENDER_MAX_JOBS` | Jobs per run | `25` |
| `RENDER_TIME_BUDGET_SECONDS` | Stop taking new jobs after this long | `3000` |

## License

© 2026 Eumasom. All rights reserved. The source is public for reference only.
