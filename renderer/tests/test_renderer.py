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


def _disc(size: int, radius: int, centre: tuple[int, int]) -> "np.ndarray":
    import numpy as np

    ys, xs = np.mgrid[0:size, 0:size]
    return (((xs - centre[0]) ** 2 + (ys - centre[1]) ** 2) <= radius**2).astype("float32")


def test_a_whole_crisp_subject_scores_high_and_noise_scores_low():
    import numpy as np

    from eumasom_renderer.cutout import MIN_SCORE, cut_score

    whole = _disc(200, 70, (100, 100))
    assert cut_score(whole) > 0.85
    # Cut off by the frame: the same dish pushed against the edge.
    cut_off = _disc(200, 70, (20, 100))
    assert cut_score(cut_off) < cut_score(whole)
    # A busy scene: unsure everywhere and touching every edge.
    busy = np.random.default_rng(1).uniform(0.3, 0.7, (200, 200)).astype("float32")
    assert cut_score(busy) < MIN_SCORE
    assert cut_score(np.zeros((200, 200), "float32")) == 0.0


def test_a_cutout_is_cropped_to_its_subject_and_fades_where_the_frame_cuts_it():
    import numpy as np

    from eumasom_renderer.cutout import to_rgba

    image = np.full((200, 200, 3), 128, np.uint8)
    rgba = to_rgba(image, _disc(200, 40, (100, 100)))
    assert rgba.shape[2] == 4 and rgba.shape[0] < 200
    edge = to_rgba(image, np.ones((200, 200), "float32"))
    assert edge[0, 100, 3] == 0 and edge[100, 100, 3] == 255


def test_cutouts_are_ranked_best_first_and_weak_ones_are_left_out(monkeypatch):
    import numpy as np

    from eumasom_renderer import cutout

    def mask(size):
        plate = np.zeros((200, 200), "float32")
        plate[100 - size : 100 + size, 100 - size : 100 + size] = 1.0
        return plate

    masks = {0: np.zeros((200, 200), "float32"), 1: mask(40), 2: mask(70)}
    monkeypatch.setattr(cutout, "subject_mask", lambda image: masks[int(image[0, 0, 0])])
    images = [np.full((200, 200, 3), index, "uint8") for index in range(3)]

    ranked = cutout.ranked_cutouts(images, keep=2)
    assert len(ranked) == 2
    assert ranked[0].score >= ranked[1].score
    assert 0 not in {cut.index for cut in ranked}
    assert cutout.best_cutout(images).index == ranked[0].index


def test_the_shop_film_draws_every_scene_with_the_business_web_address(tmp_path):
    from PIL import Image

    from eumasom_renderer.film.capture import ShopScreens
    from eumasom_renderer.film.screens import SCREEN_KINDS
    from eumasom_renderer.film.shop_film import (
        DURATION,
        END_CARD,
        SCENES,
        ShopFilmRenderer,
        web_address,
    )

    assert web_address("Ziva Women's Wear") == "zivawomenswear.com.ng"
    starts = [scene.start for scene in SCENES]
    assert starts == sorted(starts) and starts[-1] < END_CARD < DURATION

    screen = Image.new("RGB", (780, 1688), (240, 230, 220))
    screens = ShopScreens(
        page=Image.new("RGB", (780, 5200), (250, 245, 240)),
        chat=screen,
        owner=screen,
        bag=screen,
        pay=screen,
        confirmed=screen,
        catalog=screen,
        viewer=screen,
        extras={kind: screen for kind in SCREEN_KINDS},
    )
    renderer = ShopFilmRenderer(
        screens, "Ziva Women's Wear", {"surface": "#f6ecef", "accent": "#e2588c"}, tmp_path
    )
    for t in (1.0, *(scene.start + 1.0 for scene in SCENES), DURATION - 1):
        assert renderer.frame(t).size == (720, 1280)


def test_person_designs_cut_out_a_photo_of_the_item_being_worn(tmp_path, monkeypatch):
    from eumasom_renderer import main

    seen: list[list[str | None]] = []

    def fake_cutouts(storage, slug, pool, media_dir, keep=1):
        seen.append([kind for _image, kind in pool])
        return []

    class Storage:
        def put_bytes(self, key, body, content_type) -> None:
            pass

    monkeypatch.setattr(main, "hero_cutouts", fake_cutouts)
    rng = np.random.default_rng(3)
    photo = lambda: rng.integers(0, 255, (700, 600, 3), dtype=np.uint8)  # noqa: E731
    images = [(photo(), "product"), (photo(), "worn"), (photo(), "product")]
    main.shop_photos(Storage(), "a-shop", images, [0, 1, 2], tmp_path / "a", cutouts=1, person=True)
    main.shop_photos(Storage(), "a-shop", images, [0, 1, 2], tmp_path / "b", cutouts=1)
    assert seen[0] == ["worn"]
    assert seen[1] == ["product", "worn", "product"]
    assert "bare" in main.CUTOUT_TEMPLATES
    assert main.PERSON_CUTOUT_TEMPLATES <= main.CUTOUT_TEMPLATES


def test_a_sample_moved_to_a_cutout_design_gets_its_cutouts_on_rebuild(tmp_path, monkeypatch):
    from eumasom_renderer import main

    asked: list[int] = []

    def fake_cutouts(storage, slug, pool, media_dir, keep=1):
        asked.append(keep)
        return [f"media/{slug}/hero-cut.webp", f"media/{slug}/offer-cut.webp"][:keep]

    rng = np.random.default_rng(5)
    image = rng.integers(0, 255, (700, 600, 3), dtype=np.uint8)
    photo = cv2.imencode(".jpg", image)[1].tobytes()

    class Storage:
        def get_bytes(self, key) -> bytes:
            return photo

    monkeypatch.setattr(main, "hero_cutouts", fake_cutouts)
    sample = {
        "niche": "food",
        "template": "zest",
        "photos": {"gallery": ["media/s/photo-1.webp"], "kinds": ["product"]},
    }
    assert main.add_missing_cutouts(Storage(), "s", sample, tmp_path)
    assert sample["photos"]["cutout"] == "media/s/hero-cut.webp"
    assert sample["photos"]["offerCutout"] == "media/s/offer-cut.webp"
    # Already cut, or a design without a cut-out: nothing to do.
    assert not main.add_missing_cutouts(Storage(), "s", sample, tmp_path)
    assert not main.add_missing_cutouts(Storage(), "s", {**sample, "template": "glam"}, tmp_path)
    assert asked == [2]
