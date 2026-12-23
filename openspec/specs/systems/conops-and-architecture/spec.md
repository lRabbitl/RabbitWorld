# conops-and-architecture Specification

## Purpose

Defines RabbitWorld's Concept of Operations (ConOps), high-level component boundaries between the pure C++20 engine, WebAssembly bridge, and Neovim-style web UI, and the flagship end-to-end validation scenario.

## Requirements

### Requirement: Dual-Mode Client-Side Operation
RabbitWorld SHALL operate in two backend-free modes: (1) native C++20 CLI/unit-test execution via Bazel for scientific verification and telemetry export, and (2) 100% client-side browser execution via WebAssembly with zero server or cloud dependencies.

#### Scenario: Running without external backend services
- **WHEN** a user runs native simulations or opens the web portfolio in a browser
- **THEN** all physics computation executes locally without requiring remote APIs or proprietary cloud services

### Requirement: Decoupled Engine, WASM Bridge, and UI Boundaries
The pure C++20 `engine/` layer SHALL have zero browser, DOM, or Emscripten dependencies; the `wasm/` bridge SHALL expose a thin step-managed interface (`init`, `step(f_dtS)`, `reset`, `getStateView`) for 60 FPS state inspection by `web/`.

#### Scenario: Compiling and testing the core engine natively
- **WHEN** `bazel test //engine/...` runs in the native C++20 container
- **THEN** all physics modules compile and pass without any WebAssembly or browser toolchain dependencies

### Requirement: Type-Safe Internal SI Units and UI Unit/Precision Selector
The `engine/` core SHALL enforce SI units internally using compile-time dimensional analysis (`mp-units`), while the `web/` presentation boundary SHALL allow users to switch display/input units (SI/Metric vs Imperial/Aerospace) and numerical precision without altering internal simulation math.

#### Scenario: Switching display units in the interactive portfolio
- **WHEN** a user switches the UI unit selector between SI (e.g., `km`, `m/s`) and Imperial/Aerospace (e.g., `nmi`, `ft`, `kn`) or adjusts display precision
- **THEN** telemetry and inputs convert only at the UI boundary while the underlying C++20 engine continues executing identically in SI units

### Requirement: Flagship Two-Body Elliptical Orbit Validation Target
The system SHALL anchor end-to-end ConOps validation on a two-body elliptical Earth orbit scenario whose numerical trajectory satisfies analytical Keplerian period and specific orbital energy conservation.

#### Scenario: Validating flagship orbital scenario against analytical invariants
- **WHEN** the flagship two-body Earth orbit scenario is simulated over one full orbital period
- **THEN** simulated orbital period and specific mechanical energy match analytical Keplerian predictions within defined numerical tolerances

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
