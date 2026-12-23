# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
"""Copyright and SPDX header/footer scanner for RabbitWorld files."""

from __future__ import annotations

from pathlib import Path

SPDX_MARKER = "SPDX-License-Identifier: MIT"
COPYRIGHT_MARKER = "Copyright (c) 2026 Fontão Coelho (⛲🐇)"

CODE_EXTENSIONS = {
    ".hpp",
    ".inl",
    ".cpp",
    ".h",
    ".c",
    ".py",
    ".sh",
    ".ts",
    ".js",
    ".bzl",
}
CODE_FILENAMES = {"BUILD.bazel", "MODULE.bazel", "Dockerfile"}
IGNORED_DIRS = {
    ".git",
    "bazel-bin",
    "bazel-out",
    "bazel-testlogs",
    "bazel-rabbitworld",
    "user_artifacts",
}


def is_ignored(rel: Path) -> bool:
    """Return True if `rel` lives in an ignored build, git, archive, or user directory."""
    parts = rel.parts
    if any(part in IGNORED_DIRS or part.startswith("bazel-") for part in parts):
        return True
    if len(parts) >= 3 and parts[:3] == ("openspec", "changes", "archive"):
        return True
    return False


def check_copyright_file(path: Path, rel: Path) -> list[str]:
    """Verify top SPDX/copyright header on code/build files and bottom footer on .md."""
    try:
        lines = path.read_text(encoding="utf-8").splitlines()
    except UnicodeDecodeError:
        return []

    if path.name in CODE_FILENAMES or path.suffix in CODE_EXTENSIONS:
        head = "\n".join(lines[:5])
        missing: list[str] = []
        if SPDX_MARKER not in head:
            missing.append(f"{rel}: missing '{SPDX_MARKER}' in top header")
        if COPYRIGHT_MARKER not in head:
            missing.append(f"{rel}: missing '{COPYRIGHT_MARKER}' in top header")
        return missing

    if path.suffix == ".md":
        tail = "\n".join(lines[-5:])
        if COPYRIGHT_MARKER not in tail:
            return [f"{rel}: missing '{COPYRIGHT_MARKER}' in bottom footer"]

    return []


def scan_copyright(root: Path) -> list[str]:
    """Scan all tracked/active files under `root` for copyright compliance errors."""
    errors: list[str] = []
    for path in sorted(root.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(root)
        if is_ignored(rel):
            continue
        errors.extend(check_copyright_file(path, rel))
    return errors
