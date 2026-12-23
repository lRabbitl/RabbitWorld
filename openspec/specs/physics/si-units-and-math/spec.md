# si-units-and-math Specification

## Purpose

Provides compile-time SI unit safety via `mp-units`, a 3D Cartesian vector library (`rbwd::math::Vec3`), and 3D Newtonian point-mass Earth gravitational acceleration in the Earth-Centered Inertial (ECI) frame.

## Requirements

### Requirement: Compile-Time SI Unit Safety
The `engine/` library SHALL use `mp-units` SI quantities (`m`, `s`, `m / s`, `m / s^2`) so incompatible physical dimensions fail to compile.

#### Scenario: Computing SI gravitational acceleration with mp-units quantities
- **WHEN** `earthGravityMagnitude` or `earthGravityAcceleration` is evaluated with SI length quantities (`mp_units::si::metre`)
- **THEN** the return value carries SI acceleration units (`m / s^2`) and dimensional mismatches are rejected at compile time

### Requirement: 3D Cartesian Vector Algebra and Invariants
`rbwd::math::Vec3` SHALL support addition, subtraction, scalar multiplication/division, dot product, cross product, Euclidean norm, and normalization in 3D Cartesian coordinates.

#### Scenario: Verifying vector algebra invariants
- **WHEN** unit tests evaluate `Vec3` operations on arbitrary and orthogonal basis vectors
- **THEN** cross products are orthogonal to both operands (`dot(a x b, a) == 0`), norms satisfy the triangle inequality, and `normalized()` produces unit length (or zero vector for zero input)

### Requirement: 3D Newtonian Gravity Vector in ECI Frame
`rbwd::core::earthGravityAcceleration` SHALL compute the 3D Newtonian point-mass gravitational acceleration vector $\vec{g}(\vec{r}) = -\frac{\mu_\oplus}{|\vec{r}|^3}\vec{r}$ in the ECI frame (`m / s^2`), returning the zero vector when $|\vec{r}| \le 0$.

#### Scenario: Validating radial direction and inverse-square magnitude
- **WHEN** `earthGravityAcceleration` is evaluated at an ECI position vector $\vec{r}$ with $|\vec{r}| = R_\oplus$ and $|\vec{r}| = 2 R_\oplus$
- **THEN** the acceleration vector points strictly opposite to $\vec{r}$ (`dot(g, r) < 0`) and its magnitude decreases by a factor of 4 at $2 R_\oplus$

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
