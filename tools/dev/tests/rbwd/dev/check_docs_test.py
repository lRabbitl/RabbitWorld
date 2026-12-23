# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
# Spec: openspec/specs/dev-env/container-and-hooks/spec.md
"""Unit tests for RabbitWorld C++, Python, Shell, and JS documentation checker."""

from __future__ import annotations

from pathlib import Path
import tempfile
import unittest

from rbwd.dev.check_docs import run_check


class CheckDocsTest(unittest.TestCase):
    def test_valid_cpp_python_shell_and_js_pass(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "engine").mkdir()
            (root / "engine" / "ok.hpp").write_text(
                "/// Computes x.\n"
                "/// @param f_x Input value in SI metres.\n"
                "/// @return Scaled result.\n"
                "double computeX(double f_x);\n",
                encoding="utf-8",
            )
            (root / "tools").mkdir()
            (root / "tools" / "helper.py").write_text(
                '"""Helper module."""\n\ndef run() -> None:\n    """Run helper."""\n    pass\n',
                encoding="utf-8",
            )
            (root / "tools" / "run.sh").write_text(
                "#!/usr/bin/env bash\n# Purpose: Run stuff.\n# Usage: run.sh\necho ok\n",
                encoding="utf-8",
            )
            (root / "web" / "src").mkdir(parents=True)
            (root / "web" / "src" / "ok.js").write_text(
                "/**\n * Doubles input.\n * @param {number} f_x\n * @returns {number}\n */\n"
                "export function doubleX(f_x) { return f_x * 2; }\n",
                encoding="utf-8",
            )
            self.assertEqual(run_check(root), [])

    def test_missing_cpp_param_or_return_fails(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "engine").mkdir()
            (root / "engine" / "bad.hpp").write_text(
                "/// Computes x.\ndouble computeX(double f_x);\n",
                encoding="utf-8",
            )
            errors = run_check(root)
            self.assertTrue(any("@param" in e for e in errors))
            self.assertTrue(any("@return" in e for e in errors))

    def test_missing_python_docstring_fails(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "tools").mkdir()
            (root / "tools" / "bad.py").write_text("def undocumented() -> None:\n    pass\n", encoding="utf-8")
            errors = run_check(root)
            self.assertTrue(any("missing module docstring" in e for e in errors))
            self.assertTrue(any("undocumented" in e for e in errors))

    def test_missing_shell_headers_fail(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "tools").mkdir()
            (root / "tools" / "bad.sh").write_text("#!/usr/bin/env bash\necho hi\n", encoding="utf-8")
            errors = run_check(root)
            self.assertTrue(any("# Purpose:" in e for e in errors))
            self.assertTrue(any("# Usage:" in e for e in errors))

    def test_js_var_or_missing_jsdoc_fails(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "web" / "src").mkdir(parents=True)
            (root / "web" / "src" / "bad.js").write_text(
                "var legacy = 1;\nexport function f(x) { return x; }\n",
                encoding="utf-8",
            )
            errors = run_check(root)
            self.assertTrue(any("var" in e for e in errors))
            self.assertTrue(any("missing JSDoc" in e for e in errors))


if __name__ == "__main__":
    unittest.main()
