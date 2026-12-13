"""Keeps a copy of the published sample site in a GitHub Pages repository.

Firebase stays the main host and the source of truth; the copy follows its manifest. The copy
is a git repository that GitHub Pages serves from its main branch, under a sub-path named after
the repository, so every root path in pages, styles and scripts gets that prefix.

Only changed files travel. The clone holds no file contents (blob-less, no checkout), and new
files go straight into the index, so a run downloads next to nothing however large the site
grows. Files the copy lacks (the first sync, or a run that failed) are fetched from the live
Firebase site, a batch per run, never from storage, to keep storage downloads for rendering.
"""

import base64
import os
import re
import subprocess  # noqa: S404 (runs git with fixed arguments)
from dataclasses import dataclass
from pathlib import Path

import requests

BACKFILL_PER_RUN = 1500
# Files of the repository itself, not of the site: never removed.
KEEP = {".nojekyll", "README.md"}
TIMEOUT = 30
TEXT_FILES = (".html", ".css", ".js", ".txt")
# A root path at the start of an attribute, a srcset or photo list entry, a CSS url() or a
# script string. Full addresses such as https://host/d/... are left alone.
ROOT_PATH = re.compile(r"(?<=[\s\"'(,=`])/(assets|d|designs)/")


def rebase(path: str, data: bytes, base: str) -> bytes:
    """Prefixes the site's root paths with the Pages sub-path in text files."""
    if not base or not path.endswith(TEXT_FILES):
        return data
    return ROOT_PATH.sub(f"{base}/\\1/", data.decode("utf-8")).encode("utf-8")


@dataclass
class SyncResult:
    written: int
    fetched: int
    removed: int


class GitHubPagesMirror:
    def __init__(
        self,
        repo: str,
        token: str,
        live_url: str,
        author: tuple[str, str],
        remote: str | None = None,
    ) -> None:
        owner, name = repo.split("/", 1)
        # `remote` is only for tests, which sync with a local repository.
        self._remote = remote or f"https://github.com/{owner}/{name}.git"
        # A user site (owner.github.io) is served from the root; any other from /<name>.
        self._base = "" if name.lower() == f"{owner.lower()}.github.io" else f"/{name}"
        self._live_url = live_url.rstrip("/")
        credentials = base64.b64encode(f"x-access-token:{token}".encode()).decode()
        # Passed through the environment so the token never shows in a command line or log.
        self._env = {
            **os.environ,
            "GIT_TERMINAL_PROMPT": "0",
            "GIT_NO_LAZY_FETCH": "1",
            "GIT_CONFIG_COUNT": "3",
            "GIT_CONFIG_KEY_0": "http.https://github.com/.extraheader",
            "GIT_CONFIG_VALUE_0": f"AUTHORIZATION: basic {credentials}",
            "GIT_CONFIG_KEY_1": "user.name",
            "GIT_CONFIG_VALUE_1": author[0],
            "GIT_CONFIG_KEY_2": "user.email",
            "GIT_CONFIG_VALUE_2": author[1],
        }

    def _git(self, folder: Path, *args: str, stdin: str | None = None) -> str:
        done = subprocess.run(  # noqa: S603
            ["git", *args],  # noqa: S607
            cwd=folder,
            env=self._env,
            input=stdin,
            capture_output=True,
            text=True,
            check=False,
        )
        if done.returncode != 0:
            # The token travels in a header, never in the address, so git's message is safe to show.
            command = next((arg for arg in args if not arg.startswith("-") and "=" not in arg), "")
            raise RuntimeError(f"git {command} failed: {done.stderr[-300:]}")
        return done.stdout

    def sync(self, files: dict[str, bytes], published: set[str], work: Path) -> SyncResult:
        """Writes this release's files, fills in anything missing and drops what Firebase no
        longer serves. `published` is every path in the Firebase manifest after the release."""
        folder = work / "pages-copy"
        subprocess.run(  # noqa: S603
            [  # noqa: S607
                "git",
                "clone",
                "--quiet",
                "--depth",
                "1",
                "--filter=blob:none",
                "--no-checkout",
                self._remote,
                str(folder),
            ],
            env=self._env,
            capture_output=True,
            check=True,
        )
        has_history = self._head_exists(folder)
        if has_history:
            self._git(folder, "read-tree", "HEAD")
        tracked = set(self._git(folder, "ls-files", "-z").split("\0")) - {""}

        wanted = {path.lstrip("/") for path in published} | KEEP
        fresh = {path.lstrip("/"): data for path, data in files.items()}
        fresh[".nojekyll"] = b""

        missing = sorted(wanted - tracked - set(fresh))[:BACKFILL_PER_RUN]
        fetched = 0
        for path in missing:
            response = requests.get(f"{self._live_url}/{path}", timeout=TIMEOUT)
            if response.status_code == 200:
                fresh[path] = response.content
                fetched += 1

        for path, data in fresh.items():
            target = folder / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(rebase(path, data, self._base))
        self._git(
            folder,
            "add",
            "--pathspec-from-file=-",
            "--pathspec-file-nul",
            stdin="\0".join(sorted(fresh)),
        )

        stale = sorted(tracked - wanted)
        if stale:
            self._git(
                folder,
                "rm",
                "--cached",
                "--quiet",
                "--pathspec-from-file=-",
                "--pathspec-file-nul",
                stdin="\0".join(stale),
            )

        # Plumbing only: `git commit` would read old files to summarise the change, and those
        # were never downloaded.
        tree = self._git(folder, "write-tree", "--missing-ok").strip()
        parent = self._git(folder, "rev-parse", "HEAD").strip() if has_history else ""
        current = self._git(folder, "rev-parse", "HEAD^{tree}").strip() if has_history else ""
        if tree != current:
            parents = ["-p", parent] if parent else []
            commit = self._git(folder, "commit-tree", tree, *parents, "-m", "Update samples")
            # No delta search: it would read the old copy of every changed file, which this clone
            # never downloaded. Photos don't shrink as deltas anyway, and pages are small.
            self._git(
                folder,
                "-c",
                "pack.window=0",
                "push",
                "--no-thin",
                "--quiet",
                "origin",
                f"{commit.strip()}:refs/heads/main",
            )
        return SyncResult(written=len(fresh) - fetched, fetched=fetched, removed=len(stale))

    @staticmethod
    def _head_exists(folder: Path) -> bool:
        return (
            subprocess.run(  # noqa: S603
                ["git", "rev-parse", "--verify", "--quiet", "HEAD"],  # noqa: S607
                cwd=folder,
                capture_output=True,
                check=False,
            ).returncode
            == 0
        )
