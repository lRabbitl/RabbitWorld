# Tasks

## 1. Declarative Container & Compose Setup

- [x] 1.1 Create `docker/apt-packages.txt` (with SPDX header) listing required `ubuntu:24.04` packages (`build-essential`, `ca-certificates`, `clang-format`, `clang-tidy`, `curl`, `git`, `python3`)
- [x] 1.2 Update `Dockerfile` to install packages from `docker/apt-packages.txt` and configure non-root user `rabbit` (`ARG USER_UID=1000`, `ARG USER_GID=1000`) owning `/workspace` and `/home/rabbit/.cache/bazel`
- [x] 1.3 Create `compose.yaml` declaring the `dev` service with host `UID`/`GID` mapping, `./:/workspace` bind-mount, and persistent `bazel-cache` volume

## 2. Strict C++20 Flags, Style, & Naming Alignment

- [x] 2.1 Update `.bazelrc` to enforce `--per_file_copt=^engine/.*@-Wall,-Wextra,-Wpedantic,-Werror`
- [x] 2.2 Create `.clang-format` and `.clang-tidy` (enforcing `m_camelCase`, `f_camelCase`, `camelCase`, `kPascalCase`, `PascalCase`)
- [x] 2.3 Align `engine/core/gravity.hpp`, `engine/core/gravity.cpp`, and `engine/core/gravity_test.cpp` to `rbwd::core`, `earthGravityMagnitude`, and `f_radiusM`, and verify `bazel test //...` passes

## 3. Git Hooks, Doc Checks, & Static Analysis Scripts

- [x] 3.1 Create `tools/dev/check_docs.py` (verifying `///` doc comments on `.hpp` declarations in `engine/`) and `tools/dev/lint.sh` (running `clang-tidy`)
- [x] 3.2 Create `tools/dev/pre-commit.sh` (`check_governance.py`, `check_docs.py`, `clang-format`), `tools/dev/commit-msg.sh` (Conventional Commits), `tools/dev/pre-push.sh` (`bazel test //...`, `lint.sh`), and `tools/dev/install_hooks.sh` with host/Docker auto-detection

## 4. Verification

- [x] 4.1 Build `docker build -t rabbitworld-dev .` and verify `docker run --rm rabbitworld-dev id -u` returns `1000` (non-root)
- [x] 4.2 Run `docker run --rm rabbitworld-dev bazel test //...`, `python3 tools/governance/check_governance.py --root .`, and `python3 tools/dev/check_docs.py --root .` and confirm all checks pass

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
