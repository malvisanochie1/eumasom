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

The media engine behind Eumasom, a studio that builds online shops for Nigerian fashion and
hair vendors, and direct-booking websites for shortlets, hotels and event centres. Given a few photos of a business, it enhances them
honestly, picks brand colours that stay readable, publishes a sample site, and records a short
vertical film of that site in action. It runs entirely on GitHub Actions, on a schedule.

## Features

| | |
| --- | --- |
| <img src="docs/screenshots/sample-site.webp" width="460" alt="A sample site" /> | **Honest photo enhancement.** Gentle white balance, local contrast, a soft lift for dim rooms and light sharpening. Small photos are upscaled with Real-ESRGAN. Nothing is invented. <br /><br /> **Colours that suit the business.** The main colour of its photos picks the closest of eight dark themes, or of eight light ones modelled on leading short-stay sites, or one custom background colour for every sample, all set from the dashboard (`site/style.json`); text, cards and accent are worked out from it. Classic keeps its black. <br /><br /> **Life on the page.** Soft drifting light, twinkling starlight, rising motes and slowly turning ornaments behind the sections, a light sheen over the hero, flourishes under headings, graded photos and cards that catch the light. All of it runs only on screen and stays still for reduced motion. <br /><br /> **Photos that fit.** Each photo arrives labelled (bedroom, living room, hall, pool). The hero is the best photo of the most inviting kind, and each offering card shows a matching room. <br /><br /> **Light pages.** Up to 24 photos per sample, each with a 900px copy that phones load instead of the full photo; photos load as they scroll into view and are cached by the CDN. **See all photos** opens every one in the viewer. <br /><br /> **Design previews.** Every sample is also built in each of the six layouts (hidden, at `l/<layout>/`), so the dashboard can show the business in any layout and colour before a change is saved. Fixed showcase pages at `/designs/<layout>/` (and `/designs/<layout>/venue/`) show each layout with one live sample. <br /><br /> **GitHub Pages copy.** After each release the publisher brings the `eumasom-samples` repository in step with Firebase: only changed files are sent, anything missing is filled in from the live site, and paths get the Pages sub-path. Firebase stays the main host; the `SAMPLE_LINKS_URL` variable decides which address goes into pitches. <br /><br /> **Busy-day switch.** Every half hour the traffic guard reads how much Firebase has served since midnight Pacific. At 200 MB (of the free 360 MB a day) it releases the same site with one redirect, so every sample and showcase address forwards to the identical page on GitHub Pages; links already sent keep working. The next day it switches back. Needs the Monitoring Viewer role on the Firebase service account. <br /><br /> **Preview films.** The live sample site is captured at phone size and assembled into a calm 24-second film: title, a scroll through the site, the booking flow, and an end card, with one narration that fits every business (Kokoro, voice `af_heart`), timed to each scene. Older silent films get the narration added without filming again. Under 3 MB, H.264 with AAC. <br /><br /> **Sample shops.** Fashion and hair vendors get a shop of their own: their products in posting order, each with the price read from its post (examples are marked), a bag and a checkout that confirms payment by itself, an assistant answering "how much?" in a chat, and the owner's view of the day's sales. Its 32-second film walks through the shop, the chat, the bag, payment, the confirmed order and the owner's view, with its own narration. Three shop designs, all built for phones first: **Glam** (the default: soft pink, serif capitals, a script word in the hero, a black product band and alternating story blocks, with its own motion), **Glow** (built to a salon-store reference: copper announcement bar, black header and menu, a dark hero with the photo inside a wide curve, bold old-style serif capitals on a blush page, best sellers with View all, half-and-half stories, a photo banner, collections, testimonials, a sign-up band and a grey offer band) and **Shop** and **Crown** (built to a hair-and-wig store reference: a white logo header over a black menu bar, a dark hero with the photo on the left and gold ticks, collection cards on cream with gold contour lines, a story beside a cut-out piece, product cards, a hair care band, contact options, a gold newsletter band and a dark photo footer; reference copy at `/designs/crown/reference/`). Every product photo opens full size with its price and Add to bag, and product rows can be dragged with the mouse; every shop has a product page (`#all-products`) listing each piece with its price. **Sample shop** (Actions) makes one from any Instagram handle. <br /><br /> **Food design.** **Bite** is for restaurants: a near-black page with red buttons and Barlow Condensed type, the dish floating on a dark grain with soft smoke, product cards, menu tabs, a state map of Nigeria with the business's pin, a social photo wall and a red contact panel (reference copy at `/designs/bite/reference/`). For the hero the renderer tries the cleanest photos, separates each one's subject with an IS-Net model (run with ONNX Runtime, fetched once and checked against its SHA-256) and keeps the one that cuts out best; when none does, the page blends the ordinary hero into the dark ground instead. **Feast** is for food delivery: a bright cream page with orange buttons and DM Serif Display headings, the best cut-out dish beside the headline, a row of round category chips, menu and best-seller cards with a quick add, a favourite-dish band carrying the second-best cutout, order-by-craving tiles, perks, example reviews and an Instagram strip (reference copy at `/designs/feast/reference/`). Neither food design shows ratings, discounts or delivery times the business has not given. The Nigeria map comes from [svg-maps](https://github.com/VictorCazanave/svg-maps) (CC BY 4.0). |

## How it works

1. A job lands in the `queue/` folder of the private storage bucket.
2. The photos are checked, ranked by sharpness and exposure, enhanced and stored.
3. A colour palette is built from the best photos and the sample page is built as static HTML.
4. Playwright captures the page and its booking flow; Pillow and FFmpeg compose the film.
5. All new pages are published to Firebase Hosting in one release, with a link-preview image each. Pages come in six layouts: Nest, Atlas and Regent (modelled on leading short-stay sites), plus Classic, Gala and Folio. Each carries short write-ups drawn from the business's own posts. A design change requested from the dashboard (`rebuild/`) rebuilds only that page, and a change to the templates rebuilds every page.
6. A finished-or-failed note is written to `done/`, and the original downloads are deleted.

## Tech stack

| Layer | Technology |
| --- | --- |
| Language | Python 3.12 |
| Photos | OpenCV, Real-ESRGAN (general x4 v3, via Spandrel on CPU) |
| Capture | Playwright with Chrome |
| Film | Pillow and FFmpeg (libx264) |
| Pages | TypeScript templates bundled with esbuild, published to Firebase Hosting |
| Storage | Backblaze B2 through its S3 API (boto3), private bucket |
| Validation | Pydantic |
| Runs on | GitHub Actions (scheduled every 20 minutes) |

## Project structure

```text
eumasom/
├── site/                  sample page templates and the page builder (TypeScript)
├── renderer/
│   ├── src/eumasom_renderer/
│   │   ├── photos/        enhancement and colour palette
│   │   ├── film/          page capture and film composition
│   │   ├── publish/       page building and Firebase Hosting releases
│   │   ├── jobs.py        job validation
│   │   ├── storage.py     bucket access
│   │   └── main.py        the queue runner
│   └── tests/
├── docs/screenshots/
└── .github/workflows/     CI and the scheduled renderer
```

## Getting started

**Prerequisites:** Python 3.12, Node 22 with pnpm, FFmpeg and Google Chrome.

```bash
pnpm --dir site install && pnpm --dir site build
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

The **Render and publish samples** workflow builds the page builder, then checks the queue every 20 minutes and only
starts the heavy job when work is waiting. The upscaler weights are downloaded once, verified against
a pinned SHA-256 and cached.

## Configuration

| Name | Description | Example |
| --- | --- | --- |
| `STORAGE_ENDPOINT` | S3 endpoint of the bucket | `https://s3.eu-central-003.backblazeb2.com` |
| `STORAGE_REGION` | Bucket region | `eu-central-003` |
| `STORAGE_BUCKET` | Bucket name | `eumasom-media` |
| `STORAGE_ACCESS_KEY_ID` | Application key ID, limited to one bucket | |
| `STORAGE_SECRET_ACCESS_KEY` | Application key | |
| `SAMPLES_URL` | Address of the published samples (HTTPS) | `https://your-site.web.app` |
| `MEDIA_BASE_URL` | Address that serves gallery photos and films | `https://<project>.supabase.co/functions/v1/ops/media` |
| `FIREBASE_SITE` | Firebase Hosting site ID | `your-site` |
| `FIREBASE_SERVICE_ACCOUNT` | Service account JSON with the Firebase Hosting Admin role | |
| `RENDER_MAX_JOBS` | Jobs per run | `25` |
| `RENDER_TIME_BUDGET_SECONDS` | Stop taking new jobs after this long | `3000` |

## License

© 2026 Eumasom. All rights reserved. The source is public for reference only.
