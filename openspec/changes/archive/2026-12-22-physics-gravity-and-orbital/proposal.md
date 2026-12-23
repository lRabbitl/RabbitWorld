# Proposal

## Why

The web UI's fundamentals and orbital pages currently compute gravity, density, Schwarzschild limits, mutual attraction, and orbits in JavaScript. To uphold RabbitWorld's core architecture ("all physics runs in pure, unit-tested C++20"), we must implement these physical models and numerical orbital integrators in `engine/` first before exposing them via `software/wasm-bridge`.

## What Changes

- Extend `engine/core/include/rbwd/core/gravity.hpp` and `gravity.inl` with `constexpr`/inline SI functions for:
  - Universal gravitational constant `kGravityConstantG`, speed of light `kSpeedOfLightMps`,
  - `surfaceGravity(f_massKg, f_radiusM)`, `sphereDensity(f_massKg, f_radiusM)`, `schwarzschildRadius(f_massKg)`, `escapeVelocity(f_massKg, f_radiusM)`, and `mutualGravitationalForce(f_m1Kg, f_m2Kg, f_distanceM)`.
- Create `engine/orbital/` (`include/rbwd/orbital/two_body.hpp`, `two_body.inl`, `tests/rbwd/orbital/two_body_test.cpp`, `BUILD.bazel`) implementing:
  - `OrbitalState` (ECI position in `m`, velocity in `m/s`),
  - `specificEnergy`, `specificAngularMomentum`, `keplerianPeriodS`,
  - `stepSymplecticVerlet(f_state, f_dtS)` and `stepRk4(f_state, f_dtS)` with zero dynamic heap allocation.

**Out of Scope:**
- Emscripten toolchain setup and `wasm/` bindings (next change: `software-wasm-bridge`).
- Atmospheric drag, J2 oblateness, or multi-body N-body perturbations.

**Third-Party Dependencies & Vendor Lock-in Assessment:**
- *Newly introduced:* None (uses existing C++20 stdlib, `mp-units`, `googletest`).
- *Vendor lock-in risk:* None.

## Capabilities

### New Capabilities
- `physics/gravity-and-orbital`: Pure C++20 SI gravity/density/black-hole helpers and zero-allocation two-body orbital integrators (Velocity Verlet & RK4) in the ECI frame.

### Modified Capabilities

## Impact

- `engine/core/`: `gravity.hpp`, `gravity.inl`, `gravity_test.cpp`.
- `engine/orbital/`: `two_body.hpp`, `two_body.inl`, `two_body_test.cpp`, `BUILD.bazel`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
