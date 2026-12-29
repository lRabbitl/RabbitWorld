# container-and-hooks Specification

## Purpose

Defines RabbitWorld's non-root containerized development environment, declarative APT package and volume configuration, strict C++20 compiler flags, and automated Git pre-commit quality gates.

## Requirements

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

### Requirement: Out-of-Tree Bazel Build Outputs
`.bazelrc` SHALL configure Bazel (`build --experimental_convenience_symlinks=ignore`) so generated binaries and build outputs remain out-of-tree in Bazel's cache and are neither created in the repository root nor tracked by Git.

#### Scenario: Running Bazel tests without polluting repository root
- **WHEN** a developer runs `bazel test //...` (natively or via `docker compose run --rm dev bazel test //...`)
- **THEN** all tests pass, zero `bazel-*` symlinks or binaries are created in the repository root, and `.gitignore` excludes `bazel-*`

### Requirement: Tooling Documentation and Modular Structure Enforcement
`tools/dev/check_docs.py` SHALL verify module and public function/class docstrings across `tools/**/*.py` (using `ast`) and `# Purpose:` / `# Usage:` header comments across `tools/**/*.sh`, in addition to `///` doc comments on `engine/**/*.hpp`.

#### Scenario: Running documentation checks across C++, Python, and Shell tooling
- **WHEN** `python3 tools/dev/check_docs.py --root .` runs
- **THEN** any undocumented public C++ declaration, undocumented Python module/function/class in `tools/`, or undocumented `.sh` script fails the check with its exact file path and line number

### Requirement: Constant Naming, No Magic Numbers, and Parameter/Return Reasoning
All C++20 constants SHALL use `k_camelCase` (`ConstantPrefix: k_`, `ConstantCase: camelBack` in `.clang-tidy`), non-trivial numeric literals SHALL be extracted into named constants, and public functions in `engine/**/*.hpp` and exported functions in `web/src/*.js` SHALL document `@param` (input reasoning), `@return`/`@returns` (output reasoning), and the underlying physical principle where applicable.

#### Scenario: Auditing naming, JS hygiene, and parameter/return documentation
- **WHEN** `clang-tidy` and `tools/dev/src/rbwd/dev/check_docs.py` inspect `engine/` and `web/src/`
- **THEN** constants conform to `k_camelCase`, JS modules avoid `var` and follow modular ES best practices, and public functions document `@param` and `@return`/`@returns` reasoning

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*

### Requirement: IDE-Agnostic Recommended Development Guide in README
`README.md` SHALL document the complete recommended development workflow—first-time setup, C++20/Bazel build and test commands, linting/documentation checks, and local web serving (`serve_web.sh`)—and SHALL state explicitly that the repository is intentionally not coupled to any specific IDE.

#### Scenario: Following README to set up, build C++20, and serve the portfolio
- **WHEN** a contributor reads `README.md`
- **THEN** they find copy-pasteable commands for Docker/Bazel setup, C++20 compilation (`bazel build //...` / `bazel test //...`), quality gates (`install_hooks.sh`, `lint.sh`, `check_docs.py`), and local web hosting (`serve_web.sh 8080`), plus a clear note that any editor or terminal may be used

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
