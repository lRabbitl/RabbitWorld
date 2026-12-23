# Design: SI Units and 3D Vector Math

## Context

See `proposal.md` for motivation. `engine/core/gravity.hpp` currently exposes scalar `double earthGravityMagnitude(double f_radiusM)` with no `mp-units` types or 3D vector math.

## Goals / Non-Goals

**Goals:**
- Integrate `mp-units` (`2.5.0.bcr.0`) via Bazel Bzlmod cleanly with C++20 and `-Wall -Wextra -Wpedantic -Werror`.
- Provide a simple, template/quantity-compatible `rbwd::math::Vec3<T>` (defaulting to `double` or `mp-units` quantities) in `engine/math/vec3.hpp`.
- Expose 3D ECI Newtonian gravity vector using `Vec3` + SI quantities while keeping the scalar `earthGravityMagnitude(double)` smoke API intact or overloaded.

**Non-Goals:**
- Dynamic-size matrices/tensors or SIMD intrinsics (premature optimization at this stage).
- J2 oblateness or atmospheric drag models.

## Traceability

- `openspec/specs/physics/si-units-and-math/spec.md`
  - Implementation: `MODULE.bazel`, `THIRD_PARTY_NOTICES.md`, `engine/math/vec3.hpp`, `engine/math/BUILD.bazel`, `engine/core/gravity.hpp`, `engine/core/gravity.cpp`
  - Verification targets: `//engine/math:vec3_test`, `//engine/core:gravity_test`

## Decisions

1. **Templated `Vec3<T>` Supporting Both `double` and `mp-units::quantity`**:
   - *Choice:* `template <typename T = double> struct Vec3 { T x{}; T y{}; T z{}; };` with free functions `dot`, `cross`, `normSquared`, `norm`, `normalized`.
   - *Why:* Allows `Vec3<mp_units::quantity<si::metre>>` for positions and `Vec3<mp_units::quantity<si::metre / square(si::second)>>` for accelerations, so dimensional analysis works seamlessly across 3D vectors!

2. **Complexity & Code Health Assessment**:
   - *Algorithmic complexity:* Every `Vec3` operation (`+`, `-`, `*`, `dot`, `cross`, `norm`) and `earthGravityAcceleration` runs in $O(1)$ time and $O(1)$ stack space.
   - *Potential code smells / risks:* Division by zero in `normalized()` and `earthGravityAcceleration()` when $|\vec{r}| = 0$; mitigated by explicit `<= 0` guards returning a zero vector. `mp-units` template errors can be verbose; mitigated by providing clean type aliases (`PositionEci`, `AccelerationEci`, `VelocityEci`).
   - *Third-party license / lock-in trade-offs:* Adds `mp-units` (`MIT`, permissive rank 2) to `MODULE.bazel` and `THIRD_PARTY_NOTICES.md`. Zero vendor lock-in; governance check will emit a standard notice alert.

## Risks / Trade-offs

- **`mp-units` compilation under `gcc-13` (Ubuntu 24.04) with `-Werror`** → Keep `-Werror` scoped to `^engine/.*` via `--per_file_copt` in `.bazelrc` so external `mp-units` headers compile cleanly without breaking on upstream warnings.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
