"""Keeps sample links working on busy days.

Firebase's free plan serves 360 MB a day across the project. Every half hour this reads how much
has been served since midnight Pacific time (when the allowance resets). At 200 MB it publishes
the same site with one redirect, so every sample and showcase address forwards to the identical
page on the GitHub Pages copy: links already sent keep working and Firebase only serves a tiny
redirect. The next day it switches back. The usage figure can trail by an hour or so, which is
why the switch happens well before the real limit.
"""

import json
import os
from datetime import UTC, datetime
from zoneinfo import ZoneInfo

from google.auth.transport.requests import AuthorizedSession
from google.oauth2 import service_account

from .config import load_config
from .publish.firebase import TRAFFIC_KEY, FirebasePublisher, Release
from .storage import Storage

PACIFIC = ZoneInfo("America/Los_Angeles")
SWITCH_AT_BYTES = int(os.environ.get("TRAFFIC_SWITCH_MB", "200")) * 1_000_000
METRIC = "firebasehosting.googleapis.com/network/sent_bytes_count"
MONITORING_SCOPE = "https://www.googleapis.com/auth/monitoring.read"


def log(message: str) -> None:
    print(message, flush=True)  # noqa: T201


def _timestamp(moment: datetime) -> str:
    return moment.astimezone(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


def bytes_served_today(service_account_json: str) -> int:
    """Bytes served by every Firebase Hosting site of the project since midnight Pacific."""
    info = json.loads(service_account_json)
    credentials = service_account.Credentials.from_service_account_info(
        info, scopes=[MONITORING_SCOPE]
    )
    session = AuthorizedSession(credentials)
    now = datetime.now(PACIFIC)
    midnight = now.replace(hour=0, minute=0, second=0, microsecond=0)
    elapsed = max(60, int((now - midnight).total_seconds()))
    response = session.get(
        f"https://monitoring.googleapis.com/v3/projects/{info['project_id']}/timeSeries",
        params={
            "filter": f'metric.type="{METRIC}"',
            "interval.startTime": _timestamp(midnight),
            "interval.endTime": _timestamp(now),
            "aggregation.alignmentPeriod": f"{elapsed}s",
            "aggregation.perSeriesAligner": "ALIGN_SUM",
            "aggregation.crossSeriesReducer": "REDUCE_SUM",
        },
        timeout=60,
    )
    if response.status_code == 403:
        raise PermissionError(
            "The Firebase service account can't read usage. In Google Cloud, IAM, give it the "
            "Monitoring Viewer role."
        )
    response.raise_for_status()
    total = 0
    for series in response.json().get("timeSeries", []):
        for point in series.get("points", []):
            value = point.get("value", {})
            total += int(value.get("int64Value") or value.get("doubleValue") or 0)
    return total


def pages_address(repo: str) -> str:
    """The GitHub Pages address of the copy, e.g. https://owner.github.io/eumasom-samples."""
    owner, name = repo.split("/", 1)
    if name.lower() == f"{owner.lower()}.github.io":
        return f"https://{owner.lower()}.github.io"
    return f"https://{owner.lower()}.github.io/{name}"


def guard() -> None:
    config = load_config()
    if not (config.pages_repo and config.pages_token):
        log("No GitHub Pages copy is set up, so there is nothing to switch to.")
        return
    storage = Storage(config)
    state: dict = storage.get_json_or(TRAFFIC_KEY, {"mode": "firebase"})
    today = datetime.now(PACIFIC).date().isoformat()

    try:
        used = bytes_served_today(config.firebase_service_account)
    except PermissionError as error:
        # Nothing can be switched without the usage figure; Firebase simply keeps serving.
        log(f"::warning::{error}")
        return
    log(f"Firebase served {used / 1_000_000:.0f} MB today of the 360 MB allowance.")

    if state.get("mode") == "github" and state.get("day") != today:
        target = {"mode": "firebase", "day": today}
        reason = "A new day: sample links are served by Firebase again."
    elif state.get("mode") != "github" and used >= SWITCH_AT_BYTES:
        target = {"mode": "github", "day": today, "target": pages_address(config.pages_repo)}
        reason = "Over 200 MB today: sample links now forward to the GitHub Pages copy."
    else:
        return

    storage.put_json(TRAFFIC_KEY, target)
    try:
        publisher = FirebasePublisher(
            storage,
            config.firebase_site,
            config.firebase_service_account,
            config.media_base_url,
            config.storage_endpoint,
            config.dashboard_url,
        )
        # No new files: the same site is released with the new setting.
        publisher.publish(Release(files={}))
    except Exception:
        storage.put_json(TRAFFIC_KEY, state)
        raise
    log(reason)
