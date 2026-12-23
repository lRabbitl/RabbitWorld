# Proposal

## Why

Before building orbital propagators, numerical integrators, or aerodynamics, `engine/` needs compile-time SI unit safety (`mp-units`) and a rigorous 3D vector math library (`rbwd::math::Vec3`) so physical invariants and coordinate-frame calculations cannot silently mix incompatible units.

## What Changes

- Add `mp-units` (`2.5.0.bcr.0`, `MIT` license) to `MODULE.bazel` and register it in `THIRD_PARTY_NOTICES.md`.
- Create `engine/math/vec3.hpp` and `engine/math/BUILD.bazel` implementing a `constexpr`-friendly 3D Cartesian vector (`rbwd::math::Vec3`) with dot product, cross product, norm, normalized direction, and SI-typed quantity support.
- Extend `engine/core/gravity.hpp` / `gravity.cpp` with `earthGravityAcceleration` returning a 3D Newtonian gravitational acceleration vector in ECI SI units (`m / s^2`) using `mp-units` quantities alongside the existing scalar helper.
- Add `engine/math/vec3_test.cpp` and expand `engine/core/gravity_test.cpp` to verify vector invariants, `mp-units` dimensional safety, and Newtonian inverse-square / radial-direction invariants.

**Out of Scope:**
- Numerical integrators (RK4 / Velocity Verlet) and two-body orbital propagators (next `physics/` change).
- Quaternion / rotation matrices and ECI <-> ECEF frame transformations.
- WebAssembly bindings or frontend unit converters.

**Third-Party Dependencies & Vendor Lock-in Assessment:**
- *Newly introduced:* `mp-units` (`2.5.0.bcr.0`, `MIT` license, permissive rank 2).
- *Vendor lock-in risk:* None (standard open-source C++20 library, pure header/CMake/Bazel compatible, no external services).

## Capabilities

### New Capabilities
- `physics/si-units-and-math`: Compile-time SI dimensional safety via `mp-units`, 3D Cartesian vector math (`Vec3`), and 3D Newtonian point-mass gravity vector in the ECI frame.

### Modified Capabilities

## Impact

- Dependencies & Governance: `MODULE.bazel`, `THIRD_PARTY_NOTICES.md`.
- Engine Math: `engine/math/vec3.hpp`, `engine/math/vec3_test.cpp`, `engine/math/BUILD.bazel`.
- Engine Core: `engine/core/gravity.hpp`, `engine/core/gravity.cpp`, `engine/core/gravity_test.cpp`, `engine/core/BUILD.bazel`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
