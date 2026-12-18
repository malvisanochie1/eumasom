"""Captures the live sample site, and its booking flow, at phone size."""

import io
from dataclasses import dataclass

from PIL import Image
from playwright.sync_api import sync_playwright

from .screens import SCREEN_KINDS, SCREEN_SCRIPT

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


@dataclass
class ShopScreens:
    page: Image.Image
    chat: Image.Image
    owner: Image.Image
    bag: Image.Image
    pay: Image.Image
    confirmed: Image.Image
    #: The product page and one photo opened in full.
    catalog: Image.Image | None = None
    viewer: Image.Image | None = None
    #: Phone screens for the sales and owner scenes, by kind (see screens.SCREEN_KINDS).
    extras: dict[str, Image.Image] | None = None
    #: The business's link page for its Instagram bio.
    links: Image.Image | None = None


def _screen_at_section(page, test_id: str) -> Image.Image:  # noqa: ANN001 (a Playwright page)
    """Scrolls a section just under the header and takes the phone's screen."""
    page.evaluate(
        """(id) => {
            document.documentElement.style.scrollBehavior = 'auto';
            const el = document.querySelector(`[data-testid=${id}]`);
            const section = el.closest('section') || el;
            window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY - 64);
        }""",
        test_id,
    )
    page.wait_for_timeout(500)
    return _image(page.screenshot())


def capture_shop(url: str, chrome_path: str | None = None) -> ShopScreens:
    """The shop at phone size: the whole page, the assistant chat, the owner's view, then a
    real walk through the bag, payment and the confirmed order."""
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
            raise RuntimeError("Sample shop did not load")
        page.evaluate("document.fonts.ready")

        # The two sections go first: a full-page shot resizes the window and can leave the
        # next screenshot half drawn.
        chat = _screen_at_section(page, "chat-demo")
        owner = _screen_at_section(page, "owner-view")
        page.evaluate("window.scrollTo(0, 0)")
        page.wait_for_timeout(300)
        full = _image(page.screenshot(full_page=True))
        full = full.crop((0, 0, full.width, min(full.height, MAX_PAGE_HEIGHT_PX)))
        page.reload(wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        page.click("[data-testid=add-0]")
        if page.locator("[data-testid=add-1]").count():
            page.click("[data-testid=add-1]")
        page.click("[data-testid=cart-open]")
        page.wait_for_timeout(250)
        bag = _image(page.screenshot())
        page.click("[data-testid=checkout-next]")
        page.click("[data-testid=checkout-next]")
        page.wait_for_timeout(150)
        pay = _image(page.screenshot())
        page.click("[data-testid=checkout-next]")
        page.wait_for_selector("[data-stage='4']:not([hidden])", timeout=5_000)
        page.wait_for_timeout(150)
        confirmed = _image(page.screenshot())

        # The product page, then one photo opened in full, on a fresh copy of the page.
        page.reload(wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        page.evaluate("document.querySelector('[data-catalog-open]')?.click()")
        page.wait_for_timeout(900)
        catalog = _image(page.screenshot())
        page.keyboard.press("Escape")
        page.wait_for_timeout(400)
        page.evaluate("document.querySelector('[data-view]')?.click()")
        page.wait_for_timeout(900)
        viewer = _image(page.screenshot())
        page.keyboard.press("Escape")

        # The sales and owner screens, drawn inside the page with its own products and fonts.
        page.add_script_tag(content=SCREEN_SCRIPT)
        extras: dict[str, Image.Image] = {}
        for kind in SCREEN_KINDS:
            page.evaluate("(kind) => window.filmScreen(kind)", kind)
            page.wait_for_timeout(350)
            extras[kind] = _image(page.screenshot())

        # The link page, beside the sample at links/.
        links: Image.Image | None = None
        response = page.goto(url.rstrip("/") + "/links/", wait_until="networkidle")
        if response is not None and response.ok:
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(500)
            links = _image(page.screenshot())

        browser.close()
    return ShopScreens(
        page=full,
        chat=chat,
        owner=owner,
        bag=bag,
        pay=pay,
        confirmed=confirmed,
        catalog=catalog,
        viewer=viewer,
        extras=extras,
        links=links,
    )
