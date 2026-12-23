# Proposal

## Why

By default, Bazel creates convenience symlinks (`bazel-bin`, `bazel-out`, `bazel-testlogs`, `bazel-<workspace>`) in the repository root, cluttering the workspace directory alongside source files. Keeping all Bazel outputs strictly inside Bazel's out-of-tree cache (`~/.cache/bazel` / Docker volume) and untracked by Git keeps the repository root clean.

## What Changes

- Add `build --experimental_convenience_symlinks=ignore` to `.bazelrc` so Bazel never creates `bazel-*` symlinks in the repository root.
- Remove any existing `bazel-*` symlinks from the workspace root if present.
- Verify `.gitignore` and `.dockerignore` ignore `bazel-*` and confirm `docker compose run --rm dev bazel test //...` leaves zero `bazel-*` entries in the repository root and `git status` remains clean of build artifacts.

**Out of Scope:**
- Changing Bazel's `output_user_root` location inside the Docker `bazel-cache` volume.

**Third-Party Dependencies & Vendor Lock-in Assessment:**
- *Newly introduced:* None.
- *Vendor lock-in risk:* None.

## Capabilities

### New Capabilities

### Modified Capabilities
- `dev-env/container-and-hooks`: Enforce out-of-tree Bazel output isolation (`--experimental_convenience_symlinks=ignore`) so no `bazel-*` artifacts appear at the repository root or in Git tracking.

## Impact

- Build configuration: `.bazelrc`.
- Workspace hygiene: `.gitignore`, `.dockerignore`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
