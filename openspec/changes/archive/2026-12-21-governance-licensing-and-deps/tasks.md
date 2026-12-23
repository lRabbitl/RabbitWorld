# Tasks

## 1. Root Legal & Third-Party Notices

- [x] 1.1 Create `LICENSE` (MIT) with `Copyright (c) 2026 Fontão Coelho (⛲🐇)` and verify MIT license text is intact
- [x] 1.2 Create `NOTICE` documenting the informal `⛲🐇` (`Fontão Coelho`) attribution note and verify it is readable at repository root
- [x] 1.3 Create `THIRD_PARTY_NOTICES.md` listing `rules_cc` and `googletest` with their licenses, permissive rank, and lock-in assessment

## 2. Backfill Copyright Headers & Footers

- [x] 2.1 Add `SPDX-License-Identifier: MIT` and `Copyright (c) 2026 Fontão Coelho (⛲🐇)` top headers to all existing C++, Bazel, and Docker files (`BUILD.bazel`, `MODULE.bazel`, `Dockerfile`, `engine/core/*`) and verify `bazel test //...` still passes
- [x] 2.2 Add the copyright footer to active Markdown documentation files (`openspec/specs/**/*.md`, `THIRD_PARTY_NOTICES.md`)

## 3. Governance Verification Tooling

- [x] 3.1 Implement `tools/governance/check_governance.py` (with SPDX header) to verify code/build top headers, `.md` bottom footers, and `MODULE.bazel` vs `THIRD_PARTY_NOTICES.md` dependency/lock-in alerts
- [x] 3.2 Add `tools/governance/check_governance_test.py` (referencing `// Spec: openspec/specs/governance/licensing-and-dependencies/spec.md`) and `tools/governance/BUILD.bazel` (`py_binary` + `py_test`)
- [x] 3.3 Run `docker build -t rabbitworld-dev .` and `docker run --rm rabbitworld-dev bazel test //...` and confirm all C++ and governance tests pass

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
