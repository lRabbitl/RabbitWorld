# Design: Code Standards, No Magic Numbers, and Input/Output Reasoning

## Context

See `proposal.md` for motivation. Currently `.clang-tidy` enforces `kPascalCase` (`ConstantPrefix: k`, `ConstantCase: CamelCase`) while `m_camelCase` and `f_camelCase` use `camelBack` with an underscore after the prefix. Aligning constants to `k_camelCase` makes all three prefixes (`k_`, `m_`, `f_`) completely uniform.

## Goals / Non-Goals

**Goals:**
- Unify `.clang-tidy` prefixes (`k_camelCase`, `m_camelCase`, `f_camelCase`).
- Replace magic numbers in `engine/` and `web/src/` with named, unit-annotated constants.
- Enforce `@param` and `@return` reasoning in `engine/**/*.hpp` public function docblocks via `tools/dev/src/rbwd/dev/check_docs.py`.
- Sync the latest UI features (`KaTeX`, `HiDPI`, `a₁(t)`/`a₂(t)` plot) into `ui/lazyvim-portfolio`.

**Non-Goals:**
- Rewriting `check_docs.py` into a full C++ Clang AST parser (regex + multi-line docblock inspection around `///` comments is sufficient and fast).

## Traceability

- `openspec/specs/dev-env/container-and-hooks/spec.md` & `openspec/specs/ui/lazyvim-portfolio/spec.md`
  - Implementation: `.clang-tidy`, `openspec/config.yaml`, `tools/dev/src/rbwd/dev/check_docs.py`, `engine/**`, `web/src/**`
  - Verification targets: `//engine/core:gravity_test`, `//engine/math:vec3_test`, `//engine/orbital:two_body_test`, `//tools/dev:check_docs_test`, `//tools/governance:check_governance_test`

## Decisions

1. **Unified Prefix Convention (`k_`, `m_`, `f_`)**:
   - *Choice:* `k_camelCase` for constants, `m_camelCase` for private/protected members, `f_camelCase` for function parameters.
   - *Why:* Eliminates inconsistency between `kEarthMu` and `f_radiusM` / `m_positionM`.

2. **Complexity & Code Health Assessment**:
   - *Algorithmic complexity:* $O(1)$ constant-lookup refactoring; zero runtime overhead.
   - *Potential code smells / risks:* Over-extracting trivial `0.0` / `1.0` / `2.0` math identities reduces readability; only extract domain/layout/conversion constants (`k_kmToNmi`, `k_timeWarp`, `k_plotMargins`, `k_collisionScale`).
   - *Third-party license / lock-in trade-offs:* `katex` (`MIT`, rank 2) already registered; zero lock-in.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
