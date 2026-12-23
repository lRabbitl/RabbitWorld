# Tasks

## 1. Reorganize C++ Modules (`engine/core` & `engine/math`)

- [x] 1.1 Move `engine/core/` to `include/rbwd/core/gravity.hpp`, `include/rbwd/core/gravity.inl` (`constexpr` `earthGravityMagnitude`, zero-alloc `earthGravityAcceleration`), and `tests/rbwd/core/gravity_test.cpp` (with `static_assert` compile-time checks), updating `engine/core/BUILD.bazel` (`includes = ["include"]`)
- [x] 1.2 Move `engine/math/` to `include/rbwd/math/vec3.hpp`, `include/rbwd/math/vec3.inl`, and `tests/rbwd/math/vec3_test.cpp` (with `static_assert` compile-time checks), updating `engine/math/BUILD.bazel` (`includes = ["include"]`)

## 2. Reorganize Python & Shell Tooling (`tools/governance` & `tools/dev`)

- [x] 2.1 Move `tools/governance/` into `src/rbwd/governance/` (`copyright_scan.py` adding `.inl` support, `dependency_audit.py`, `check_governance.py`) and `tests/rbwd/governance/` (`check_governance_test.py`, `run_governance_test.sh`), updating `tools/governance/BUILD.bazel`
- [x] 2.2 Move `tools/dev/` into `src/rbwd/dev/` (`check_docs.py`, `pre-commit.sh` adding `.inl` to `clang-format`, `commit-msg.sh`, `pre-push.sh`, `lint.sh`, `install_hooks.sh`) and `tests/rbwd/dev/` (`check_docs_test.py`, `run_docs_test.sh`), updating `tools/dev/BUILD.bazel`, `.clang-tidy`, `README.md`, `AGENTS.md`, and `docs/architecture/SYSTEM_ARCHITECTURE.md`

## 3. Verification

- [x] 3.1 Re-install Git hooks (`bash tools/dev/src/rbwd/dev/install_hooks.sh`), run `docker compose run --rm dev bazel test //...`, `python3 tools/governance/src/rbwd/governance/check_governance.py --root .`, and `python3 tools/dev/src/rbwd/dev/check_docs.py --root .`, and confirm all checks pass

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
