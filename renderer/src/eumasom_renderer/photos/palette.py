"""Picks a brand accent from the business's own photos, adjusted until text on it stays readable."""

import colorsys

import cv2
import numpy as np

WHITE = (255, 255, 255)
INK = (20, 17, 12)
FALLBACK_ACCENT = (47, 93, 80)


def _luminance(rgb: tuple[int, int, int]) -> float:
    def channel(value: int) -> float:
        scaled = value / 255
        return scaled / 12.92 if scaled <= 0.03928 else ((scaled + 0.055) / 1.055) ** 2.4

    red, green, blue = (channel(value) for value in rgb)
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue


def contrast_ratio(first: tuple[int, int, int], second: tuple[int, int, int]) -> float:
    lighter, darker = sorted((_luminance(first), _luminance(second)), reverse=True)
    return (lighter + 0.05) / (darker + 0.05)


def to_hex(rgb: tuple[int, int, int]) -> str:
    return "#{:02x}{:02x}{:02x}".format(*rgb)


def dominant_colours(images: list[np.ndarray], count: int = 6) -> list[tuple[int, int, int]]:
    samples = []
    for image in images:
        small = cv2.resize(image, (80, 60), interpolation=cv2.INTER_AREA)
        samples.append(small.reshape(-1, 3))
    pixels = np.float32(np.concatenate(samples))
    criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0)
    _, labels, centres = cv2.kmeans(pixels, count, None, criteria, 3, cv2.KMEANS_PP_CENTERS)
    order = np.argsort(-np.bincount(labels.flatten(), minlength=count))
    # OpenCV works in BGR; flip to RGB.
    return [tuple(int(value) for value in centres[index][::-1]) for index in order]


def _accent_candidate(colours: list[tuple[int, int, int]]) -> tuple[int, int, int]:
    """The most colourful of the common colours; neutral rooms fall back to a calm green."""
    best, best_score = FALLBACK_ACCENT, 0.0
    for rank, colour in enumerate(colours):
        hue, lightness, saturation = colorsys.rgb_to_hls(*(value / 255 for value in colour))
        score = saturation * (1 - abs(lightness - 0.45)) * (1 - rank * 0.08)
        if saturation > 0.22 and score > best_score:
            best, best_score = colour, score
    return best


def _adjust_lightness(rgb: tuple[int, int, int], lightness: float) -> tuple[int, int, int]:
    hue, _, saturation = colorsys.rgb_to_hls(*(value / 255 for value in rgb))
    red, green, blue = colorsys.hls_to_rgb(hue, lightness, min(saturation, 0.55))
    return round(red * 255), round(green * 255), round(blue * 255)


def build_palette(images: list[np.ndarray]) -> dict[str, str]:
    """Returns accent, the text colour that sits on it, and a soft page surface."""
    colours = dominant_colours(images) if images else [FALLBACK_ACCENT]
    accent = _accent_candidate(colours)

    # Darken until white text passes WCAG AA (4.5:1).
    lightness = colorsys.rgb_to_hls(*(value / 255 for value in accent))[1]
    candidate = _adjust_lightness(accent, min(lightness, 0.42))
    while contrast_ratio(candidate, WHITE) < 4.5 and lightness > 0.12:
        lightness -= 0.03
        candidate = _adjust_lightness(accent, lightness)
    ink = WHITE if contrast_ratio(candidate, WHITE) >= 4.5 else INK

    hue = colorsys.rgb_to_hls(*(value / 255 for value in accent))[0]
    red, green, blue = colorsys.hls_to_rgb(hue, 0.95, 0.22)
    surface = (round(red * 255), round(green * 255), round(blue * 255))

    return {"accent": to_hex(candidate), "accentInk": to_hex(ink), "surface": to_hex(surface)}
