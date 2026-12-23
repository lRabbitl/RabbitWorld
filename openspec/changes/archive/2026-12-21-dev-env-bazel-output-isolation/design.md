# Design: Bazel Out-of-Tree Output Isolation

## Context

See `proposal.md` for motivation. `.gitignore` and `.dockerignore` already exclude `bazel-*`, and `compose.yaml` mounts a dedicated `bazel-cache` volume at `/home/rabbit/.cache/bazel`. However, `.bazelrc` does not suppress Bazel's root convenience symlinks.

## Goals / Non-Goals

**Goals:**
- Prevent Bazel from creating `bazel-bin`, `bazel-out`, `bazel-testlogs`, and `bazel-workspace` symlinks in the repository root.
- Keep all generated binaries isolated in Bazel's output base (`/home/rabbit/.cache/bazel` in Docker).

**Non-Goals:**
- Disabling `bazel cquery` or `bazel run` (both still work normally; outputs can be queried with `bazel info bazel-bin` if ever needed).

## Traceability

- `openspec/specs/dev-env/container-and-hooks/spec.md`
  - Implementation: `.bazelrc`, `.gitignore`
  - Verification: `docker compose run --rm dev bazel test //...` followed by checking `ls -la` for zero `bazel-*` entries

## Decisions

1. **Suppress Convenience Symlinks (`--experimental_convenience_symlinks=ignore`)**:
   - *Choice:* Use `build --experimental_convenience_symlinks=ignore` in `.bazelrc`.
   - *Alternative:* `--symlink_prefix=/tmp/...` (rejected per user preference to keep the root and `/tmp` free of symlinks).

2. **Complexity & Code Health Assessment**:
   - *Algorithmic complexity:* $O(1)$ configuration flag; zero runtime or build-time overhead.
   - *Potential code smells / risks:* Developers expecting `bazel-bin/` in the repo root should use `bazel run` or `bazel info bazel-bin` instead.
   - *Third-party license / lock-in trade-offs:* None.

## Risks / Trade-offs

- **Pre-existing `bazel-*` symlinks in working tree** → Clean up any existing `bazel-*` symlinks once during apply so the root starts clean.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
