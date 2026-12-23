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

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
