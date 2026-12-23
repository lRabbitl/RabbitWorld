# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
# Spec: openspec/specs/governance/licensing-and-dependencies/spec.md
"""Unit tests for RabbitWorld governance checks."""

from __future__ import annotations

from pathlib import Path
import tempfile
import unittest

from rbwd.governance.check_governance import (
    COPYRIGHT_MARKER,
    SPDX_MARKER,
    run_governance_check,
)


class GovernanceCheckTest(unittest.TestCase):
    def test_valid_repo_passes_and_emits_third_party_alert(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "MODULE.bazel").write_text(
                f"# {SPDX_MARKER}\n# {COPYRIGHT_MARKER}\n"
                'bazel_dep(name = "googletest", version = "1.15.2")\n',
                encoding="utf-8",
            )
            (root / "THIRD_PARTY_NOTICES.md").write_text(
                "# Third-Party Notices\n\n"
                "| Dependency | Version | License | Permissive Rank | Vendor Lock-in Risk | Notice Requirement |\n"
                "|---|---|---|---|---|---|\n"
                "| `googletest` | `1.15.2` | `BSD-3-Clause` | 3 | None | Preserve BSD-3-Clause notice |\n\n"
                f"*{COPYRIGHT_MARKER}*\n",
                encoding="utf-8",
            )
            (root / "gravity.hpp").write_text(
                f"// {SPDX_MARKER}\n// {COPYRIGHT_MARKER}\n#pragma once\n",
                encoding="utf-8",
            )

            report = run_governance_check(root)
            self.assertEqual(report.errors, [])
            self.assertTrue(
                any("googletest" in alert for alert in report.alerts),
                f"Expected governance alert for googletest, got: {report.alerts}",
            )

    def test_missing_spdx_header_fails(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "bad.cpp").write_text("int main() { return 0; }\n", encoding="utf-8")

            report = run_governance_check(root)
            self.assertTrue(any("bad.cpp" in err for err in report.errors))

    def test_missing_markdown_footer_fails(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "README.md").write_text("# Hello\n\nNo footer here.\n", encoding="utf-8")

            report = run_governance_check(root)
            self.assertTrue(any("README.md" in err for err in report.errors))

    def test_undeclared_or_blocked_dependency_fails(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "MODULE.bazel").write_text(
                f"# {SPDX_MARKER}\n# {COPYRIGHT_MARKER}\n"
                'bazel_dep(name = "secret_sdk", version = "1.0.0")\n',
                encoding="utf-8",
            )
            (root / "THIRD_PARTY_NOTICES.md").write_text(
                f"# Notices\n\n*{COPYRIGHT_MARKER}*\n",
                encoding="utf-8",
            )

            report = run_governance_check(root)
            self.assertTrue(any("secret_sdk" in err for err in report.errors))


if __name__ == "__main__":
    unittest.main()
