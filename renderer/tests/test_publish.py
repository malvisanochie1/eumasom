import json

from eumasom_renderer.publish.firebase import (
    FirebasePublisher,
    Release,
    content_hash,
    gzip_bytes,
    hosting_config,
)


class FakeStorage:
    def __init__(self) -> None:
        self.objects: dict[str, bytes] = {}

    def get_json_or(self, key, default):
        return json.loads(self.objects[key]) if key in self.objects else default

    def put_json(self, key, value) -> None:
        self.objects[key] = json.dumps(value).encode()

    def put_bytes(self, key, body, content_type) -> None:
        self.objects[key] = body

    def get_bytes(self, key) -> bytes:
        return self.objects[key]

    def list_keys(self, prefix):
        return [(key, 0.0) for key in sorted(self.objects) if key.startswith(prefix)]

    def delete(self, key) -> None:
        self.objects.pop(key, None)


class FakeResponse:
    def __init__(self, body=None) -> None:
        self._body = body or {}
        self.ok = True
        self.status_code = 200
        self.content = b"{}"

    def json(self):
        return self._body

    def raise_for_status(self) -> None:
        return None


class FakeSession:
    """Plays Firebase: asks only for hashes it has never received."""

    def __init__(self) -> None:
        self.known: set[str] = set()
        self.populated: dict[str, str] = {}
        self.uploads: list[str] = []
        self.released = False
        self.configs: list[dict] = []

    def request(self, method, url, json=None, timeout=None):
        if url.endswith("/versions"):
            self.configs.append(json["config"])
            return FakeResponse({"name": "sites/s/versions/v1"})
        if url.endswith(":populateFiles"):
            self.populated.update(json["files"])
            required = [digest for digest in json["files"].values() if digest not in self.known]
            return FakeResponse(
                {"uploadRequiredHashes": sorted(set(required)), "uploadUrl": "https://up"}
            )
        if "releases" in url:
            self.released = True
        return FakeResponse()

    def post(self, url, data=None, headers=None, timeout=None):
        digest = url.rsplit("/", 1)[1]
        assert content_hash(data) == digest
        self.known.add(digest)
        self.uploads.append(digest)
        return FakeResponse()


def make_publisher(storage, session):
    publisher = FirebasePublisher.__new__(FirebasePublisher)
    publisher._session = session
    publisher._storage = storage
    publisher._site = "s"
    publisher._project = ""
    publisher._hosting = ("https://media.example.com", "https://s3.example.com", "")
    return publisher


class PruningSession(FakeSession):
    """Firebase with eight finished versions on one site; the second newest is live."""

    def __init__(self) -> None:
        super().__init__()
        self.deleted: list[str] = []
        self.retention: dict | None = None
        names = [f"sites/s/versions/v{n}" for n in range(8)]
        self.versions = [
            {"name": name, "status": "FINALIZED", "createTime": f"2026-12-{10 + n:02d}T00:00:00Z"}
            for n, name in enumerate(names)
        ]
        self.live = "sites/s/versions/v1"

    def request(self, method, url, json=None, timeout=None):
        if method == "PATCH" and "channels/live" in url:
            self.retention = json
            return FakeResponse()
        if method == "GET" and url.endswith("channels/live"):
            return FakeResponse({"release": {"version": {"name": self.live}}})
        if method == "GET" and "/versions?" in url:
            return FakeResponse({"versions": self.versions})
        if method == "DELETE":
            self.deleted.append(url.rsplit("/v1beta1/", 1)[1])
            return FakeResponse()
        return super().request(method, url, json, timeout)


def test_old_versions_are_deleted_so_free_storage_never_fills() -> None:
    session = PruningSession()
    publisher = make_publisher(FakeStorage(), session)
    assert publisher.prune() == 2
    # The five newest stay, and so does the live one even though it is old.
    assert sorted(session.deleted) == ["sites/s/versions/v0", "sites/s/versions/v2"]
    assert session.retention == {"retainedReleaseCount": 5}


def test_gzip_is_deterministic() -> None:
    assert gzip_bytes(b"same") == gzip_bytes(b"same")


def test_publishes_new_pages_and_keeps_existing_ones() -> None:
    storage, session = FakeStorage(), FakeSession()
    publisher = make_publisher(storage, session)

    publisher.publish(Release(files={"/index.html": b"home", "/d/a/index.html": b"a"}))
    assert len(session.uploads) == 2 and session.released

    session.populated.clear()
    uploaded = publisher.publish(Release(files={"/index.html": b"home", "/d/b/index.html": b"b"}))
    assert uploaded == 1
    assert set(session.populated) == {"/index.html", "/d/a/index.html", "/d/b/index.html"}


def test_removes_a_sample_and_forgets_its_files() -> None:
    storage, session = FakeStorage(), FakeSession()
    publisher = make_publisher(storage, session)
    publisher.publish(Release(files={"/d/a/index.html": b"a", "/d/b/index.html": b"b"}))

    session.populated.clear()
    publisher.publish(Release(removed_slugs={"a"}))
    assert set(session.populated) == {"/d/b/index.html"}
    assert not any(key.endswith(f"{content_hash(gzip_bytes(b'a'))}.gz") for key in storage.objects)


def test_reuploads_from_storage_when_firebase_forgot_a_file() -> None:
    storage, session = FakeStorage(), FakeSession()
    publisher = make_publisher(storage, session)
    publisher.publish(Release(files={"/d/a/index.html": b"a"}))

    session.known.clear()
    assert publisher.publish(Release()) == 1


def test_security_headers_only_allow_our_media_hosts() -> None:
    config = hosting_config(
        "https://ref.supabase.co/functions/v1/ops/media",
        "https://s3.eu-central-003.backblazeb2.com",
    )
    policy = config["headers"][0]["headers"]["Content-Security-Policy"]
    assert (
        "img-src 'self' https://ref.supabase.co https://s3.eu-central-003.backblazeb2.com" in policy
    )
    assert "frame-ancestors 'none'" in policy


def test_only_previews_may_be_framed_and_only_by_the_dashboard() -> None:
    config = hosting_config(
        "https://ref.supabase.co/functions/v1/ops/media",
        "https://s3.example.com",
        "https://studio.web.app",
    )
    by_glob = {rule["glob"]: rule["headers"] for rule in config["headers"]}
    assert "frame-ancestors 'none'" in by_glob["**"]["Content-Security-Policy"]
    for glob in ("/designs/**", "/d/*/l/**"):
        assert "frame-ancestors https://studio.web.app" in by_glob[glob]["Content-Security-Policy"]


def test_headers_use_the_api_map_shape() -> None:
    config = hosting_config(
        "https://abcd.supabase.co/functions/v1/ops/media", "https://s3.example.com"
    )
    for rule in config["headers"]:
        assert set(rule) == {"glob", "headers"}
        assert all(isinstance(value, str) for value in rule["headers"].values())


def test_busy_days_forward_samples_to_the_github_copy() -> None:
    normal = hosting_config(
        "https://ref.supabase.co/functions/v1/ops/media", "https://s3.example.com"
    )
    assert "redirects" not in normal
    busy = hosting_config(
        "https://ref.supabase.co/functions/v1/ops/media",
        "https://s3.example.com",
        redirect_to="https://owner.github.io/eumasom-samples/",
    )
    (rule,) = busy["redirects"]
    assert rule["location"] == "https://owner.github.io/eumasom-samples/:area/:rest"
    assert rule["statusCode"] == 302
    assert "(?P<area>d|designs)" in rule["regex"]


def test_pages_address_follows_the_repository_name() -> None:
    from eumasom_renderer.traffic import pages_address

    assert pages_address("Owner/eumasom-samples") == "https://owner.github.io/eumasom-samples"
    assert pages_address("owner/owner.github.io") == "https://owner.github.io"


def test_a_switch_to_github_survives_every_later_publish() -> None:
    storage, session = FakeStorage(), FakeSession()
    publisher = make_publisher(storage, session)
    publisher.publish(Release(files={"/d/a/index.html": b"a"}))
    assert "redirects" not in session.configs[-1]

    storage.put_json(
        "site/traffic.json",
        {"mode": "github", "day": "2026-12-13", "target": "https://o.github.io/samples"},
    )
    uploaded = publisher.publish(Release(files={}))
    assert uploaded == 0
    assert session.configs[-1]["redirects"][0]["location"].startswith(
        "https://o.github.io/samples/"
    )
