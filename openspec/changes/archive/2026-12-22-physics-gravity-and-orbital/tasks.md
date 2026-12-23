# Tasks

## 1. Extend `engine/core` Gravity & Black-Hole Helpers

- [x] 1.1 Add `kGravityConstantG`, `kSpeedOfLightMps`, `surfaceGravity`, `sphereDensity`, `schwarzschildRadius`, `escapeVelocity`, and `mutualGravitationalForce` to `engine/core/include/rbwd/core/gravity.hpp` and `gravity.inl` (`constexpr`/zero-alloc, `///` docs)
- [x] 1.2 Add unit and `static_assert` compile-time tests in `engine/core/tests/rbwd/core/gravity_test.cpp`

## 2. Create `engine/orbital` Two-Body Propagator & Integrators

- [x] 2.1 Create `engine/orbital/include/rbwd/orbital/two_body.hpp`, `two_body.inl`, and `engine/orbital/BUILD.bazel` implementing `OrbitalState`, `specificEnergy`, `specificAngularMomentum`, `keplerianPeriodS`, `stepSymplecticVerlet`, and `stepRk4`
- [x] 2.2 Create `engine/orbital/tests/rbwd/orbital/two_body_test.cpp` (referencing `// Spec: openspec/specs/physics/gravity-and-orbital/spec.md`) verifying elliptical orbit energy/angular-momentum conservation and Keplerian period

## 3. Verification

- [x] 3.1 Run `docker compose run --rm dev bazel test //...`, `python3 tools/governance/src/rbwd/governance/check_governance.py --root .`, and `python3 tools/dev/src/rbwd/dev/check_docs.py --root .`

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
