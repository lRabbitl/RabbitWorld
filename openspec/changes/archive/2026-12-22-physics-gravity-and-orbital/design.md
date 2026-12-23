# Design: C++20 Gravity Helpers & Two-Body Orbital Integrators

## Context

See `proposal.md` for motivation. `engine/core/` already provides `kEarthMu`, `kEarthRadiusM`, and `earthGravityAcceleration` in `include/rbwd/core/gravity.hpp` + `gravity.inl`.

## Goals / Non-Goals

**Goals:**
- Keep all new physics in `.hpp` + `.inl` (`constexpr` where `std::sqrt` is not required, zero heap allocation).
- Provide both `stepSymplecticVerlet` (energy-bounding symplectic integrator) and `stepRk4` (4th-order Runge-Kutta) so future WASM/UI views can compare their energy drift directly.
- Follow `rbwd::` naming (`f_camelCase` parameters, `///` doc comments, `static_assert` compile-time checks).

**Non-Goals:**
- Adaptive step-size RK45/Dormand-Prince (can be added later if needed for highly eccentric comet flybys).

## Traceability

- `openspec/specs/physics/gravity-and-orbital/spec.md`
  - Implementation: `engine/core/include/rbwd/core/gravity.hpp`, `gravity.inl`, `engine/orbital/include/rbwd/orbital/two_body.hpp`, `two_body.inl`, `engine/orbital/BUILD.bazel`
  - Verification targets: `//engine/core:gravity_test`, `//engine/orbital:two_body_test`

## Decisions

1. **Velocity Verlet (Symplectic) + RK4 Side-by-Side**:
   - *Choice:* Implement `stepSymplecticVerlet` (2nd-order symplectic, preserves phase-space area and bounds long-term energy oscillation) and `stepRk4` (4th-order explicit, very accurate short-term).
   - *Why:* Directly supports the RabbitWorld pedagogical comparison ("Why Symplectic?").

2. **Complexity & Code Health Assessment**:
   - *Algorithmic complexity:* $O(1)$ time and $O(1)$ stack space per integration step; $O(N)$ for $N$ steps over an orbit.
   - *Potential code smells / risks:* Duplicating Newtonian acceleration math between `gravity.inl` and `two_body.inl`; mitigated by reusing `kEarthMu` and `rbwd::math::Vec3<double>` via a single shared `twoBodyAcceleration(f_posM)` helper.
   - *Third-party license / lock-in trade-offs:* Zero new dependencies.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
