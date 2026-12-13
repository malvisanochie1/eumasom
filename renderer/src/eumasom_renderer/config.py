"""Settings read from the environment. Every value is required except the tuning knobs."""

import os
from dataclasses import dataclass
from pathlib import Path

REQUIRED = (
    "STORAGE_ENDPOINT",
    "STORAGE_REGION",
    "STORAGE_BUCKET",
    "STORAGE_ACCESS_KEY_ID",
    "STORAGE_SECRET_ACCESS_KEY",
    "SAMPLES_URL",
    "MEDIA_BASE_URL",
    "FIREBASE_SITE",
    "FIREBASE_SERVICE_ACCOUNT",
)


@dataclass(frozen=True)
class Config:
    storage_endpoint: str
    storage_region: str
    bucket: str
    access_key_id: str
    secret_access_key: str
    samples_url: str
    media_base_url: str
    firebase_site: str
    firebase_service_account: str
    dashboard_url: str
    pages_repo: str
    pages_token: str
    pages_author: tuple[str, str]
    site_cli: Path
    max_jobs: int
    time_budget_seconds: int


def _env(name: str) -> str:
    """Values pasted into GitHub often carry a stray space or line break; drop it."""
    return os.environ.get(name, "").strip()


def _endpoint(name: str) -> str:
    """Storage dashboards show the endpoint with or without its scheme; accept both."""
    value = _env(name).rstrip("/")
    return value if "://" in value else f"https://{value}"


def _https(name: str) -> str:
    value = _env(name).rstrip("/")
    if not value.startswith("https://"):
        raise RuntimeError(f"{name} must start with https://")
    return value


def load_config() -> Config:
    missing = [name for name in REQUIRED if not _env(name)]
    if missing:
        raise RuntimeError(f"Missing settings: {', '.join(missing)}")

    return Config(
        storage_endpoint=_endpoint("STORAGE_ENDPOINT"),
        storage_region=_env("STORAGE_REGION"),
        bucket=_env("STORAGE_BUCKET"),
        access_key_id=_env("STORAGE_ACCESS_KEY_ID"),
        secret_access_key=_env("STORAGE_SECRET_ACCESS_KEY"),
        samples_url=_https("SAMPLES_URL"),
        media_base_url=_https("MEDIA_BASE_URL"),
        firebase_site=_env("FIREBASE_SITE"),
        firebase_service_account=_env("FIREBASE_SERVICE_ACCOUNT"),
        # Optional: lets the dashboard show design previews inside its own page.
        dashboard_url=_env("DASHBOARD_URL").rstrip("/"),
        # Optional: a copy of the sample site on GitHub Pages, kept in step with Firebase.
        pages_repo=_env("SAMPLES_PAGES_REPO"),
        pages_token=_env("SAMPLES_PAGES_TOKEN"),
        pages_author=(_env("SAMPLES_PAGES_AUTHOR_NAME"), _env("SAMPLES_PAGES_AUTHOR_EMAIL")),
        site_cli=Path(os.environ.get("SITE_CLI", "../site/dist/cli.mjs")).resolve(),
        max_jobs=int(os.environ.get("RENDER_MAX_JOBS", "25")),
        time_budget_seconds=int(os.environ.get("RENDER_TIME_BUDGET_SECONDS", "3000")),
    )
