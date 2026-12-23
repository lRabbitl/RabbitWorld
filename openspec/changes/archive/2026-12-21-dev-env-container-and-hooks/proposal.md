# Proposal

## Why

The initial Docker container runs as `root`, which creates host file-ownership conflicts on bind-mounted directories and breaks hermetic tools like `rules_python`. Additionally, RabbitWorld needs declarative APT package management, declarative volume mounting (`compose.yaml`), strict C++20 compiler warnings, and automated Git `pre-commit` hooks so every commit is formatted, governance-checked, and unit-tested.

## What Changes

- Extract APT package declarations into `docker/apt-packages.txt` (including `clang-format` and `clang-tidy`) and update `Dockerfile` to run as a non-root user (`rabbit`, UID/GID `1000` by default).
- Add `compose.yaml` defining declarative bind-mounts (`./:/workspace`), persistent Bazel cache volume, and host `UID`/`GID` mapping.
- Update `.bazelrc` to enforce `-Wall -Wextra -Wpedantic -Werror` on first-party `engine/` C++20 sources.
- Standardize RabbitWorld C++20 naming (`rbwd::` namespace, `PascalCase` types, `camelCase` functions/locals, `m_camelCase` private members, `f_camelCase` parameters, `kPascalCase` constants) and mandatory `///` documentation on `.hpp` declarations (aligning `engine/core/gravity.*`).
- Add `.clang-format`, `.clang-tidy` (enforcing naming), `tools/dev/check_docs.py`, `tools/dev/pre-commit.sh`, `tools/dev/commit-msg.sh`, `tools/dev/pre-push.sh`, `tools/dev/install_hooks.sh`, and `tools/dev/lint.sh` with host/Docker auto-detection.

**Out of Scope:**
- Adding external non-Ubuntu APT repositories at container startup (all base packages come from official `ubuntu:24.04` repositories at build time).
- GitHub Actions / remote CI pipeline definitions.
- ConOps, high-level architecture, or new physics modules.

**Third-Party Dependencies & Vendor Lock-in Assessment:**
- *Newly introduced:* None in `MODULE.bazel` (uses standard `clang-format`/`clang-tidy` from `ubuntu:24.04` APT repositories).
- *Vendor lock-in risk:* None.

## Capabilities

### New Capabilities
- `dev-env/container-and-hooks`: Non-root containerized development environment with declarative APT packages, Docker Compose volume mounts, strict C++20 compiler flags, and automated Git quality-gate hooks.

### Modified Capabilities

## Impact

- Container & Compose: `Dockerfile`, `docker/apt-packages.txt`, `compose.yaml`.
- Build & Style: `.bazelrc`, `.clang-format`, `.clang-tidy`.
- Dev Tooling: `tools/dev/pre-commit.sh`, `tools/dev/install_hooks.sh`, `tools/dev/lint.sh`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
