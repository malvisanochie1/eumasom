"""The shop film: the advert every shop sample carries.

About 95 seconds, scene by scene: the website made for the business on its own web address,
its own link page for its Instagram bio, every piece with its price, a photo opened in full,
the AI assistant answering "how much?" by itself on WhatsApp, Instagram and Telegram from the
shop's own details, order tracking in the chat, the bag, card or transfer, the bank's
confirmation, the cart reminder email, discount codes, the owner's day on their phone,
low-stock warnings, downloading customers and orders, snap-and-save, sold-in-shop,
0% commission, then the end card.

Narration: film/voiceover-shop.m4a, Kokoro voice af_heart at 0.92 speed, one line per scene,
each starting at the time in SCENES. Its words never name the platform underneath.
"""

import re
from dataclasses import dataclass
from pathlib import Path

from PIL import Image, ImageDraw

from .capture import ShopScreens
from .compose import (
    HEIGHT,
    WIDTH,
    _background,
    _hex,
    _paste_centred,
    _text_layer,
    _wrap,
    ease_in_out,
    ease_out,
    load_fonts,
    window,
)

SCREEN_W = 420
SCREEN_H = round(SCREEN_W * 844 / 390)
BEZEL = 12
RADIUS = 56
PHONE_TOP = 214
CAPTION_Y = 92
SUB_Y = 146
FADE = 0.45
DURATION = 95.4
VOICEOVER = Path(__file__).with_name("voiceover-shop.m4a")


@dataclass(frozen=True)
class Scene:
    key: str
    start: float
    caption: str
    sub: str = ""


# The narration line for each scene starts at its time.
SCENES: tuple[Scene, ...] = (
    Scene(
        "site", 3.5, "A website made just for you", "Your name, your style, your own web address"
    ),
    Scene(
        "links",
        9.31,
        "Your own link page",
        "One tap to your shop, products and chat",
    ),
    Scene("catalog", 17.75, "Every piece, with its price", "Your whole shop, always up to date"),
    Scene("viewer", 20.15, "Tap any photo to see it in full"),
    Scene(
        "chat",
        23.96,
        "Every \u201chow much?\u201d answered for you",
        "Your AI assistant on WhatsApp, Instagram and Telegram",
    ),
    Scene("track", 36.03, "Customers track their order", "Right there in the chat, any time"),
    Scene("bag", 40.22, "Customers fill their bag"),
    Scene("pay", 42.62, "Card or bank transfer", "Paid in seconds at checkout"),
    Scene("confirmed", 45.02, "Confirmed by the bank", "No more fake payment alerts"),
    Scene("reminder", 50.14, "Left without paying?", "They get an email to come back"),
    Scene("coupon", 56.54, "Run a sale any time", "With your own discount codes"),
    Scene("owner", 60.77, "Everything on your phone", "Orders, sales and customers in one place"),
    Scene("stock", 65.52, "Know before you run out", "A warning when stock runs low"),
    Scene(
        "export",
        68.53,
        "Download your records any time",
        "Customers and orders, for your next move",
    ),
    Scene("snap", 73.69, "Snap a photo, add a price", "New pieces go straight into your shop"),
    Scene("sold", 79.68, "Sold in person? Two taps", "Your stock always stays right"),
    Scene("commission", 84.87, "0% commission", "Apart from card fees, every naira is yours"),
)
END_CARD = 91.19


@dataclass(frozen=True)
class ShopFilmScript:
    duration: float = DURATION
    voiceover: Path = VOICEOVER


def web_address(name: str) -> str:
    """An example address in the business's name, for the website scene."""
    words = re.sub(r"[^a-z0-9 ]", "", name.lower()).split()
    return f"{''.join(words)[:22] or 'yourshop'}.com.ng"


def _phone_shell() -> tuple[Image.Image, Image.Image]:
    width, height = SCREEN_W + 2 * BEZEL, SCREEN_H + 2 * BEZEL
    pad = 60
    shell = Image.new("RGBA", (width + 2 * pad, height + 2 * pad), (0, 0, 0, 0))
    shadow = Image.new("RGBA", shell.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle(
        (pad, pad + 26, pad + width, pad + height + 26), radius=RADIUS, fill=(20, 17, 12, 80)
    )
    from PIL import ImageFilter

    shell.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(30)))
    ImageDraw.Draw(shell).rounded_rectangle(
        (pad, pad, pad + width, pad + height), radius=RADIUS, fill=(255, 255, 255, 255)
    )
    mask = Image.new("L", (SCREEN_W, SCREEN_H), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, SCREEN_W, SCREEN_H), radius=RADIUS - BEZEL, fill=255
    )
    return shell, mask


class ShopFilmRenderer:
    def __init__(
        self, screens: ShopScreens, name: str, palette: dict[str, str], font_dir: Path
    ) -> None:
        self.script = ShopFilmScript()
        self.fonts = load_fonts(font_dir)
        self.ink = (23, 21, 15)
        self.muted = (108, 103, 93)
        self.background = _background(_hex(palette["surface"]), _hex(palette["accent"])).convert(
            "RGBA"
        )
        self.shell, self.mask = _phone_shell()

        def fit(image: Image.Image) -> Image.Image:
            # A touch taller than the screen, so a still screen can drift gently.
            height = round(image.height * SCREEN_W / image.width)
            return image.resize((SCREEN_W, height), Image.Resampling.LANCZOS)

        extras = screens.extras or {}
        self.page = fit(screens.page)
        self.scroll_limit = max(0, min(self.page.height - SCREEN_H, 2600))
        found = {
            "links": screens.links or screens.page,
            "catalog": screens.catalog or screens.page,
            "viewer": screens.viewer or screens.page,
            "chat": screens.chat,
            "bag": screens.bag,
            "pay": screens.pay,
            "confirmed": screens.confirmed,
            "track": extras.get("track", screens.chat),
            "reminder": extras.get("reminder", screens.chat),
            "coupon": extras.get("coupon", screens.bag),
            "owner": extras.get("owner", screens.owner),
            "stock": extras.get("stock", screens.owner),
            "snap": extras.get("snap", screens.owner),
            "export": extras.get("export", screens.owner),
            "sold": extras.get("sold", screens.owner),
            "commission": extras.get("commission", screens.confirmed),
        }
        self.stills = {key: fit(image) for key, image in found.items()}
        self.chat_close = self._close_up(screens.chat, 1.3, 0.64)

        self.title_lines = [
            _text_layer(line, self.fonts.display, self.ink)
            for line in _wrap(name, self.fonts.display, WIDTH - 120)[:3]
        ]
        self.subtitle = _text_layer(
            "Your new online shop, a first look", self.fonts.caption, self.muted
        )
        self.captions = {
            scene.key: _text_layer(scene.caption, self.fonts.caption, self.ink) for scene in SCENES
        }
        self.subs = {
            scene.key: _text_layer(scene.sub, self.fonts.small, self.muted)
            for scene in SCENES
            if scene.sub
        }
        self.address = self._address_bar(web_address(name))
        self.end_name = [
            _text_layer(line, self.fonts.display_small, self.ink)
            for line in _wrap(name, self.fonts.display_small, WIDTH - 140)[:3]
        ]
        self.end_line = _text_layer(
            "Your shop is ready when you are.", self.fonts.caption, self.muted
        )
        self.end_mark = _text_layer("Sample preview by Eumasom", self.fonts.small, self.muted)

    @staticmethod
    def _close_up(image: Image.Image, zoom: float, centre: float) -> Image.Image:
        """The screen enlarged around a point, so small words can be read."""
        width = round(image.width / zoom)
        height = round(width * SCREEN_H / SCREEN_W)
        left = (image.width - width) // 2
        top = min(max(0, round(image.height * centre - height / 2)), max(0, image.height - height))
        crop = image.crop((left, top, left + width, top + height))
        return crop.resize((SCREEN_W, SCREEN_H), Image.Resampling.LANCZOS)

    def _address_bar(self, address: str) -> Image.Image:
        """A browser address bar with the business's own web address, laid over the screen."""
        text = _text_layer(address, self.fonts.small, self.ink)
        width = min(SCREEN_W - 40, text.width + 76)
        bar = Image.new("RGBA", (width, 54), (0, 0, 0, 0))
        draw = ImageDraw.Draw(bar)
        draw.rounded_rectangle((0, 0, width - 1, 53), radius=27, fill=(255, 255, 255, 245))
        draw.rounded_rectangle((0, 0, width - 1, 53), radius=27, outline=(0, 0, 0, 30), width=1)
        # A small padlock.
        draw.rounded_rectangle((24, 25, 40, 38), radius=3, fill=(34, 113, 58, 255))
        draw.arc((26, 15, 38, 31), 180, 360, fill=(34, 113, 58, 255), width=3)
        bar.alpha_composite(text, (52, (54 - text.height) // 2))
        return bar

    def _scene_index(self, t: float) -> int:
        index = -1
        for position, scene in enumerate(SCENES):
            if t >= scene.start - 0.25:
                index = position
        return index

    def _still(self, key: str, t: float, start: float) -> Image.Image:
        image = self.stills[key]
        spare = max(0, image.height - SCREEN_H)
        drift = min(spare, 14)
        offset = round(drift * ease_in_out((t - start) / 4.0))
        return image.crop((0, offset, SCREEN_W, offset + SCREEN_H))

    def _screen(self, key: str, t: float, start: float) -> Image.Image:
        if key == "site":
            progress = ease_in_out((t - start - 0.6) / (SCENES[1].start - start - 1.0))
            offset = round(self.scroll_limit * progress)
            screen = self.page.crop((0, offset, SCREEN_W, offset + SCREEN_H)).convert("RGBA")
            show = ease_out((t - start - 0.2) / 0.5)
            if show > 0:
                bar = self.address.copy()
                bar.putalpha(bar.getchannel("A").point(lambda value: round(value * show)))
                screen.alpha_composite(
                    bar, ((SCREEN_W - bar.width) // 2, round(14 + 10 * (1 - show)))
                )
            return screen.convert("RGB")
        still = self._still(key, t, start)
        if key == "chat":
            # Half way through, the conversation comes up close.
            closer = ease_in_out((t - start - 1.6) / 0.9)
            if closer > 0:
                return Image.blend(still, self.chat_close, closer)
        return still

    def _screen_at(self, t: float) -> Image.Image:
        index = max(self._scene_index(t), 0)
        scene = SCENES[index]
        current = self._screen(scene.key, t, scene.start)
        if index > 0:
            change = (t - (scene.start - 0.25)) / FADE
            if change < 1:
                previous = SCENES[index - 1]
                before = self._screen(previous.key, t, previous.start)
                return Image.blend(before, current, ease_out(change))
        return current

    def frame(self, t: float) -> Image.Image:
        frame = self.background.copy()

        title_opacity = window(t, 0.15, 3.0, 0.6)
        line_height = self.fonts.display.size * 1.12
        top = 520 - line_height * (len(self.title_lines) - 1) / 2
        for index, layer in enumerate(self.title_lines):
            _paste_centred(frame, layer, top + index * line_height, title_opacity, rise=18)
        _paste_centred(
            frame, self.subtitle, top + len(self.title_lines) * line_height + 20, title_opacity, 18
        )

        leaves = END_CARD - 0.8
        if 2.4 <= t <= leaves + 1.2:
            rise = 1 - ease_out((t - 2.4) / 1.2)
            leave = ease_in_out((t - leaves) / 1.2)
            phone = self.shell.copy()
            phone.paste(self._screen_at(t), (60 + BEZEL, 60 + BEZEL), self.mask)
            if leave > 0:
                size = (
                    round(phone.width * (1 - 0.06 * leave)),
                    round(phone.height * (1 - 0.06 * leave)),
                )
                phone = phone.resize(size, Image.Resampling.BILINEAR)
                phone.putalpha(
                    phone.getchannel("A").point(lambda value: round(value * (1 - leave)))
                )
            x = (WIDTH - phone.width) // 2
            y = round(PHONE_TOP - 60 + rise * 900 + leave * 40)
            frame.alpha_composite(phone, (x, y))

        for position, scene in enumerate(SCENES):
            end = SCENES[position + 1].start - 0.3 if position + 1 < len(SCENES) else leaves
            opacity = window(t, scene.start - 0.2, end, 0.35)
            _paste_centred(frame, self.captions[scene.key], CAPTION_Y, opacity, rise=10)
            if scene.key in self.subs:
                _paste_centred(frame, self.subs[scene.key], SUB_Y, opacity, rise=10)

        end_opacity = window(t, END_CARD, DURATION + 1, 0.7)
        end_height = self.fonts.display_small.size * 1.15
        end_top = 560 - end_height * (len(self.end_name) - 1) / 2
        for index, layer in enumerate(self.end_name):
            _paste_centred(frame, layer, end_top + index * end_height, end_opacity, rise=16)
        below = end_top + len(self.end_name) * end_height
        _paste_centred(frame, self.end_line, below + 18, end_opacity, rise=16)
        _paste_centred(frame, self.end_mark, HEIGHT - 120, end_opacity)

        return frame.convert("RGB")
