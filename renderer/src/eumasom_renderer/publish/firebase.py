"""Publishes the sample site to Firebase Hosting through its REST API.

Firebase replaces the whole site on every release, so a manifest of every published file
(path to content hash) is kept in storage. Each release lists all paths, and Firebase only asks
for files whose content it hasn't seen. Gzipped copies are kept in storage too, so a file can be
uploaded again if Firebase ever asks for it.
"""

import gzip
import hashlib
import json
import sys
from dataclasses import dataclass, field
from urllib.parse import urlparse

from google.auth.transport.requests import AuthorizedSession
from google.oauth2 import service_account

from ..storage import Storage

API = "https://firebasehosting.googleapis.com/v1beta1"
SCOPES = ["https://www.googleapis.com/auth/firebase.hosting"]
MANIFEST_KEY = "site/manifest.json"
# Where sample links are being served today: {"mode": "firebase" | "github", "day": "YYYY-MM-DD",
# "target": "https://owner.github.io/eumasom-samples"}. Written by the traffic guard.
TRAFFIC_KEY = "site/traffic.json"
POPULATE_BATCH = 1000
TIMEOUT = 60
# Releases kept on each site. Every publish makes a new version, and old versions count
# against the free Hosting storage until they are deleted.
KEEP_RELEASES = 5


def gzip_bytes(data: bytes) -> bytes:
    """Deterministic gzip (no timestamp), so identical content always gets the same hash."""
    return gzip.compress(data, compresslevel=9, mtime=0)


def content_hash(gzipped: bytes) -> str:
    return hashlib.sha256(gzipped).hexdigest()


def stored_copy_key(digest: str) -> str:
    return f"site/files/{digest}.gz"


@dataclass
class Release:
    """What changes in this release: files to add or replace, and samples to take down."""

    files: dict[str, bytes] = field(default_factory=dict)
    removed_slugs: set[str] = field(default_factory=set)


def _origin(url: str) -> str:
    parsed = urlparse(url)
    return f"{parsed.scheme}://{parsed.netloc}"


def hosting_config(
    media_base_url: str, storage_endpoint: str, dashboard_url: str = "", redirect_to: str = ""
) -> dict:
    """Security headers for every page; media may only come from our own services.

    Only design previews may be shown inside another page, and only inside the dashboard. With
    redirect_to, every sample and showcase address forwards to the same page on the GitHub
    Pages copy, so a busy day never uses up the free Firebase allowance: links already sent
    keep working, and only a tiny redirect is served from here.
    """
    media_sources = f"'self' {_origin(media_base_url)} {_origin(storage_endpoint)}"
    rules = [
        "default-src 'none'",
        "script-src 'self'",
        "style-src 'self' https://fonts.googleapis.com",
        "font-src https://fonts.gstatic.com",
        f"img-src {media_sources} data:",
        f"media-src {media_sources}",
        "connect-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
    ]
    framed_by = _origin(dashboard_url) if dashboard_url else "'none'"
    preview_policy = "; ".join([*rules, f"frame-ancestors {framed_by}"])
    policy = "; ".join([*rules, "frame-ancestors 'none'"])
    # The REST API takes headers as a name-to-value map (firebase.json uses a list instead).
    security = {
        "Content-Security-Policy": policy,
        "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
    }
    redirects = (
        [
            {
                "regex": "^/(?P<area>d|designs)/(?P<rest>.*)$",
                "location": f"{redirect_to.rstrip('/')}/:area/:rest",
                "statusCode": 302,
            }
        ]
        if redirect_to
        else []
    )
    return {
        "trailingSlashBehavior": "ADD",
        **({"redirects": redirects} if redirects else {}),
        "headers": [
            {"glob": "**", "headers": security},
            {
                "glob": "/d/**",
                "headers": {
                    "X-Robots-Tag": "noindex, nofollow, noarchive",
                    "Cache-Control": "public, max-age=300",
                },
            },
            {
                "glob": "/designs/**",
                "headers": {
                    "X-Robots-Tag": "noindex, nofollow, noarchive",
                    "Cache-Control": "public, max-age=300",
                    "Content-Security-Policy": preview_policy,
                },
            },
            {
                "glob": "/d/*/l/**",
                "headers": {"Content-Security-Policy": preview_policy},
            },
            {
                # Photos change only when a sample is remade, so browsers and the CDN keep them.
                "glob": "/d/**/*.@(webp|jpg)",
                "headers": {
                    "X-Robots-Tag": "noindex, nofollow, noarchive",
                    "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
                },
            },
            {
                "glob": "/assets/**",
                "headers": {"Cache-Control": "public, max-age=86400"},
            },
        ],
    }


class FirebasePublisher:
    def __init__(
        self,
        storage: Storage,
        site: str,
        service_account_json: str,
        media_base_url: str,
        storage_endpoint: str,
        dashboard_url: str = "",
    ) -> None:
        info = json.loads(service_account_json)
        credentials = service_account.Credentials.from_service_account_info(info, scopes=SCOPES)
        self._project = str(info.get("project_id", ""))
        self._session = AuthorizedSession(credentials)
        self._storage = storage
        self._site = site
        self._hosting = (media_base_url, storage_endpoint, dashboard_url)

    def publish(self, release: Release) -> int:
        """Creates and releases a new version. Returns how many files had to be uploaded."""
        manifest: dict[str, str] = self._storage.get_json_or(MANIFEST_KEY, {})
        for slug in release.removed_slugs:
            prefix = f"/d/{slug}/"
            manifest = {
                path: digest for path, digest in manifest.items() if not path.startswith(prefix)
            }

        fresh: dict[str, bytes] = {}
        for path, data in release.files.items():
            gzipped = gzip_bytes(data)
            digest = content_hash(gzipped)
            if manifest.get(path) != digest:
                fresh[digest] = gzipped
                self._storage.put_bytes(stored_copy_key(digest), gzipped, "application/gzip")
            manifest[path] = digest

        try:
            removed = self.prune()
            if removed:
                sys.stderr.write(f"[publish] deleted {removed} old Hosting versions\n")
        except RuntimeError as error:
            # Cleaning up must never stop a publish; the next run tries again.
            sys.stderr.write(f"[publish] could not delete old Hosting versions: {error}\n")
        # Today's choice of host is read at the last moment, so a publish never undoes a switch.
        traffic = self._storage.get_json_or(TRAFFIC_KEY, {})
        redirect_to = traffic.get("target", "") if traffic.get("mode") == "github" else ""
        config = hosting_config(*self._hosting, redirect_to=redirect_to)
        version = self._call("POST", f"{API}/sites/{self._site}/versions", {"config": config})
        name = version["name"]

        uploaded = 0
        paths = sorted(manifest.items())
        for start in range(0, len(paths), POPULATE_BATCH):
            batch = dict(paths[start : start + POPULATE_BATCH])
            result = self._call("POST", f"{API}/{name}:populateFiles", {"files": batch})
            for digest in result.get("uploadRequiredHashes", []):
                body = fresh.get(digest) or self._storage.get_bytes(stored_copy_key(digest))
                response = self._session.post(
                    f"{result['uploadUrl']}/{digest}",
                    data=body,
                    headers={"Content-Type": "application/octet-stream"},
                    timeout=TIMEOUT,
                )
                response.raise_for_status()
                uploaded += 1

        self._call("PATCH", f"{API}/{name}?update_mask=status", {"status": "FINALIZED"})
        self._call("POST", f"{API}/sites/{self._site}/releases?versionName={name}", {})
        self._storage.put_json(MANIFEST_KEY, manifest)
        self._forget_unused(manifest)
        return uploaded

    def prune(self) -> int:
        """Keeps only the newest releases on every site in the project and deletes older versions.

        This covers the dashboard sites too, whose deploys add a version each time. Returns how
        many versions were deleted.
        """
        sites = [self._site]
        if self._project:
            listed = self._call("GET", f"{API}/projects/{self._project}/sites", None)
            sites = [site["name"].rsplit("/", 1)[-1] for site in listed.get("sites", [])] or sites
        deleted = 0
        for site in sites:
            self._call(
                "PATCH",
                f"{API}/sites/{site}/channels/live?updateMask=retainedReleaseCount",
                {"retainedReleaseCount": KEEP_RELEASES},
            )
            deleted += self._delete_old_versions(site)
        return deleted

    def _delete_old_versions(self, site: str) -> int:
        live = self._call("GET", f"{API}/sites/{site}/channels/live", None)
        live_version = live.get("release", {}).get("version", {}).get("name", "")
        finished: list[dict] = []
        token = ""
        while True:
            query = "pageSize=100" + (f"&pageToken={token}" if token else "")
            page = self._call("GET", f"{API}/sites/{site}/versions?{query}", None)
            finished += [v for v in page.get("versions", []) if v.get("status") == "FINALIZED"]
            token = page.get("nextPageToken", "")
            if not token:
                break
        finished.sort(key=lambda v: v.get("createTime", ""), reverse=True)
        deleted = 0
        for version in finished[KEEP_RELEASES:]:
            if version["name"] == live_version:
                continue
            self._call("DELETE", f"{API}/{version['name']}", None)
            deleted += 1
        return deleted

    def _forget_unused(self, manifest: dict[str, str]) -> None:
        in_use = set(manifest.values())
        for key, _ in self._storage.list_keys("site/files/"):
            digest = key.removeprefix("site/files/").removesuffix(".gz")
            if digest not in in_use:
                self._storage.delete(key)

    def _call(self, method: str, url: str, body: dict | None) -> dict:
        response = self._session.request(method, url, json=body, timeout=TIMEOUT)
        if not response.ok:
            try:
                reason = str(response.json().get("error", {}).get("message", ""))[:300]
            except ValueError:
                reason = ""
            raise RuntimeError(f"Firebase Hosting responded with {response.status_code}: {reason}")
        return response.json() if response.content else {}
