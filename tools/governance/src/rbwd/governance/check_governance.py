# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
"""CLI entrypoint orchestrating RabbitWorld copyright and dependency governance checks."""

from __future__ import annotations

import argparse
from dataclasses import dataclass
from pathlib import Path
import sys

if str(Path(__file__).resolve().parents[2]) not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from rbwd.governance.copyright_scan import COPYRIGHT_MARKER, SPDX_MARKER, scan_copyright
from rbwd.governance.dependency_audit import check_dependencies

__all__ = ["COPYRIGHT_MARKER", "SPDX_MARKER", "GovernanceReport", "run_governance_check", "main"]


@dataclass(frozen=True)
class GovernanceReport:
    """Aggregated governance errors and informational third-party/lock-in alerts."""

    errors: list[str]
    alerts: list[str]


def run_governance_check(root: Path) -> GovernanceReport:
    """Run copyright and dependency governance checks against repository `root`."""
    errors = scan_copyright(root)
    dep_errors, dep_alerts = check_dependencies(root)
    errors.extend(dep_errors)
    return GovernanceReport(errors=errors, alerts=dep_alerts)


def main(argv: list[str] | None = None) -> int:
    """Parse CLI arguments, print governance alerts/errors, and return exit code."""
    parser = argparse.ArgumentParser(description="RabbitWorld governance checker")
    parser.add_argument("--root", type=Path, default=Path("."))
    args = parser.parse_args(argv)

    report = run_governance_check(args.root.resolve())
    for alert in report.alerts:
        print(alert)
    if report.errors:
        for err in report.errors:
            print(f"[GOVERNANCE ERROR] {err}", file=sys.stderr)
        return 1

    print("Governance check passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
