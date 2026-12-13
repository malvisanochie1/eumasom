import functools
import http.server
import subprocess
import threading
from pathlib import Path

from eumasom_renderer.publish.github_pages import GitHubPagesMirror, rebase


def test_root_paths_get_the_pages_prefix_and_full_addresses_do_not() -> None:
    page = (
        b'<img src="/d/a/photo-1.webp" srcset="/d/a/photo-1-sm.webp 1100w, /d/a/photo-1.webp 1200w"'
        b' data-photos="hero.webp /d/a/photo-2.webp"><link href="/assets/demo.css">'
        b'<link rel="canonical" href="https://samples.web.app/d/a/">'
    )
    out = rebase("d/a/index.html", page, "/samples").decode()
    assert out.count("/samples/d/a/") == 4
    assert 'href="/samples/assets/demo.css"' in out
    assert 'href="https://samples.web.app/d/a/"' in out
    assert rebase("d/a/photo-1.webp", b"/d/a/", "/samples") == b"/d/a/"
    assert rebase("index.html", b'"/d/a/"', "") == b'"/d/a/"'


def _git(*args: str) -> str:
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def test_sync_follows_the_firebase_manifest(tmp_path: Path) -> None:
    remote = tmp_path / "remote.git"
    _git("init", "--quiet", "--bare", "-b", "main", str(remote))
    _git("--git-dir", str(remote), "config", "uploadpack.allowFilter", "true")
    seed = tmp_path / "seed"
    _git("init", "--quiet", "-b", "main", str(seed))
    (seed / "README.md").write_text("About this repository")
    _git("-C", str(seed), "add", "README.md")
    _git("-C", str(seed), "-c", "user.name=o", "-c", "user.email=o@x", "commit", "-qm", "Start")
    _git("-C", str(seed), "push", "--quiet", remote.as_uri(), "main")

    live = tmp_path / "live"
    (live / "d" / "a").mkdir(parents=True)
    (live / "d" / "a" / "photo-1.webp").write_bytes(b"photo")
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(live))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    live_url = f"http://127.0.0.1:{server.server_address[1]}"

    mirror = GitHubPagesMirror(
        "owner/samples", "token", live_url, ("owner", "owner@example.com"), remote.as_uri()
    )
    for run, (files, published) in enumerate(
        [
            (
                {"/d/a/index.html": b'<img src="/d/a/photo-1.webp">'},
                {"/d/a/index.html", "/d/a/photo-1.webp"},
            ),
            ({"/d/b/index.html": b"b"}, {"/d/b/index.html", "/d/a/photo-1.webp"}),
            # A changed page: the push must not need the old copy, which was never downloaded.
            ({"/d/b/index.html": b"b, changed"}, {"/d/b/index.html", "/d/a/photo-1.webp"}),
        ]
    ):
        work = tmp_path / f"run{run}"
        work.mkdir()
        mirror.sync(files, published, work)
    server.shutdown()

    tracked = set(_git("--git-dir", str(remote), "ls-tree", "-r", "--name-only", "main").split())
    assert tracked == {".nojekyll", "README.md", "d/a/photo-1.webp", "d/b/index.html"}
    assert _git("--git-dir", str(remote), "show", "main:d/a/photo-1.webp") == "photo"
    assert _git("--git-dir", str(remote), "show", "main:d/b/index.html") == "b, changed"
    assert _git("--git-dir", str(remote), "log", "--format=%an", "main").split() == [
        "owner",
        "owner",
        "owner",
        "o",
    ]
