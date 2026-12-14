"""The preview films: title, a scroll through the site, its key steps, end card.

Booking sites get a 24-second film; shops get a 32-second one with the assistant, the bag,
payment, the confirmed order and the owner's view (see SHOP below).

Every film carries the same narration (film/voiceover.m4a, Kokoro voice af_heart at 0.92 speed),
written to fit any shortlet or event centre and timed to the film's scenes:
0.35 s title, 3.1 site, 6.9 photos, 11.1 dates, 13.9 pay, 16.7 confirmed, 20.6 end card.
"""

import contextlib
import subprocess  # noqa: S404 (runs the ffmpeg binary with fixed arguments)
from dataclasses import dataclass
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

from .capture import Screens, ShopScreens

WIDTH, HEIGHT, FPS = 720, 1280, 30
DURATION = 24.0
MAX_BYTES = 3_000_000
VOICEOVER = Path(__file__).with_name("voiceover.m4a")

SCREEN_W = 404
SCREEN_H = round(SCREEN_W * 844 / 390)
BEZEL = 12
PHONE_RADIUS = 58
PHONE_TOP = 250

CAPTION_Y = 150


def ease_out(value: float) -> float:
    value = min(max(value, 0.0), 1.0)
    return 1 - (1 - value) ** 3


def ease_in_out(value: float) -> float:
    value = min(max(value, 0.0), 1.0)
    return 4 * value**3 if value < 0.5 else 1 - (-2 * value + 2) ** 3 / 2


def window(t: float, start: float, end: float, fade: float = 0.4) -> float:
    """Opacity for something shown between start and end, fading in and out."""
    if t < start or t > end:
        return 0.0
    return ease_out(min((t - start) / fade, (end - t) / fade, 1.0))


@dataclass(frozen=True)
class Fonts:
    display: ImageFont.FreeTypeFont
    display_small: ImageFont.FreeTypeFont
    caption: ImageFont.FreeTypeFont
    small: ImageFont.FreeTypeFont


def load_fonts(font_dir: Path) -> Fonts:
    def font(name: str, size: int, style: str) -> ImageFont.FreeTypeFont:
        path = font_dir / name
        if not path.exists():
            return ImageFont.truetype("DejaVuSans.ttf", size)
        loaded = ImageFont.truetype(str(path), size)
        # Variable fonts open at their default instance; pick the named weight we want.
        with contextlib.suppress(OSError, ValueError):
            loaded.set_variation_by_name(style)
        return loaded

    return Fonts(
        display=font("Fraunces.ttf", 64, "Regular"),
        display_small=font("Fraunces.ttf", 40, "Regular"),
        caption=font("Inter.ttf", 34, "Medium"),
        small=font("Inter.ttf", 24, "Regular"),
    )


def _hex(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return int(value[0:2], 16), int(value[2:4], 16), int(value[4:6], 16)


def _background(surface: tuple[int, int, int], accent: tuple[int, int, int]) -> Image.Image:
    base = Image.new("RGB", (WIDTH, HEIGHT), surface)
    glow = Image.new("RGB", (WIDTH, HEIGHT), surface)
    draw = ImageDraw.Draw(glow)
    tint = tuple(round(s * 0.82 + a * 0.18) for s, a in zip(surface, accent, strict=True))
    draw.ellipse((-260, 760, 520, 1560), fill=tint)
    draw.ellipse((360, -240, 1040, 420), fill=tint)
    return Image.blend(base, glow.filter(ImageFilter.GaussianBlur(140)), 0.9)


def _phone_shell() -> tuple[Image.Image, Image.Image]:
    """The white bezel with a soft shadow, and the mask for the screen inside it."""
    width, height = SCREEN_W + 2 * BEZEL, SCREEN_H + 2 * BEZEL
    shadow_pad = 60
    shell = Image.new("RGBA", (width + 2 * shadow_pad, height + 2 * shadow_pad), (0, 0, 0, 0))
    shadow = Image.new("RGBA", shell.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle(
        (shadow_pad, shadow_pad + 24, shadow_pad + width, shadow_pad + height + 24),
        radius=PHONE_RADIUS,
        fill=(20, 17, 12, 70),
    )
    shell.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(28)))
    ImageDraw.Draw(shell).rounded_rectangle(
        (shadow_pad, shadow_pad, shadow_pad + width, shadow_pad + height),
        radius=PHONE_RADIUS,
        fill=(255, 255, 255, 255),
    )
    mask = Image.new("L", (SCREEN_W, SCREEN_H), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, SCREEN_W, SCREEN_H), radius=PHONE_RADIUS - BEZEL, fill=255
    )
    return shell, mask


def _text_layer(
    text: str, font: ImageFont.FreeTypeFont, colour: tuple[int, int, int]
) -> Image.Image:
    left, top, right, bottom = font.getbbox(text)
    layer = Image.new("RGBA", (right - left + 4, bottom - top + 8), (0, 0, 0, 0))
    ImageDraw.Draw(layer).text((2 - left, 4 - top), text, font=font, fill=(*colour, 255))
    return layer


def _wrap(text: str, font: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines: list[str] = []
    for word in text.split():
        candidate = f"{lines[-1]} {word}" if lines else word
        if lines and font.getlength(candidate) <= width:
            lines[-1] = candidate
        else:
            lines.append(word)
    return lines


def _paste_centred(
    frame: Image.Image, layer: Image.Image, centre_y: float, opacity: float, rise: float = 0
) -> None:
    if opacity <= 0:
        return
    faded = layer.copy()
    faded.putalpha(faded.getchannel("A").point(lambda value: round(value * opacity)))
    x = (WIDTH - layer.width) // 2
    y = round(centre_y - layer.height / 2 + (1 - opacity) * rise)
    frame.alpha_composite(faded, (x, y))


@dataclass(frozen=True)
class FilmScript:
    """What one kind of film says and shows, and when."""

    subtitle: str
    #: (key, caption, start, end) in seconds.
    captions: tuple[tuple[str, str, float, float], ...]
    #: When each step screen fades in over the scrolling page, in the order given to the film.
    step_starts: tuple[float, ...]
    scroll_end: float
    phone_leaves: float
    end_card: float
    duration: float
    voiceover: Path


BOOKING = FilmScript(
    subtitle="Your booking site, a first look",
    captions=(
        ("site", "Your own booking site", 3.0, 6.6),
        ("photos", "Your photos, your prices", 6.8, 10.8),
        ("dates", "Guests pick their dates", 11.0, 13.7),
        ("pay", "They pay you directly", 13.8, 16.5),
        ("confirmed", "Confirmed instantly", 16.6, 19.4),
    ),
    step_starts=(11.0, 13.8, 16.6),
    scroll_end=10.4,
    phone_leaves=19.4,
    end_card=20.4,
    duration=DURATION,
    voiceover=VOICEOVER,
)

# Narration: film/voiceover-shop.m4a, Kokoro voice af_heart at 0.92 speed, lines starting at
# 0.35 title, 3.1 shop, 6.9 prices, 10.7 assistant, 14.5 bag, 17.7 pay, 20.9 confirmed,
# 24.1 owner, 28.5 end card.
SHOP = FilmScript(
    subtitle="Your online shop, a first look",
    captions=(
        ("site", "Your own online shop", 3.0, 6.6),
        ("prices", "Every piece, with its price", 6.8, 10.4),
        ("chat", "Every \u201chow much?\u201d answered", 10.6, 14.2),
        ("bag", "Customers fill their bag", 14.4, 17.4),
        ("pay", "Card or transfer at checkout", 17.6, 20.6),
        ("confirmed", "Confirmed by the bank", 20.8, 23.8),
        ("owner", "Every order, on your phone", 24.0, 27.4),
    ),
    step_starts=(10.6, 14.4, 17.6, 20.8, 24.0),
    scroll_end=10.2,
    phone_leaves=27.4,
    end_card=28.4,
    duration=32.0,
    voiceover=Path(__file__).with_name("voiceover-shop.m4a"),
)


class FilmRenderer:
    def __init__(
        self,
        page: Image.Image,
        steps: list[Image.Image],
        name: str,
        palette: dict[str, str],
        font_dir: Path,
        script: FilmScript = BOOKING,
    ):
        self.script = script
        self.fonts = load_fonts(font_dir)
        self.ink = (23, 21, 15)
        self.muted = (108, 103, 93)
        surface, accent = _hex(palette["surface"]), _hex(palette["accent"])
        self.background = _background(surface, accent).convert("RGBA")
        self.shell, self.mask = _phone_shell()

        scale = SCREEN_W / page.width
        self.page = page.resize((SCREEN_W, round(page.height * scale)), Image.Resampling.LANCZOS)
        self.steps = [
            screen.resize((SCREEN_W, SCREEN_H), Image.Resampling.LANCZOS) for screen in steps
        ]
        self.scroll_limit = max(0, min(self.page.height - SCREEN_H, 2900))

        self.title_lines = [
            _text_layer(line, self.fonts.display, self.ink)
            for line in _wrap(name, self.fonts.display, WIDTH - 120)[:3]
        ]
        self.subtitle = _text_layer(script.subtitle, self.fonts.caption, self.muted)
        self.captions = {
            key: _text_layer(text, self.fonts.caption, self.ink)
            for key, text, _start, _end in script.captions
        }
        self.end_name = [
            _text_layer(line, self.fonts.display_small, self.ink)
            for line in _wrap(name, self.fonts.display_small, WIDTH - 140)[:3]
        ]
        self.end_line = _text_layer("Ready when you are.", self.fonts.caption, self.muted)
        self.end_mark = _text_layer("Sample preview by Eumasom", self.fonts.small, self.muted)

    def _screen_at(self, t: float) -> Image.Image:
        progress = ease_in_out((t - 3.4) / (self.script.scroll_end - 3.4))
        offset = round(self.scroll_limit * progress)
        screen = self.page.crop((0, offset, SCREEN_W, offset + SCREEN_H))
        for start, image in zip(self.script.step_starts, self.steps, strict=True):
            if t >= start:
                screen = Image.blend(screen, image, ease_out((t - start) / 0.45))
        return screen

    def frame(self, t: float) -> Image.Image:
        frame = self.background.copy()
        script = self.script

        title_opacity = window(t, 0.15, 2.6, 0.6)
        line_height = self.fonts.display.size * 1.12
        top = 520 - line_height * (len(self.title_lines) - 1) / 2
        for index, layer in enumerate(self.title_lines):
            _paste_centred(frame, layer, top + index * line_height, title_opacity, rise=18)
        _paste_centred(
            frame, self.subtitle, top + len(self.title_lines) * line_height + 20, title_opacity, 18
        )

        if 2.0 <= t <= script.phone_leaves + 1.2:
            rise = 1 - ease_out((t - 2.0) / 1.2)
            leave = ease_in_out((t - script.phone_leaves) / 1.2)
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

        for key, _text, start, end in script.captions:
            _paste_centred(frame, self.captions[key], CAPTION_Y, window(t, start, end), rise=12)

        end_opacity = window(t, script.end_card, script.duration + 1, 0.7)
        end_height = self.fonts.display_small.size * 1.15
        end_top = 560 - end_height * (len(self.end_name) - 1) / 2
        for index, layer in enumerate(self.end_name):
            _paste_centred(frame, layer, end_top + index * end_height, end_opacity, rise=16)
        below = end_top + len(self.end_name) * end_height
        _paste_centred(frame, self.end_line, below + 18, end_opacity, rise=16)
        _paste_centred(frame, self.end_mark, HEIGHT - 120, end_opacity)

        return frame.convert("RGB")


def _encode(renderer: FilmRenderer, output: Path, crf: int) -> None:
    # The narration goes in when it ships with the package; the film is silent otherwise.
    voiceover = renderer.script.voiceover
    duration = renderer.script.duration
    voice = (
        ["-i", str(voiceover), "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "96k"]
        if voiceover.exists()
        else ["-an"]
    )
    command = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{WIDTH}x{HEIGHT}", "-r", str(FPS), "-i", "-",
        *voice,
        "-c:v", "libx264", "-preset", "veryfast", "-crf", str(crf),
        "-maxrate", "1100k", "-bufsize", "2200k",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-t", str(duration),
        str(output),
    ]  # fmt: skip
    process = subprocess.Popen(command, stdin=subprocess.PIPE)  # noqa: S603
    assert process.stdin is not None
    for index in range(round(duration * FPS)):
        process.stdin.write(renderer.frame(index / FPS).tobytes())
    process.stdin.close()
    if process.wait() != 0:
        raise RuntimeError("Video encoding failed")


def render_film(
    screens: Screens | ShopScreens,
    name: str,
    palette: dict[str, str],
    font_dir: Path,
    workdir: Path,
) -> tuple[Path, Path]:
    """Renders film.mp4 (under 3 MB) and poster.jpg into workdir."""
    if isinstance(screens, ShopScreens):
        steps = [screens.chat, screens.bag, screens.pay, screens.confirmed, screens.owner]
        renderer = FilmRenderer(screens.page, steps, name, palette, font_dir, SHOP)
    else:
        steps = [screens.choose, screens.pay, screens.confirmed]
        renderer = FilmRenderer(screens.page, steps, name, palette, font_dir)
    video = workdir / "film.mp4"
    for crf in (26, 30, 34):
        _encode(renderer, video, crf)
        if video.stat().st_size <= MAX_BYTES:
            break

    poster = workdir / "poster.jpg"
    renderer.frame(5.0).save(poster, "JPEG", quality=84, optimize=True, progressive=True)
    return video, poster
