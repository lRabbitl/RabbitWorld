// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

#pragma once

#include <mp-units/systems/si.h>

#include "rbwd/math/vec3.hpp"

namespace rbwd::core {

/// Universal Newtonian gravitational constant (m^3 / (kg * s^2)).
inline constexpr double k_gravityConstantG = 6.67430e-11;

/// Speed of light in vacuum in SI units (m / s).
inline constexpr double k_speedOfLightMps = 299'792'458.0;

/// Standard Earth gravitational parameter (mu = G * M_earth) in SI units (m^3 / s^2).
inline constexpr double k_earthMu = 3.986004418e14;

/// Mean Earth equatorial radius in SI units (m).
inline constexpr double k_earthRadiusM = 6'378'137.0;

/// Standard Earth mass in SI units (kg).
inline constexpr double k_earthMassKg = 5.9722e24;

/// SI length quantity (metres).
using LengthM = mp_units::quantity<mp_units::si::metre>;

/// SI acceleration quantity (metres per second squared).
using AccelerationMps2 =
    mp_units::quantity<mp_units::si::metre / mp_units::square(mp_units::si::second)>;

/// Computes Newtonian point-mass gravitational acceleration magnitude (m / s^2).
/// Physical principle: Newton's inverse-square law (g = mu / r^2) treats a spherically
/// symmetric mass as concentrated at its center for all external radii (Shell Theorem).
/// @param f_radiusM Radial distance from Earth's center in SI metres (m); <= 0 guards singularity.
/// @return Scalar gravitational acceleration magnitude in m / s^2 (0.0 if `f_radiusM <= 0.0`).
[[nodiscard]] constexpr double earthGravityMagnitude(double f_radiusM) noexcept;

/// Computes SI-typed Newtonian gravitational acceleration magnitude using `mp-units`.
/// Physical principle: Same inverse-square law as `earthGravityMagnitude(double)`,
/// enforcing dimensional safety at compile time.
/// @param f_radius Radial distance from Earth's center as an SI `LengthM` quantity.
/// @return SI `AccelerationMps2` magnitude (0 m/s^2 if `f_radius <= 0 m`).
[[nodiscard]] constexpr AccelerationMps2 earthGravityMagnitude(LengthM f_radius) noexcept;

/// Computes 3D Newtonian point-mass gravitational acceleration vector in ECI.
/// Physical principle: Gravity acts strictly inward along the position vector
/// (`g(r) = -(mu / |r|^3) * r`), conserving angular momentum as a central force.
/// @param f_positionEci 3D position vector in the Earth-Centered Inertial (ECI) frame (m).
/// @return 3D SI acceleration vector (`m / s^2`) pointing toward Earth's center (zero if `|r| <=
/// 0`).
[[nodiscard]] inline rbwd::math::Vec3<AccelerationMps2> earthGravityAcceleration(
    const rbwd::math::Vec3<LengthM>& f_positionEci) noexcept;

/// Computes surface gravitational acceleration for a uniform sphere (`g = G * M / R^2`).
/// Physical principle: By Newton's Shell Theorem, surface gravity depends on both total
/// mass and inverse-squared radius, so compressing mass increases surface gravity.
/// @param f_massKg Total spherical body mass in kilograms (kg).
/// @param f_radiusM Body surface radius in metres (m).
/// @return Surface gravitational acceleration in m / s^2 (0.0 if either input is <= 0.0).
[[nodiscard]] constexpr double surfaceGravity(double f_massKg, double f_radiusM) noexcept;

/// Computes uniform volumetric mass density of a sphere (`rho = M / ((4/3) * pi * R^3)`).
/// Physical principle: Volume scales cubically with radius, so halving radius increases
/// density by a factor of 8 for fixed mass.
/// @param f_massKg Total spherical body mass in kilograms (kg).
/// @param f_radiusM Body radius in metres (m).
/// @return Uniform density in kg / m^3 (0.0 if either input is <= 0.0).
[[nodiscard]] constexpr double sphereDensity(double f_massKg, double f_radiusM) noexcept;

/// Computes the Schwarzschild event-horizon radius (`Rs = 2 * G * M / c^2`).
/// Physical principle: Radius at which Newtonian escape velocity reaches the speed of light `c`,
/// forming a black hole horizon beyond which no light or matter can escape.
/// @param f_massKg Total mass in kilograms (kg).
/// @return Schwarzschild radius in metres (0.0 if `f_massKg <= 0.0`).
[[nodiscard]] constexpr double schwarzschildRadius(double f_massKg) noexcept;

/// Computes Newtonian escape velocity (`v_esc = sqrt(2 * G * M / R)`).
/// Physical principle: Minimum speed where kinetic energy (`v^2 / 2`) equals gravitational
/// potential depth (`G * M / R`), yielding zero total mechanical energy at infinity.
/// @param f_massKg Attracting body mass in kilograms (kg).
/// @param f_radiusM Radial distance from body center in metres (m).
/// @return Escape speed in m / s (0.0 if either input is <= 0.0).
[[nodiscard]] inline double escapeVelocity(double f_massKg, double f_radiusM) noexcept;

/// Computes mutual Newtonian attraction force magnitude (`F = G * m1 * m2 / r^2`).
/// Physical principle: Newton's Third Law guarantees both bodies experience equal and
/// opposite force magnitudes along their line of centers (`F12 = F21`).
/// @param f_m1Kg Mass of the first body in kilograms (kg).
/// @param f_m2Kg Mass of the second body in kilograms (kg).
/// @param f_distanceM Center-to-center separation distance in metres (m).
/// @return Mutual attraction force magnitude in Newtons (0.0 if any input is <= 0.0).
[[nodiscard]] constexpr double mutualGravitationalForce(double f_m1Kg, double f_m2Kg,
                                                        double f_distanceM) noexcept;

/// Placeholder for Quantum Gravity / Grand Unification corrections.
/// TODO(humanity): Move to a dedicated `physics/quantum_unification` package
/// once we actually understand String Theory or a Theory of Everything.
inline constexpr bool k_quantumGravityEnabled = false;

}  // namespace rbwd::core

#include "rbwd/core/gravity.inl"
