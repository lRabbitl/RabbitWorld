# Proposal

## Why

The `NOTICE` file and repository root lack a clear explanation of the `⛲🐇` (`Fontão Coelho`) attribution convention (`README.md`), `tools/dev/*.sh` and `tools/governance/*.py` lack complete docstrings/usage headers, `tools/dev/check_docs.py` only verifies C++ headers (leaving Python and Shell scripts unchecked), and `tools/governance/check_governance.py` mixes copyright scanning, dependency auditing, and CLI reporting in one file.

## What Changes

- Update `NOTICE` and create `README.md` clearly explaining RabbitWorld, its `MIT` license, and the `⛲🐇` (*Fontão* = ⛲, *Coelho* = 🐇 — Fontão Coelho) attribution convention.
- Modularize `tools/governance/` into single-responsibility Python modules (`copyright_scan.py`, `dependency_audit.py`, `check_governance.py`) with complete module/function docstrings and updated Bazel targets (`tools/governance/BUILD.bazel`).
- Add structured usage/purpose header comments to all `tools/**/*.sh` scripts (`pre-commit.sh`, `commit-msg.sh`, `pre-push.sh`, `lint.sh`, `install_hooks.sh`, `run_governance_test.sh`).
- Extend `tools/dev/check_docs.py` (with unit tests in `tools/dev/check_docs_test.py` and `tools/dev/BUILD.bazel`) to enforce:
  - `///` doc comments on public declarations in `engine/**/*.hpp`,
  - module and public function/class docstrings in `tools/**/*.py` (via Python `ast`),
  - `# Purpose:` / `# Usage:` header documentation in `tools/**/*.sh`.

**Out of Scope:**
- Changing C++20 physics code in `engine/`.
- Adding external Python linters (`ruff`/`mypy`/`pylint`) to the Docker image.

**Third-Party Dependencies & Vendor Lock-in Assessment:**
- *Newly introduced:* None (uses Python 3 built-in `ast` and `unittest` modules).
- *Vendor lock-in risk:* None.

## Capabilities

### New Capabilities

### Modified Capabilities
- `dev-env/container-and-hooks`: Extend documentation checks to enforce docstrings on Python tooling (`tools/**/*.py`) and header documentation on Shell scripts (`tools/**/*.sh`) alongside C++ headers.

## Impact

- Root docs: `README.md`, `NOTICE`.
- Governance tooling: `tools/governance/copyright_scan.py`, `tools/governance/dependency_audit.py`, `tools/governance/check_governance.py`, `tools/governance/check_governance_test.py`, `tools/governance/BUILD.bazel`.
- Dev tooling: `tools/dev/check_docs.py`, `tools/dev/check_docs_test.py`, `tools/dev/run_docs_test.sh`, `tools/dev/BUILD.bazel`, and `tools/dev/*.sh`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
