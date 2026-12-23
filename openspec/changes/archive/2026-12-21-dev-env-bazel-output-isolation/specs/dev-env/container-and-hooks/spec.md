# Spec Delta

## ADDED Requirements

### Requirement: Out-of-Tree Bazel Build Outputs
`.bazelrc` SHALL configure Bazel (`build --experimental_convenience_symlinks=ignore`) so generated binaries and build outputs remain out-of-tree in Bazel's cache and are neither created in the repository root nor tracked by Git.

#### Scenario: Running Bazel tests without polluting repository root
- **WHEN** a developer runs `bazel test //...` (natively or via `docker compose run --rm dev bazel test //...`)
- **THEN** all tests pass, zero `bazel-*` symlinks or binaries are created in the repository root, and `.gitignore` excludes `bazel-*`

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
