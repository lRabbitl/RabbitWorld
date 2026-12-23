# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
"""Verify documentation and hygiene across C++ headers, Python tooling, Shell scripts, and JS."""

from __future__ import annotations

import argparse
import ast
from pathlib import Path
import re
import sys

TYPE_DECL_RE = re.compile(r"^\s*(?:template\s*<.*>\s*)?(?:class|struct|enum(?:\s+class)?)\s+[A-Z]\w*")
FUNC_DECL_RE = re.compile(
    r"^\s*(?:(?:inline|constexpr|consteval|static|virtual|explicit|nodiscard|\[\[nodiscard\]\])\s+)*"
    r"[A-Za-z_][\w:<>\s*&]+\s+[a-z_]\w*\s*\([^;]*\)\s*(?:const|noexcept|override|final|\s)*(?:=\s*0)?\s*;"
)
JS_EXPORT_FUNC_RE = re.compile(r"^\s*export\s+(?:async\s+)?function\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)")
JS_VAR_RE = re.compile(r"(?:^|[;\s{])var\s+[a-zA-Z_$]")


def _collect_cpp_docblock(lines: list[str], decl_idx: int) -> list[str]:
    """Collect contiguous `///` doc lines above `decl_idx`, skipping `template`/`requires`."""
    idx = decl_idx - 1
    while idx >= 0 and lines[idx].strip().startswith(("template", "requires")):
        idx -= 1
    doc_lines: list[str] = []
    while idx >= 0 and lines[idx].strip().startswith("///"):
        doc_lines.append(lines[idx].strip())
        idx -= 1
    return list(reversed(doc_lines))


def check_header(path: Path, rel: Path) -> list[str]:
    """Return error strings for public C++ declarations missing `///`, `@param`, or `@return`.

    @param path Absolute path to the `.hpp` file.
    @param rel Repository-relative path for error reporting.
    @return List of documentation error strings.
    """
    lines = path.read_text(encoding="utf-8").splitlines()
    errors: list[str] = []
    in_private = False

    for idx, line in enumerate(lines):
        stripped = line.strip()
        if stripped in {"private:", "protected:"}:
            in_private = True
            continue
        if stripped == "public:":
            in_private = False
            continue
        if (
            in_private
            or not stripped
            or stripped.startswith(("//", "#", "/*", "*", "namespace ", "}", "return ", "using ", "if ", "else"))
        ):
            continue

        is_type = bool(TYPE_DECL_RE.match(line))
        is_func = bool(FUNC_DECL_RE.match(line))
        if not (is_type or is_func):
            continue

        doc_lines = _collect_cpp_docblock(lines, idx)
        if not doc_lines:
            errors.append(f"{rel}:{idx + 1}: missing '///' doc comment above '{stripped}'")
            continue

        if is_func:
            doc_text = "\n".join(doc_lines)
            params_match = re.search(r"\(([^)]*)\)", stripped)
            has_params = bool(params_match and params_match.group(1).strip())
            if has_params and "@param" not in doc_text:
                errors.append(f"{rel}:{idx + 1}: missing '@param' reasoning in doc comment for '{stripped}'")
            if not stripped.startswith("void ") and " void " not in stripped.split("(")[0] and "@return" not in doc_text:
                errors.append(f"{rel}:{idx + 1}: missing '@return' reasoning in doc comment for '{stripped}'")

    return errors


def check_python_file(path: Path, rel: Path) -> list[str]:
    """Verify module and public function/class docstrings in Python tooling via AST.

    @param path Absolute path to the `.py` file.
    @param rel Repository-relative path for error reporting.
    @return List of documentation error strings.
    """
    source = path.read_text(encoding="utf-8")
    tree = ast.parse(source, filename=str(rel))
    errors: list[str] = []

    if not ast.get_docstring(tree):
        errors.append(f"{rel}:1: missing module docstring")

    if path.name.endswith("_test.py"):
        return errors

    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            if node.name.startswith("_"):
                continue
            if not ast.get_docstring(node):
                errors.append(f"{rel}:{node.lineno}: missing docstring on '{node.name}'")

    return errors


def check_shell_file(path: Path, rel: Path) -> list[str]:
    """Verify `# Purpose:` and `# Usage:` header comments in Shell scripts.

    @param path Absolute path to the `.sh` file.
    @param rel Repository-relative path for error reporting.
    @return List of documentation error strings.
    """
    head = "\n".join(path.read_text(encoding="utf-8").splitlines()[:10])
    errors: list[str] = []
    if "# Purpose:" not in head:
        errors.append(f"{rel}: missing '# Purpose:' header comment")
    if "# Usage:" not in head:
        errors.append(f"{rel}: missing '# Usage:' header comment")
    return errors


def check_js_file(path: Path, rel: Path) -> list[str]:
    """Verify JS hygiene (no `var`) and JSDoc `@param`/`@returns` on exported functions.

    @param path Absolute path to the `.js` file.
    @param rel Repository-relative path for error reporting.
    @return List of documentation and hygiene error strings.
    """
    lines = path.read_text(encoding="utf-8").splitlines()
    errors: list[str] = []

    for idx, line in enumerate(lines):
        stripped = line.strip()
        if stripped.startswith(("//", "/*", "*")):
            continue
        if JS_VAR_RE.search(line):
            errors.append(f"{rel}:{idx + 1}: disallowed 'var' declaration (use const/let)")

        match = JS_EXPORT_FUNC_RE.match(line)
        if not match:
            continue
        fn_name, params = match.groups()
        # Look upward for closing `*/` of JSDoc block.
        j = idx - 1
        while j >= 0 and not lines[j].strip():
            j -= 1
        if j < 0 or not lines[j].strip().endswith("*/"):
            errors.append(f"{rel}:{idx + 1}: missing JSDoc block above exported function '{fn_name}'")
            continue
        doc_lines: list[str] = []
        while j >= 0:
            doc_lines.append(lines[j])
            if "/**" in lines[j]:
                break
            j -= 1
        doc_text = "\n".join(reversed(doc_lines))
        if params.strip() and "@param" not in doc_text:
            errors.append(f"{rel}:{idx + 1}: missing '@param' in JSDoc for '{fn_name}'")
        if "@return" not in doc_text:
            errors.append(f"{rel}:{idx + 1}: missing '@returns' in JSDoc for '{fn_name}'")

    return errors


def run_check(root: Path) -> list[str]:
    """Run C++, Python, Shell, and JS documentation checks under `root`.

    @param root Repository root directory path.
    @return Aggregated list of documentation and hygiene error strings.
    """
    errors: list[str] = []

    engine_dir = root / "engine"
    if engine_dir.exists():
        for hpp in sorted(engine_dir.rglob("*.hpp")):
            errors.extend(check_header(hpp, hpp.relative_to(root)))

    tools_dir = root / "tools"
    if tools_dir.exists():
        for py in sorted(tools_dir.rglob("*.py")):
            errors.extend(check_python_file(py, py.relative_to(root)))
        for sh in sorted(tools_dir.rglob("*.sh")):
            errors.extend(check_shell_file(sh, sh.relative_to(root)))

    web_src_dir = root / "web" / "src"
    if web_src_dir.exists():
        for js in sorted(web_src_dir.rglob("*.js")):
            errors.extend(check_js_file(js, js.relative_to(root)))

    return errors


def main(argv: list[str] | None = None) -> int:
    """Parse CLI arguments, run documentation checks, and return exit code.

    @param argv Optional argument vector (defaults to `sys.argv`).
    @return `0` if all checks pass, `1` otherwise.
    """
    parser = argparse.ArgumentParser(description="Verify C++, Python, Shell, and JS documentation")
    parser.add_argument("--root", type=Path, default=Path("."))
    args = parser.parse_args(argv)

    errors = run_check(args.root.resolve())
    if errors:
        for err in errors:
            print(f"[DOC ERROR] {err}", file=sys.stderr)
        return 1

    print("Documentation check passed (C++, Python, Shell, JS).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
