# Spec Delta

## Purpose

Defines RabbitWorld's non-root containerized development environment, declarative APT package and volume configuration, strict C++20 compiler flags, and automated Git pre-commit quality gates.

## ADDED Requirements

### Requirement: Non-Root Container User Matching Host Ownership
The `Dockerfile` SHALL configure a non-root user (`rabbit`, default UID/GID `1000`) and `compose.yaml` SHALL pass the host `UID`/`GID` so bind-mounted files remain owned by the host user.

#### Scenario: Running commands in the container as non-root
- **WHEN** a developer runs `docker run --rm rabbitworld-dev id -u`
- **THEN** the container executes as a non-zero UID (`1000` by default) rather than `root` (`0`)

### Requirement: Declarative APT Packages and Compose Volumes
The repository SHALL declare system APT packages in `docker/apt-packages.txt` (consumed at Docker build time) and declare bind-mounts and persistent Bazel cache volumes in `compose.yaml`.

#### Scenario: Building and running via declarative configuration
- **WHEN** the image is built from `Dockerfile` and started with `docker compose`
- **THEN** all packages listed in `docker/apt-packages.txt` are installed and `/workspace` plus the Bazel cache volume are mounted for the non-root user

### Requirement: Strict C++20 First-Party Compiler Warnings
`.bazelrc` SHALL enforce `-Wall -Wextra -Wpedantic -Werror` on first-party `engine/` C++20 targets without failing on third-party external repositories.

#### Scenario: Building first-party C++ targets with strict flags
- **WHEN** `bazel test //...` compiles `//engine/...` targets
- **THEN** any compiler warning in `engine/` fails the build while external dependencies compile cleanly

### Requirement: Automated Git Quality Gates, Naming, and Documentation Checks
The repository SHALL enforce the RabbitWorld C++20 naming standard (`rbwd::` namespace, `PascalCase` types, `camelCase` functions/locals, `m_camelCase` private members, `f_camelCase` parameters, `kPascalCase` constants) and mandatory `///` doc comments on public `.hpp` declarations via `.clang-tidy` and `tools/dev/check_docs.py`.

#### Scenario: Running pre-commit, commit-msg, and pre-push hooks
- **WHEN** a developer commits or pushes changes with installed Git hooks
- **THEN** `pre-commit` verifies governance (`check_governance.py`), `.hpp` `///` docs (`check_docs.py`), and `clang-format`; `commit-msg` validates Conventional Commits; and `pre-push` runs `bazel test //...` and `clang-tidy` (auto-falling back to `docker compose` if host tools are absent)

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
