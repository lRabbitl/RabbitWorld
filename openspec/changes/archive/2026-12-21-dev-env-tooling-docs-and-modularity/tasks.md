# Tasks

## 1. Root Attribution Clarity (`NOTICE` & `README.md`)

- [x] 1.1 Update `NOTICE` and create `README.md` (with copyright footer) clearly explaining RabbitWorld, the `MIT` license, and the `⛲🐇` (`Fontão Coelho`) attribution meaning

## 2. Modularize `tools/governance/` with Full Docstrings

- [x] 2.1 Split `tools/governance/check_governance.py` into `copyright_scan.py`, `dependency_audit.py`, and `check_governance.py` with module and function docstrings
- [x] 2.2 Update `tools/governance/check_governance_test.py`, `tools/governance/run_governance_test.sh`, and `tools/governance/BUILD.bazel` so all submodules are included and `//tools/governance:check_governance_test` passes

## 3. Document Shell Scripts & Extend `check_docs.py`

- [x] 3.1 Add `# Purpose:` and `# Usage:` header documentation to all `tools/**/*.sh` scripts
- [x] 3.2 Extend `tools/dev/check_docs.py` to verify Python docstrings (`tools/**/*.py` via `ast`) and Shell headers (`tools/**/*.sh`) alongside `engine/**/*.hpp`
- [x] 3.3 Add `tools/dev/check_docs_test.py`, `tools/dev/run_docs_test.sh`, and `tools/dev/BUILD.bazel` (`//tools/dev:check_docs_test`)

## 4. Verification

- [x] 4.1 Run `docker compose run --rm dev bazel test //...`, `python3 tools/governance/check_governance.py --root .`, and `python3 tools/dev/check_docs.py --root .` and confirm all checks pass

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
