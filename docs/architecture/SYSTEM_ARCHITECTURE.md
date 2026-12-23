# RabbitWorld — High-Level System Architecture

## 1. Layer Boundaries

Dependencies flow strictly in one direction: `web/` -> `wasm/` -> `engine/`.

```text
  +-------------------------------------------------------------------+
  |  web/ (Neovim-Inspired Portfolio UI)                              |
  |  - Buffers, topic subfolders, technical notes, 2D/3D canvas       |
  |  - Unit & Precision Converter (SI <-> Imperial/Aerospace)         |
  +-------------------------------------------------------------------+
                                    |
                                    | step(f_dtS), getStateView()
                                    v
  +-------------------------------------------------------------------+
  |  wasm/ (Thin Emscripten / Embind Bridge)                          |
  |  - Owns simulation instance lifecycle (init, step, reset)         |
  |  - Exposes flat contiguous state views for zero-copy 60 FPS read  |
  +-------------------------------------------------------------------+
                                    |
                                    | Pure C++20 API (SI units)
                                    v
  +-------------------------------------------------------------------+
  |  engine/ (Core Engineering & Physics Engine — rbwd::)             |
  |  - Zero DOM, browser, or Emscripten dependencies                  |
  |  - Compile-time SI unit safety via mp-units (MIT)                 |
  |  - core/, math/, integrators/, orbital/, flight/, mechanisms/     |
  +-------------------------------------------------------------------+
```

## 2. Step-Managed Simulation Contract

- **State Ownership:** The C++20 `engine/` + `wasm/` layer owns all simulation state memory.
- **Lifecycle:**
  - `init(config)` — initializes simulation state in SI units.
  - `step(f_dtS)` — advances physics deterministically by `f_dtS` seconds.
  - `reset()` — restores initial state.
  - `getStateView()` — returns a lightweight view/pointer to current telemetry (positions, velocities, conserved invariants) for 60 FPS rendering without per-frame JSON serialization.

## 3. Unit Safety & Presentation Separation

- **Internal (`engine/`):** `mp-units` (`MIT`) enforces SI dimensional analysis at compile time (`Length`, `Time`, `Velocity`, `Acceleration`, `Energy`, `AngularMomentum`).
- **External (`web/`):** Unit conversions (e.g., `m` <-> `ft` / `nmi`, `m/s` <-> `kn`) and significant-digit formatting live strictly at the UI boundary.

## 4. Module Layout & Zero-Dynamic-Allocation Rules

- **C++20 (`engine/<module>/`):**
  - `include/rbwd/<module>/<name>.hpp` + `<name>.inl` (public API + `constexpr`/template/inline definitions)
  - `src/rbwd/<module>/<name>.cpp` (only when strictly needed for translation-unit or ABI boundaries)
  - `tests/rbwd/<module>/<name>_test.cpp`
- **Python & Shell (`tools/<module>/`):**
  - `src/rbwd/<module>/` and `tests/rbwd/<module>/`
- **Memory & Metaprogramming:** Core `engine/` modules maximize `constexpr`/compile-time computation and avoid dynamic heap allocation (`new`, `delete`, `std::vector`, `std::string`).

## 5. Verification & Lightweight Traceability

- Every capability spec under `openspec/specs/<domain>/<capability>/spec.md` defines both verification scenarios (unit/invariant tests) and validation scenarios (analytical/ConOps benchmarks).
- `design.md` maps specs to implementation files and Bazel targets; test files reference their spec via `// Spec: openspec/specs/...`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
