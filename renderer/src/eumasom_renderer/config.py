"""Settings read from the environment. Every value is required except the tuning knobs."""

import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Config:
    account_id: str
    access_key_id: str
    secret_access_key: str
    bucket: str
    demo_base_url: str
    max_jobs: int
    time_budget_seconds: int

    @property
    def endpoint_url(self) -> str:
        return f"https://{self.account_id}.r2.cloudflarestorage.com"


def load_config() -> Config:
    missing = [
        name
        for name in ("R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "DEMO_BASE_URL")
        if not os.environ.get(name)
    ]
    if missing:
        raise RuntimeError(f"Missing settings: {', '.join(missing)}")

    demo_base_url = os.environ["DEMO_BASE_URL"].rstrip("/")
    if not demo_base_url.startswith("https://"):
        raise RuntimeError("DEMO_BASE_URL must start with https://")

    return Config(
        account_id=os.environ["R2_ACCOUNT_ID"],
        access_key_id=os.environ["R2_ACCESS_KEY_ID"],
        secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"],
        bucket=os.environ.get("R2_BUCKET", "eumasom-media"),
        demo_base_url=demo_base_url,
        max_jobs=int(os.environ.get("RENDER_MAX_JOBS", "25")),
        time_budget_seconds=int(os.environ.get("RENDER_TIME_BUDGET_SECONDS", "3000")),
    )
