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
    site_cli: Path
    max_jobs: int
    time_budget_seconds: int


def _https(name: str) -> str:
    value = os.environ[name].rstrip("/")
    if not value.startswith("https://"):
        raise RuntimeError(f"{name} must start with https://")
    return value


def load_config() -> Config:
    missing = [name for name in REQUIRED if not os.environ.get(name)]
    if missing:
        raise RuntimeError(f"Missing settings: {', '.join(missing)}")

    return Config(
        storage_endpoint=_https("STORAGE_ENDPOINT"),
        storage_region=os.environ["STORAGE_REGION"],
        bucket=os.environ["STORAGE_BUCKET"],
        access_key_id=os.environ["STORAGE_ACCESS_KEY_ID"],
        secret_access_key=os.environ["STORAGE_SECRET_ACCESS_KEY"],
        samples_url=_https("SAMPLES_URL"),
        media_base_url=_https("MEDIA_BASE_URL"),
        firebase_site=os.environ["FIREBASE_SITE"],
        firebase_service_account=os.environ["FIREBASE_SERVICE_ACCOUNT"],
        site_cli=Path(os.environ.get("SITE_CLI", "../site/dist/cli.mjs")).resolve(),
        max_jobs=int(os.environ.get("RENDER_MAX_JOBS", "25")),
        time_budget_seconds=int(os.environ.get("RENDER_TIME_BUDGET_SECONDS", "3000")),
    )
