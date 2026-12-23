# RabbitWorld — Concept of Operations (ConOps)

## 1. Mission & Philosophy

**RabbitWorld** is an engineering exploration engine written in C++20 and compiled to WebAssembly. It prioritizes physical rigor (strict SI internals, conserved invariants, deterministic integration) paired with an approachable, interactive Neovim-inspired web portfolio that runs 100% client-side with zero backend or vendor lock-in.

## 2. Actors & Operational Modes

```text
  +-----------------------------------+      +-----------------------------------+
  |   Engineer / Developer (Host)     |      |   Visitor / Explorer (Browser)    |
  +-----------------------------------+      +-----------------------------------+
                    |                                          |
                    v                                          v
    Mode 1: Native Lab (C++20 + Bazel)         Mode 2: Interactive Portfolio (WASM)
    - Deterministic unit & invariant tests     - 100% client-side (60 FPS)
    - Analytical validation benchmarks         - Neovim-style topic subfolders
    - CLI simulation & telemetry export        - Unit & precision selector (SI/Imp)
```

### Mode 1: Native Engineering Lab (C++20 + Bazel)
- Runs inside the reproducible non-root `rabbitworld-dev` container (or natively) via `bazel test //...`.
- Used to develop, verify, and benchmark `engine/` modules in pure C++20 with zero browser or WASM dependencies.

### Mode 2: Interactive Web Portfolio (WASM + Neovim UI)
- Runs completely offline/client-side in any modern browser.
- Organizes engineering topics into Neovim-style subfolders (`orbital/`, `flight/`, `mechanisms/`), combining technical explanations with live 60 FPS WebAssembly simulations.
- Provides a **Unit & Precision Selector** at the UI boundary so European (`m`, `km`, `m/s`, `kg`) and US/Aviation (`ft`, `nmi`, `kn`, `lbm`) users can inspect telemetry in their preferred units and precision while the engine executes strictly in SI.

## 3. Flagship End-to-End Validation Scenario

**Two-Body Elliptical Earth Orbit (Satellite / Comet)**
1. The user selects initial perigee altitude and velocity (or eccentricity $e$) in their preferred unit system.
2. Inputs convert at the UI boundary to SI and initialize the `engine/` orbital state in the Earth-Centered Inertial (ECI) frame.
3. The simulation advances via fixed/bounded `step(f_dtS)` calls, exposing position, velocity, specific orbital energy ($\varepsilon$), specific angular momentum ($h$), and orbital period ($T$).
4. **Validation Criterion:** Over a full orbital period, numerical period and specific mechanical energy match analytical Keplerian values within defined tolerances.

## 4. Operational Invariants

- **SI-Only Internals:** All `engine/` physics use compile-time type-safe SI units (`mp-units`).
- **Determinism:** Identical initial state and `f_dtS` produce identical trajectories across native `x86_64`, `ARM64`, and browser WASM.
- **Zero Lock-In:** No external backend, cloud API, or proprietary runtime is required.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
