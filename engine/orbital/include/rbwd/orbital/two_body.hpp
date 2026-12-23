// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

#pragma once

#include "rbwd/core/gravity.hpp"
#include "rbwd/math/vec3.hpp"

namespace rbwd::orbital {

/// ECI two-body orbital state in SI units (`m` and `m / s`).
struct OrbitalState {
    rbwd::math::Vec3<double> positionM{};
    rbwd::math::Vec3<double> velocityMps{};
};

/// Computes two-body Newtonian acceleration (`m / s^2`) in ECI at `f_positionM`.
/// Physical principle: Inverse-square central gravity (`a = -(mu / |r|^3) * r`),
/// assuming point-mass two-body dynamics without perturbations.
/// @param f_positionM ECI position vector in metres (m).
/// @param f_mu Gravitational parameter (`G * M`) in `m^3 / s^2` (defaults to Earth).
/// @return Acceleration vector in `m / s^2` (zero vector if `|r| <= 0` or `f_mu <= 0`).
[[nodiscard]] inline rbwd::math::Vec3<double> twoBodyAcceleration(
    const rbwd::math::Vec3<double>& f_positionM, double f_mu = rbwd::core::k_earthMu) noexcept;

/// Computes specific mechanical orbital energy (`eps = v^2 / 2 - mu / r`, Vis-Viva invariant).
/// Physical principle: In conservative two-body motion, total specific energy is constant;
/// `eps < 0` indicates a bound elliptical orbit, `eps == 0` parabolic, `eps > 0` hyperbolic.
/// @param f_state Current ECI orbital position (`m`) and velocity (`m / s`).
/// @param f_mu Gravitational parameter (`G * M`) in `m^3 / s^2`.
/// @return Specific mechanical energy in `J / kg` (0.0 if `|r| <= 0`).
[[nodiscard]] inline double specificEnergy(const OrbitalState& f_state,
                                           double f_mu = rbwd::core::k_earthMu) noexcept;

/// Computes specific angular momentum vector (`h = r x v`) in ECI.
/// Physical principle: Because gravity is a central force (`r x a == 0`), angular momentum
/// is conserved and keeps the orbit confined to a fixed orbital plane.
/// @param f_state Current ECI orbital position (`m`) and velocity (`m / s`).
/// @return Specific angular momentum vector in `m^2 / s`.
[[nodiscard]] constexpr rbwd::math::Vec3<double> specificAngularMomentum(
    const OrbitalState& f_state) noexcept;

/// Computes analytical Keplerian orbital period (`T = 2 * pi * sqrt(a^3 / mu)`).
/// Physical principle: Kepler's Third Law relates orbital period strictly to semi-major axis `a`.
/// @param f_semiMajorAxisM Semi-major axis `a` in metres (m).
/// @param f_mu Gravitational parameter (`G * M`) in `m^3 / s^2`.
/// @return Orbital period in seconds (0.0 if either input is <= 0.0).
[[nodiscard]] inline double keplerianPeriodS(double f_semiMajorAxisM,
                                             double f_mu = rbwd::core::k_earthMu) noexcept;

/// Advances `f_state` by `f_dtS` using a 2nd-order symplectic Velocity Verlet step.
/// Physical principle: Symplectic integration preserves phase-space volume and bounds
/// long-term orbital energy error without secular energy drift.
/// @param f_state In-out ECI orbital state updated in place (`m`, `m / s`).
/// @param f_dtS Fixed integration time step in seconds (s).
/// @param f_mu Gravitational parameter (`G * M`) in `m^3 / s^2`.
inline void stepSymplecticVerlet(OrbitalState& f_state, double f_dtS,
                                 double f_mu = rbwd::core::k_earthMu) noexcept;

/// Advances `f_state` by `f_dtS` using a 4th-order Runge-Kutta (RK4) step.
/// Physical principle: Evaluates four slope stages across `[t, t + dt]` for `O(dt^4)`
/// local accuracy on smooth trajectories.
/// @param f_state In-out ECI orbital state updated in place (`m`, `m / s`).
/// @param f_dtS Fixed integration time step in seconds (s).
/// @param f_mu Gravitational parameter (`G * M`) in `m^3 / s^2`.
inline void stepRk4(OrbitalState& f_state, double f_dtS,
                    double f_mu = rbwd::core::k_earthMu) noexcept;

}  // namespace rbwd::orbital

#include "rbwd/orbital/two_body.inl"
