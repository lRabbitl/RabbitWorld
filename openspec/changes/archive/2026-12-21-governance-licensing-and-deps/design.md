# Design: Governance, Licensing, and Dependency Sovereignty

## Context

See `proposal.md` for motivation. Currently, `MODULE.bazel` declares `rules_cc` and `googletest`, and no `LICENSE`, `NOTICE`, `THIRD_PARTY_NOTICES.md`, or automated copyright/dependency checks exist yet.

## Goals / Non-Goals

**Goals:**
- Standardize `MIT` (`SPDX-License-Identifier: MIT`) + `Copyright (c) 2026 Fontão Coelho (⛲🐇)` across all repository files without breaking Markdown readability.
- Enforce a permissive-first dependency hierarchy and surface explicit alerts whenever an external dependency requires third-party notice or introduces vendor lock-in.
- Provide a zero-external-dependency Python verification script runnable both directly and via `bazel test //...`.

**Non-Goals:**
- Installing Git `pre-commit` hooks (deferred to `dev-env/pre-commit-hooks`).
- Full SBOM generation or network-based license fetching inside Bazel sandboxes.

## Traceability

- `openspec/specs/governance/licensing-and-dependencies/spec.md`
  - Implementation: `LICENSE`, `NOTICE`, `THIRD_PARTY_NOTICES.md`, `tools/governance/check_governance.py`, `tools/governance/BUILD.bazel`
  - Verification target: `//tools/governance:check_governance_test` (and `//tools/governance:check_governance`)

## Decisions

1. **Top Headers for Code/Build, Bottom Footers for Markdown**:
   - *Choice:* Code/build files (`.hpp`, `.cpp`, `.py`, `.sh`, `BUILD.bazel`, `MODULE.bazel`, `Dockerfile`) carry `#` or `//` SPDX + copyright headers at the top (first 5 lines). Markdown (`.md`) files carry a concise footer (`*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*`) in the last 5 lines.
   - *Alternative:* Top headers on `.md` files (rejected: clutters rendered documentation and OpenSpec headers).

2. **Manifest-Driven Dependency Audit (`THIRD_PARTY_NOTICES.md` + `MODULE.bazel`)**:
   - *Choice:* Parse `bazel_dep(name = ...)` entries from `MODULE.bazel` and cross-check them against a structured table in `THIRD_PARTY_NOTICES.md` (recording license, permissive rank, and lock-in risk).
   - *Why:* Works 100% offline inside Docker/Bazel sandboxes with zero third-party Python packages.

3. **Complexity & Code Health Assessment**:
   - *Algorithmic complexity:* $O(F)$ over $F$ tracked repository files for header/footer scanning, plus $O(D)$ over $D$ declared `bazel_dep` entries.
   - *Potential code smells / risks:* File-extension-based header/footer matching can miss new file types unless an explicit allowlist/ignore-list is maintained; mitigated by failing closed or warning on unknown extensions in `check_governance.py`.
   - *Third-party license / lock-in trade-offs:* Zero new dependencies added (`python3` stdlib only). Existing `rules_cc` and `googletest` are `Apache-2.0` / `BSD-3-Clause` (permissive, no vendor lock-in).

## Risks / Trade-offs

- **Backfilling existing OpenSpec archived files** → Keep `openspec/changes/archive/` immutable (historical snapshot) and apply footers to active `openspec/specs/` and root/change Markdown files, or exclude `openspec/changes/archive/` explicitly in `check_governance.py` so archived history is never mutated.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
