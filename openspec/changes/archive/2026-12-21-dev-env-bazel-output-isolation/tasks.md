# Tasks

## 1. Bazel Out-of-Tree Output Configuration

- [x] 1.1 Add `build --experimental_convenience_symlinks=ignore` to `.bazelrc` and confirm `.gitignore` includes `bazel-*`
- [x] 1.2 Remove any existing `bazel-*` symlinks in the repository root

## 2. Verification

- [x] 2.1 Run `docker compose run --rm dev bazel test //...`, verify zero `bazel-*` entries exist in the repository root, and confirm `python3 tools/governance/check_governance.py --root .` passes

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
