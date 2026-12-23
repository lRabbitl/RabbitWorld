# Design: Non-Root Dev Container, Declarative Config, and Hooks

## Context

See `proposal.md` for motivation. Previously, `Dockerfile` ran as `root` (`UID 0`) and hardcoded `apt-get install` packages inline, with no `.clang-format`, `.clang-tidy`, `compose.yaml`, or Git hooks.

## Goals / Non-Goals

**Goals:**
- Ensure zero `root`-owned files on host bind-mounts via non-root `rabbit` user (`UID/GID 1000` default) and `compose.yaml`.
- Keep APT packages declarative in `docker/apt-packages.txt` and volumes declarative in `compose.yaml`.
- Enforce strict warnings (`-Wall -Wextra -Wpedantic -Werror`) only on first-party `engine/` code via Bazel `--per_file_copt`.
- Enforce RabbitWorld C++20 naming (`rbwd::`, `m_camelCase`, `f_camelCase`, `camelCase`, `kPascalCase`, `PascalCase`) in `.clang-tidy` and `///` doc comments in `tools/dev/check_docs.py`.
- Provide fast `pre-commit` (`check_governance.py`, `check_docs.py`, `clang-format`), `commit-msg` (Conventional Commits), and `pre-push` (`bazel test //...`, `tools/dev/lint.sh`) with host/Docker auto-detection.

**Non-Goals:**
- Adding third-party APT PPAs at container startup (harmful to reproducibility).
- Full `compile_commands.json` generator integration (can be added later when `engine/` grows).

## Traceability

- `openspec/specs/dev-env/container-and-hooks/spec.md`
  - Implementation: `Dockerfile`, `docker/apt-packages.txt`, `compose.yaml`, `.bazelrc`, `.clang-format`, `.clang-tidy`, `tools/dev/pre-commit.sh`, `tools/dev/install_hooks.sh`, `tools/dev/lint.sh`
  - Verification: `docker build -t rabbitworld-dev .`, `docker run --rm rabbitworld-dev id -u`, `docker run --rm rabbitworld-dev bazel test //...`, `tools/dev/pre-commit.sh`

## Decisions

1. **Ubuntu 24.04 UID 1000 Handling**:
   - *Choice:* `ubuntu:24.04` ships with a default `ubuntu` user at UID/GID `1000`. In `Dockerfile`, rename/replace UID `1000` cleanly (or remove `ubuntu` and create `rabbit` with `ARG USER_UID=1000`, `ARG USER_GID=1000`) and `chown` `/workspace` and `/home/rabbit/.cache`.
   - *Why:* Avoids UID `1000` collision during `useradd` and matches standard Linux desktop UIDs.

2. **Scoped Strict Warnings (`--per_file_copt=^engine/.*@-Wall,-Wextra,-Wpedantic,-Werror`)**:
   - *Choice:* Apply strict `-Werror` only to `^engine/.*` in `.bazelrc`.
   - *Alternative:* Global `--cxxopt=-Werror` (rejected: third-party BCR targets like `googletest` can emit warnings on newer GCC/Clang versions).

3. **Complexity & Code Health Assessment**:
   - *Algorithmic complexity:* `pre-commit.sh` runs $O(F)$ governance scan + $O(C)$ formatting check over $C$ staged C++ files + `bazel test //...`.
   - *Potential code smells / risks:* `clang-format` / `clang-tidy` version drift between host and container; mitigated by running inside `rabbitworld-dev` or pinning `ubuntu:24.04` versions.
   - *Third-party license / lock-in trade-offs:* Zero new `MODULE.bazel` dependencies; standard `docker compose`, `clang-format`, `clang-tidy`.

## Risks / Trade-offs

- **Bazel test speed in `pre-commit.sh`** → Currently only 2 fast tests (`<1s` cached); if tests grow heavy later, `pre-commit.sh` can be scoped to `//engine/core/... //tools/governance/...` while `pre-push` runs `//...`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
