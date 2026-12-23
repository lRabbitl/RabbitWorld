# Delta Spec: physics/si-units-and-math

## ADDED Requirements

### Requirement: Zero-Allocation 2D and 3D Rotation Algebra (`Mat3`, `Quaternion`, `rotate2D`)
`rbwd::math` SHALL provide `Mat3<T>` (`std::array<std::array<T, 3>, 3>`), `Quaternion<T>` (`w, x, y, z`), and `rotate2D` in `engine/math/include/rbwd/math/rotation.hpp` and `rotation.inl` using C++20 STL (`<array>`, `<cmath>`, `<numbers>`) with zero dynamic heap allocation, `k_camelCase` constants, and `@param`/`@return` + physical-principle docblocks.

#### Scenario: Verifying 3D rotation matrix orthogonality and non-commutativity
- **WHEN** `Mat3<double>::fromEulerXyz` or `Mat3<double>::fromEulerZyx` is evaluated for arbitrary angles (such as `30 deg` pitch and `40 deg` yaw)
- **THEN** $R^T R = I$ and $\det(R) = 1$ within numerical tolerance (`1e-12`), and composing pitch-then-yaw differs from yaw-then-pitch ($R_y R_x \neq R_x R_y$)

#### Scenario: Verifying quaternion unit-norm preservation and matrix equivalence
- **WHEN** `Quaternion<double>::fromAxisAngle` or `fromEulerXyz` is normalized, composed via Hamilton product, and converted via `toMat3()`
- **THEN** $|q| = 1$, `q.rotate(v)` matches `q.toMat3() * v` within `1e-12`, and unit quaternions remain singularity-free at `±90 deg` pitch (no gimbal lock)

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
