# Design: Symmetrical Module Layout & Compile-Time-First C++20

## Context

See `proposal.md` for motivation. Existing modules (`engine/core`, `engine/math`, `tools/governance`, `tools/dev`) currently place headers, sources, and tests in the same directory.

## Goals / Non-Goals

**Goals:**
- Standardize `include/rbwd/<module>/` (`.hpp` + `.inl`), `src/rbwd/<module>/` (`.cpp` only when needed), and `tests/rbwd/<module>/` for C++, and `src/rbwd/<module>/` + `tests/rbwd/<module>/` for Python/Shell.
- Convert `engine/core/gravity` and `engine/math/vec3` to `.hpp` + `.inl` (`constexpr` where possible) with `static_assert` compile-time tests.
- Keep `check_governance.py`, `check_docs.py`, and `lint.sh` working seamlessly with the new paths.

**Non-Goals:**
- Adding `rbwd::core::earthGravityAcceleration` compile-time `sqrt` (Note: `std::sqrt` is not `constexpr` in C++20 standard library across all libstdc++ modes without GCC extension; `normSquared`, `dot`, `cross`, `operator+`, `earthGravityMagnitude(double)` ARE `constexpr`!).

## Traceability

- `openspec/specs/systems/conops-and-architecture/spec.md`
  - Implementation: `engine/core/`, `engine/math/`, `tools/governance/`, `tools/dev/`, `docs/architecture/SYSTEM_ARCHITECTURE.md`
  - Verification targets: `//engine/core:gravity_test`, `//engine/math:vec3_test`, `//tools/governance:check_governance_test`, `//tools/dev:check_docs_test`

## Decisions

1. **Bazel `includes = ["include"]` on `engine/<module>/BUILD.bazel`**:
   - *Choice:* Set `includes = ["include"]` on `cc_library` targets so consumers write `#include "rbwd/core/gravity.hpp"` and `#include "rbwd/math/vec3.hpp"` cleanly.
   - *Why:* Matches the `rbwd::` namespace (`rbwd/core/`, `rbwd/math/`) and keeps include paths clean regardless of repository depth.

2. **`.inl` Co-located in `include/rbwd/<module>/`**:
   - *Choice:* Place `<name>.inl` right beside `<name>.hpp` in `include/rbwd/<module>/` and include it at the bottom of `<name>.hpp` (`#include "rbwd/<module>/<name>.inl"`).
   - *Why:* Keeps template/inline implementations cleanly separated from the public API declarations without requiring `src/` for header-only modules.

3. **Complexity & Code Health Assessment**:
   - *Algorithmic complexity:* $O(1)$ per math/gravity operation; zero heap allocations.
   - *Potential code smells / risks:* Moving `tools/governance/` and `tools/dev/` scripts changes their relative paths in hooks (`pre-commit.sh`, `pre-push.sh`, `install_hooks.sh`) and `AGENTS.md`/`README.md`; mitigated by updating all references and re-running `install_hooks.sh` + `bazel test //...`.
   - *Third-party license / lock-in trade-offs:* None.

## Risks / Trade-offs

- **`std::sqrt` in `constexpr` under C++20** → `normSquared`, `dot`, `cross`, and `earthGravityMagnitude` are standard `constexpr` in C++20; `norm()`/`normalized()`/`earthGravityAcceleration()` remain `inline` runtime functions using `std::sqrt` (with zero heap allocation).

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
