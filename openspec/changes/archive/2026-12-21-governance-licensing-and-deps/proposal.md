# Proposal

## Why

RabbitWorld needs clear legal, attribution, and dependency-sovereignty foundations before the codebase grows. Establishing `MIT` licensing with a recognizable personal brand (`Copyright (c) 2026 Fontão Coelho (⛲🐇)`), automated copyright-header verification, and a strict permissive-first third-party dependency policy prevents accidental vendor lock-in or unattributed third-party code.

## What Changes

- Add root `LICENSE` (`MIT`) and `NOTICE` files establishing the `Fontão Coelho (⛲🐇)` attribution and friendly informal credit note.
- Add `THIRD_PARTY_NOTICES.md` documenting all external dependencies (`rules_cc`, `googletest`) and their licenses.
- Backfill `SPDX-License-Identifier: MIT` and `Copyright (c) 2026 Fontão Coelho (⛲🐇)` headers on all existing source/build files, and a footer attribution on existing Markdown documentation files.
- Add a lightweight verification script (`tools/governance/check_governance.py`) that verifies copyright headers/footers on all tracked files and audits `MODULE.bazel` dependencies against the permissive-license hierarchy, emitting explicit alerts for any third-party dependency requiring notice or introducing lock-in risk.

**Out of Scope:**
- Git pre-commit hook installation and `clang-format`/`clang-tidy` integration (deferred to `dev-env/pre-commit-hooks`).
- ConOps, high-level architecture docs, or new physics modules.

**Third-Party Dependencies & Vendor Lock-in Assessment:**
- *Newly introduced:* None (uses Python 3 standard library already present in the Docker container).
- *Vendor lock-in risk:* None.

## Capabilities

### New Capabilities
- `governance/licensing-and-dependencies`: First-party `MIT` licensing, universal copyright/attribution placement (headers on code/build files, footers on Markdown), permissive-first third-party dependency hierarchy, and automated governance alerting.

### Modified Capabilities

## Impact

- Root files: `LICENSE`, `NOTICE`, `THIRD_PARTY_NOTICES.md`.
- Existing source, build, and documentation files: `BUILD.bazel`, `MODULE.bazel`, `Dockerfile`, `engine/core/*`, and existing Markdown files (headers/footers added).
- Governance tooling: `tools/governance/check_governance.py` and `tools/governance/BUILD.bazel`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
