# Proposal

## Why

Currently, source and test files sit flat inside `engine/core/`, `engine/math/`, `tools/governance/`, and `tools/dev/`, and `engine/core/gravity` uses a `.cpp` translation unit where a compile-time `constexpr` `.hpp` + `.inl` implementation is cleaner and eliminates runtime overhead. Enforcing a strict, symmetrical module layout (`include/rbwd/<module>/`, `src/rbwd/<module>/`, `tests/rbwd/<module>/`) alongside zero-dynamic-allocation and compile-time-first C++20 rules keeps every target modular, predictable, and WASM-friendly.

## What Changes

- Add modular layout, compile-time-first (`.hpp` + `.inl`), and zero-heap-allocation requirements to `systems/conops-and-architecture` (and `docs/architecture/SYSTEM_ARCHITECTURE.md`).
- Reorganize `engine/core/` into `include/rbwd/core/gravity.hpp`, `include/rbwd/core/gravity.inl` (replacing `gravity.cpp` with `constexpr` inline definitions), and `tests/rbwd/core/gravity_test.cpp`.
- Reorganize `engine/math/` into `include/rbwd/math/vec3.hpp`, `include/rbwd/math/vec3.inl`, and `tests/rbwd/math/vec3_test.cpp`.
- Reorganize `tools/governance/` and `tools/dev/` into `src/rbwd/<module>/` and `tests/rbwd/<module>/` (updating `BUILD.bazel`, `tools/dev/pre-commit.sh`, `tools/dev/pre-push.sh`, `tools/dev/lint.sh`, `tools/dev/install_hooks.sh`, and `README.md`).
- Update `tools/governance/src/rbwd/governance/copyright_scan.py` and `tools/dev/src/rbwd/dev/pre-commit.sh` to include `.inl` files, and update `.clang-tidy` `HeaderFilterRegex`.

**Out of Scope:**
- New physics capabilities (integrators, orbital propagators).
- Automated AST/static ban on `std::vector`/`new` in `lint.sh` (handled via `.clang-tidy`/code review for now).

**Third-Party Dependencies & Vendor Lock-in Assessment:**
- *Newly introduced:* None.
- *Vendor lock-in risk:* None.

## Capabilities

### New Capabilities

### Modified Capabilities
- `systems/conops-and-architecture`: Mandate symmetrical `include/rbwd/<module>/`, `src/rbwd/<module>/`, `tests/rbwd/<module>/` module layout, compile-time `.hpp`/`.inl`-first C++20 design, and zero dynamic heap allocation in `engine/`.

## Impact

- Engine targets: `engine/core/`, `engine/math/`.
- Tooling targets: `tools/governance/`, `tools/dev/`.
- Config & docs: `.clang-tidy`, `docs/architecture/SYSTEM_ARCHITECTURE.md`, `README.md`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
