# Spec Delta

## ADDED Requirements

### Requirement: Symmetrical Granular Module Layout
Every module under `engine/<module>/` SHALL separate public headers and `.inl` implementations in `include/rbwd/<module>/`, optional `.cpp` sources in `src/rbwd/<module>/`, and tests in `tests/rbwd/<module>/`; every module under `tools/<module>/` SHALL mirror `src/rbwd/<module>/` and `tests/rbwd/<module>/`.

#### Scenario: Inspecting module boundaries in Bazel
- **WHEN** `bazel test //...` builds and tests `engine/` and `tools/` targets
- **THEN** no test files reside alongside source files and every module exposes a dedicated `BUILD.bazel` target

### Requirement: Compile-Time-First and Zero-Dynamic-Allocation Core
Core `engine/` physics and math modules SHALL maximize `constexpr`/compile-time metaprogramming in `.hpp` + `.inl` files, reserve `.cpp` files strictly for necessary translation-unit boundaries, and avoid dynamic heap allocation (`new`, `delete`, `std::vector`, `std::string`).

#### Scenario: Evaluating core physics at compile time
- **WHEN** `rbwd::core::earthGravityMagnitude` or `rbwd::math::Vec3` operations are used in `static_assert` expressions
- **THEN** the C++20 compiler evaluates them at compile time with zero heap allocations

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
