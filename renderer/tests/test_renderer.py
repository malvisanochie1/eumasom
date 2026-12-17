import cv2
import numpy as np
import pytest
from pydantic import ValidationError

from eumasom_renderer.film.compose import ease_in_out, window
from eumasom_renderer.jobs import RenderJob
from eumasom_renderer.main import point_hero_home, with_clean_flags
from eumasom_renderer.photos.enhance import PhotoRejectedError, decode, enhance, quality_score
from eumasom_renderer.photos.palette import build_palette, contrast_ratio


def solid(colour: tuple[int, int, int], size: tuple[int, int] = (600, 800)) -> np.ndarray:
    image = np.zeros((size[0], size[1], 3), dtype=np.uint8)
    image[:] = colour[::-1]
    return image


def hex_to_rgb(value: str) -> tuple[int, int, int]:
    return int(value[1:3], 16), int(value[3:5], 16), int(value[5:7], 16)


class TestPalette:
    def test_accent_keeps_white_text_readable(self) -> None:
        palette = build_palette([solid((240, 200, 60)), solid((250, 248, 240))])
        assert (
            contrast_ratio(hex_to_rgb(palette["accent"]), hex_to_rgb(palette["accentInk"])) >= 4.5
        )

    def test_neutral_rooms_get_a_calm_fallback(self) -> None:
        palette = build_palette([solid((200, 200, 200)), solid((120, 120, 120))])
        assert palette["accent"].startswith("#")
        assert hex_to_rgb(palette["surface"])[0] > 230


class TestPhotos:
    def test_rejects_tiny_and_broken_images(self) -> None:
        tiny = cv2.imencode(".jpg", solid((100, 100, 100), (100, 100)))[1].tobytes()
        with pytest.raises(PhotoRejectedError):
            decode(tiny)
        with pytest.raises(PhotoRejectedError):
            decode(b"not an image")

    def test_enhance_fits_width_without_changing_shape(self) -> None:
        image = np.random.default_rng(1).integers(0, 255, (900, 1600, 3), dtype=np.uint8)
        result = enhance(image, 1200)
        assert result.shape == (675, 1200, 3)

    def test_prefers_sharp_landscape_photos(self) -> None:
        sharp = np.random.default_rng(2).integers(60, 200, (600, 900, 3), dtype=np.uint8)
        blurred = cv2.GaussianBlur(sharp, (0, 0), 6)
        assert quality_score(sharp) > quality_score(blurred)


class TestJobs:
    def base(self) -> dict:
        return {
            "slug": "palm-court-lekki-k3x7p",
            "queuedAt": "2026-12-09T06:00:00Z",
            "draft": {
                "version": 1,
                "slug": "palm-court-lekki-k3x7p",
                "niche": "shortlet",
                "template": "haven",
                "business": {
                    "name": "Palm Court",
                    "city": "Lekki",
                    "state": "Lagos",
                    "reviewCount": 4,
                },
                "sourcePhotos": ["raw/palm-court-lekki-k3x7p/0.jpg"],
            },
        }

    def test_accepts_a_valid_job(self) -> None:
        assert RenderJob.model_validate(self.base()).draft.business.name == "Palm Court"

    def test_rejects_paths_outside_the_raw_folder(self) -> None:
        job = self.base()
        job["draft"]["sourcePhotos"] = ["demos/other.json"]
        with pytest.raises(ValidationError):
            RenderJob.model_validate(job)


class TestMotion:
    def test_easing_and_windows_stay_in_range(self) -> None:
        assert ease_in_out(0) == 0 and ease_in_out(1) == 1
        assert window(5, 3, 7) == 1
        assert window(2, 3, 7) == 0
        assert 0 < window(3.1, 3, 7) < 1


def test_clean_flags_come_from_the_photo_check():
    sample = {"photos": {"gallery": ["a", "b", "c"]}, "photoText": [False, True, False]}
    assert with_clean_flags(sample)["photos"]["clean"] == [True, False, True]


def test_clean_flags_are_left_alone_when_they_tell_nothing():
    plain = {"photos": {"gallery": ["a", "b"]}, "photoText": [False, False]}
    assert "clean" not in with_clean_flags(plain)["photos"]
    missing = {"photos": {"gallery": ["a", "b"]}}
    assert with_clean_flags(missing) is missing


def test_showcase_hero_points_at_the_sample_in_src_and_srcset():
    page = b'<img src="hero.webp" srcset="hero-sm.webp 1100w, hero.webp 1600w" sizes="100vw" />'
    fixed = point_hero_home(page, "shop-x")
    assert fixed == (
        b'<img src="/d/shop-x/hero.webp" '
        b'srcset="/d/shop-x/hero-sm.webp 1100w, /d/shop-x/hero.webp 1600w" sizes="100vw" />'
    )
    assert point_hero_home(fixed, "shop-x") == fixed
