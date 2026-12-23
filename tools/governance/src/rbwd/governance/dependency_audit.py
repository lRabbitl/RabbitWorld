# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
"""Audit MODULE.bazel dependencies against THIRD_PARTY_NOTICES.md and license rules."""

from __future__ import annotations

from pathlib import Path
import re

PERMISSIVE_RANK: dict[str, int] = {
    "CC0-1.0": 1,
    "Unlicense": 1,
    "MIT": 2,
    "BSD-2-Clause": 3,
    "BSD-3-Clause": 3,
    "ISC": 4,
    "Zlib": 5,
    "BSL-1.0": 6,
    "Apache-2.0": 7,
}

BLOCKED_LICENSES = {"GPL", "GPL-2.0", "GPL-3.0", "AGPL", "AGPL-3.0", "PROPRIETARY", "COMMERCIAL"}

BAZEL_DEP_RE = re.compile(r'bazel_dep\(\s*name\s*=\s*"([^"]+)"')
NOTICE_ROW_RE = re.compile(
    r"^\|\s*`([^`]+)`\s*\|\s*`[^`]+`\s*\|\s*`([^`]+)`\s*\|\s*[^|]+\|\s*([^|]+)\|\s*([^|]+)\|"
)


def parse_module_deps(module_path: Path) -> list[str]:
    """Return all `bazel_dep` names declared in `MODULE.bazel`."""
    if not module_path.exists():
        return []
    return BAZEL_DEP_RE.findall(module_path.read_text(encoding="utf-8"))


def parse_third_party_notices(notices_path: Path) -> dict[str, tuple[str, str, str]]:
    """Parse `THIRD_PARTY_NOTICES.md` into `dep_name -> (license, lock_in, notice)`."""
    if not notices_path.exists():
        return {}
    entries: dict[str, tuple[str, str, str]] = {}
    for line in notices_path.read_text(encoding="utf-8").splitlines():
        match = NOTICE_ROW_RE.match(line.strip())
        if match:
            dep_name, lic, lock_in, notice_req = match.groups()
            entries[dep_name.strip()] = (
                lic.strip(),
                lock_in.strip(),
                notice_req.strip(),
            )
    return entries


def check_dependencies(root: Path) -> tuple[list[str], list[str]]:
    """Return `(errors, alerts)` from auditing `MODULE.bazel` against `THIRD_PARTY_NOTICES.md`."""
    errors: list[str] = []
    alerts: list[str] = []

    deps = parse_module_deps(root / "MODULE.bazel")
    notices = parse_third_party_notices(root / "THIRD_PARTY_NOTICES.md")

    for dep in deps:
        if dep not in notices:
            errors.append(
                f"MODULE.bazel declares '{dep}' which is missing from THIRD_PARTY_NOTICES.md"
            )
            continue

        lic, lock_in, notice_req = notices[dep]
        if lic.upper() in BLOCKED_LICENSES or lic not in PERMISSIVE_RANK:
            errors.append(
                f"Dependency '{dep}' uses non-permissive or unapproved license '{lic}'"
            )
            continue

        if not lock_in.lower().startswith("none"):
            alerts.append(
                f"[GOVERNANCE ALERT] Dependency '{dep}' has vendor lock-in risk: {lock_in}"
            )
        if notice_req:
            alerts.append(
                f"[GOVERNANCE ALERT] Dependency '{dep}' ({lic}, rank {PERMISSIVE_RANK[lic]}) "
                f"requires notice: {notice_req}"
            )

    return errors, alerts
