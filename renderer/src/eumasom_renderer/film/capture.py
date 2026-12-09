"""Captures the live sample site, and its booking flow, at phone size."""

import io
from dataclasses import dataclass

from PIL import Image
from playwright.sync_api import sync_playwright

VIEWPORT = {"width": 390, "height": 844}
MAX_PAGE_HEIGHT_PX = 5200


@dataclass
class Screens:
    page: Image.Image
    choose: Image.Image
    pay: Image.Image
    confirmed: Image.Image


def _image(data: bytes) -> Image.Image:
    return Image.open(io.BytesIO(data)).convert("RGB")


def capture(url: str, chrome_path: str | None = None) -> Screens:
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=chrome_path, args=["--disable-dev-shm-usage"]
        )
        context = browser.new_context(
            viewport=VIEWPORT, device_scale_factor=2, locale="en-NG", timezone_id="Africa/Lagos"
        )
        page = context.new_page()
        response = page.goto(url, wait_until="networkidle", timeout=60_000)
        if response is None or response.status != 200:
            raise RuntimeError("Sample site did not load")
        page.evaluate("document.fonts.ready")

        full = _image(page.screenshot(full_page=True))
        full = full.crop((0, 0, full.width, min(full.height, MAX_PAGE_HEIGHT_PX)))

        page.click("[data-testid=hero-book]")
        page.wait_for_timeout(250)
        choose = _image(page.screenshot())
        page.click("[data-testid=booking-next]")
        page.click("[data-testid=booking-next]")
        page.wait_for_timeout(150)
        pay = _image(page.screenshot())
        page.click("[data-testid=booking-next]")
        page.wait_for_selector("[data-step='4']:not([hidden])", timeout=5_000)
        page.wait_for_timeout(150)
        confirmed = _image(page.screenshot())

        browser.close()
    return Screens(page=full, choose=choose, pay=pay, confirmed=confirmed)
