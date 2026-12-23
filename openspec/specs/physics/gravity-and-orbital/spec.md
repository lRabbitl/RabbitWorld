# gravity-and-orbital Specification

## Purpose

Provides pure C++20, zero-allocation SI implementations of spherical gravity, density, Schwarzschild radius, escape velocity, mutual attraction, and two-body orbital integration (Symplectic Velocity Verlet and RK4) in the Earth-Centered Inertial (ECI) frame.

## Requirements

### Requirement: Spherical Gravity, Density, Schwarzschild, and Mutual Attraction
`rbwd::core` SHALL provide SI functions `surfaceGravity`, `sphereDensity`, `schwarzschildRadius`, `escapeVelocity`, and `mutualGravitationalForce` in `.hpp`/`.inl` files with zero dynamic memory allocation and non-positive input guards.

#### Scenario: Verifying Earth surface gravity, Schwarzschild radius, and mutual attraction
- **WHEN** `surfaceGravity`, `sphereDensity`, `schwarzschildRadius`, `escapeVelocity`, and `mutualGravitationalForce` are evaluated for Earth (`M = 5.9722e24 kg`, `R = 6.371e6 m`)
- **THEN** `surfaceGravity` matches `~9.82 m/s^2`, `schwarzschildRadius` matches `~8.87 mm`, `escapeVelocity` matches `~11.186 km/s`, and non-positive inputs return `0.0`

### Requirement: Two-Body Symplectic and RK4 Orbital Integrators in ECI
`rbwd::orbital` SHALL implement `stepSymplecticVerlet` and `stepRk4` over `OrbitalState` (`positionM`, `velocityMps` in ECI SI units) with zero heap allocation, alongside `specificEnergy` and `specificAngularMomentum`.

#### Scenario: Conserving energy and angular momentum over an elliptical orbit
- **WHEN** an elliptical Earth orbit (`e = 0.35`, perigee altitude `500 km`) is integrated for one full Keplerian period (`T = 2*pi*sqrt(a^3/mu)`) using `stepSymplecticVerlet` or `stepRk4` with `f_dtS = 1.0 s`
- **THEN** relative drift in `specificEnergy` and `|specificAngularMomentum|` stays below `1e-5` and simulated position returns near perigee within tolerance

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
