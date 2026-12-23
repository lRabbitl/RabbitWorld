# Spec Delta

## ADDED Requirements

### Requirement: Tooling Documentation and Modular Structure Enforcement
`tools/dev/check_docs.py` SHALL verify module and public function/class docstrings across `tools/**/*.py` (using `ast`) and `# Purpose:` / `# Usage:` header comments across `tools/**/*.sh`, in addition to `///` doc comments on `engine/**/*.hpp`.

#### Scenario: Running documentation checks across C++, Python, and Shell tooling
- **WHEN** `python3 tools/dev/check_docs.py --root .` runs
- **THEN** any undocumented public C++ declaration, undocumented Python module/function/class in `tools/`, or undocumented `.sh` script fails the check with its exact file path and line number

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
