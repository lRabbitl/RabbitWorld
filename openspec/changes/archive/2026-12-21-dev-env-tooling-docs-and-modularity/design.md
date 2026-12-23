# Design: Tooling Documentation & Python Modularity

## Context

See `proposal.md` for motivation. Currently `tools/governance/check_governance.py` handles three responsibilities in a single file, `tools/dev/*.sh` lack structured header docs, and `tools/dev/check_docs.py` only inspects `engine/**/*.hpp`.

## Goals / Non-Goals

**Goals:**
- Separate `tools/governance/` into small, single-responsibility modules (`copyright_scan.py`, `dependency_audit.py`, and thin CLI entrypoint `check_governance.py`).
- Enforce docstrings on all `tools/**/*.py` modules and public functions/classes using Python's built-in `ast` module (zero external dependencies).
- Enforce `# Purpose:` and `# Usage:` header documentation on all `tools/**/*.sh` scripts.
- Clarify the `⛲🐇` (`Fontão Coelho`) attribution meaning in `NOTICE` and `README.md`.

**Non-Goals:**
- Enforcing Sphinx/NumPy docstring formatting rules or type-checking (`mypy`).

## Traceability

- `openspec/specs/dev-env/container-and-hooks/spec.md`
  - Implementation: `tools/dev/check_docs.py`, `tools/dev/check_docs_test.py`, `tools/dev/BUILD.bazel`, `tools/governance/copyright_scan.py`, `tools/governance/dependency_audit.py`, `tools/governance/check_governance.py`, `README.md`, `NOTICE`
  - Verification targets: `//tools/dev:check_docs_test`, `//tools/governance:check_governance_test`

## Decisions

1. **AST-Based Python Docstring Check**:
   - *Choice:* Use Python's standard `ast.parse` + `ast.get_docstring` to check module docstrings and public (`not name.startswith("_")`) function/class docstrings in `tools/**/*.py`.
   - *Why:* Exact syntax parsing without false positives from multi-line strings or comments, and zero external dependencies.

2. **Governance Module Split**:
   - *Choice:* Split `check_governance.py` into `copyright_scan.py` (file header/footer rules), `dependency_audit.py` (`MODULE.bazel` vs `THIRD_PARTY_NOTICES.md` + permissive rank/lock-in rules), and `check_governance.py` (orchestration + CLI).
   - *Why:* Keeps each module under ~100 lines with clear unit-test boundaries.

3. **Complexity & Code Health Assessment**:
   - *Algorithmic complexity:* $O(F + N)$ where $F$ is the number of files and $N$ is the total AST nodes in `tools/**/*.py` (sub-10ms for repo tooling).
   - *Potential code smells / risks:* `check_governance_test.py` imports `check_governance`; splitting modules requires updating `tools/governance/BUILD.bazel` `data` dependencies so Bazel's `sh_test` includes all submodules.
   - *Third-party license / lock-in trade-offs:* Zero new dependencies.

## Risks / Trade-offs

- **Bazel `sh_test` missing submodule in `data`** → Explicitly list all `tools/governance/*.py` files in `tools/governance/BUILD.bazel` and verify inside `docker compose run --rm dev bazel test //...`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
