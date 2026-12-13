"""Runs the page builder (the `site` package) and serves pages locally for screenshots."""

import contextlib
import functools
import http.server
import json
import os
import subprocess  # noqa: S404 (runs node with fixed arguments)
import threading
from collections.abc import Iterator
from pathlib import Path


def build_page(
    site_cli: Path,
    sample: dict,
    out_dir: Path,
    page_url: str,
    media_base: str,
    capture: bool = False,
    layouts: bool = False,
) -> None:
    """Writes index.html and theme.css for one business into out_dir, and with layouts its
    page in every layout under l/<layout>/ for the dashboard's preview."""
    out_dir.mkdir(parents=True, exist_ok=True)
    sample_file = out_dir / "sample.json"
    # The site-wide colour choice from the dashboard (dark, light or one custom colour), set
    # once per run; a colour picked for this business still comes first.
    colours = os.environ.get("SITE_COLOURS", "dark")
    sample_file.write_text(json.dumps({**sample, "defaultColours": colours}), encoding="utf-8")
    command = [
        "node",
        str(site_cli),
        "page",
        "--input",
        str(sample_file),
        "--out",
        str(out_dir),
        "--page-url",
        page_url,
        "--media-base",
        media_base,
    ]
    if capture:
        command.append("--capture")
    if layouts:
        command.append("--layouts")
    subprocess.run(command, check=True, capture_output=True)  # noqa: S603
    sample_file.unlink()


def build_static(site_cli: Path, out_dir: Path) -> None:
    """Writes the front page, the 404 page, robots.txt and shared assets."""
    subprocess.run(  # noqa: S603
        ["node", str(site_cli), "static", "--out", str(out_dir)],  # noqa: S607
        check=True,
        capture_output=True,
    )


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: object) -> None:  # noqa: A002
        return


@contextlib.contextmanager
def serve(folder: Path) -> Iterator[str]:
    """Serves a folder on a free local port for the length of the block; yields its address."""
    handler = functools.partial(_QuietHandler, directory=str(folder))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield f"http://127.0.0.1:{server.server_address[1]}"
    finally:
        server.shutdown()
        server.server_close()


def files_under(folder: Path, url_prefix: str) -> dict[str, bytes]:
    """Every file in a folder, keyed by the URL path it will be published at."""
    return {
        f"{url_prefix}/{path.relative_to(folder).as_posix()}": path.read_bytes()
        for path in sorted(folder.rglob("*"))
        if path.is_file()
    }
