// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

#pragma once

#include <cmath>
#include <numbers>

namespace rbwd::orbital {

inline constexpr double k_specificKineticFactor = 0.5;
inline constexpr double k_midpointStepFactor = 0.5;
inline constexpr double k_rk4StageWeight = 2.0;
inline constexpr double k_rk4Divisor = 6.0;
inline constexpr double k_twoPi = 2.0 * std::numbers::pi;

inline rbwd::math::Vec3<double> twoBodyAcceleration(const rbwd::math::Vec3<double>& f_positionM,
                                                    double f_mu) noexcept {
    const double rSq = rbwd::math::normSquared(f_positionM);
    if (rSq <= 0.0 || f_mu <= 0.0) {
        return rbwd::math::Vec3<double>{};
    }
    const double r = std::sqrt(rSq);
    const double factor = -f_mu / (rSq * r);
    return f_positionM * factor;
}

inline double specificEnergy(const OrbitalState& f_state, double f_mu) noexcept {
    const double r = rbwd::math::norm(f_state.positionM);
    if (r <= 0.0) {
        return 0.0;
    }
    const double vSq = rbwd::math::normSquared(f_state.velocityMps);
    return k_specificKineticFactor * vSq - f_mu / r;
}

constexpr rbwd::math::Vec3<double> specificAngularMomentum(const OrbitalState& f_state) noexcept {
    return rbwd::math::cross(f_state.positionM, f_state.velocityMps);
}

inline double keplerianPeriodS(double f_semiMajorAxisM, double f_mu) noexcept {
    if (f_semiMajorAxisM <= 0.0 || f_mu <= 0.0) {
        return 0.0;
    }
    return k_twoPi * std::sqrt((f_semiMajorAxisM * f_semiMajorAxisM * f_semiMajorAxisM) / f_mu);
}

inline void stepSymplecticVerlet(OrbitalState& f_state, double f_dtS, double f_mu) noexcept {
    const auto a0 = twoBodyAcceleration(f_state.positionM, f_mu);
    const auto vHalf = f_state.velocityMps + a0 * (k_midpointStepFactor * f_dtS);
    f_state.positionM = f_state.positionM + vHalf * f_dtS;
    const auto a1 = twoBodyAcceleration(f_state.positionM, f_mu);
    f_state.velocityMps = vHalf + a1 * (k_midpointStepFactor * f_dtS);
}

inline void stepRk4(OrbitalState& f_state, double f_dtS, double f_mu) noexcept {
    const auto k1r = f_state.velocityMps;
    const auto k1v = twoBodyAcceleration(f_state.positionM, f_mu);

    const auto k2r = f_state.velocityMps + k1v * (k_midpointStepFactor * f_dtS);
    const auto k2v =
        twoBodyAcceleration(f_state.positionM + k1r * (k_midpointStepFactor * f_dtS), f_mu);

    const auto k3r = f_state.velocityMps + k2v * (k_midpointStepFactor * f_dtS);
    const auto k3v =
        twoBodyAcceleration(f_state.positionM + k2r * (k_midpointStepFactor * f_dtS), f_mu);

    const auto k4r = f_state.velocityMps + k3v * f_dtS;
    const auto k4v = twoBodyAcceleration(f_state.positionM + k3r * f_dtS, f_mu);

    const double sixthDt = f_dtS / k_rk4Divisor;
    f_state.positionM =
        f_state.positionM + (k1r + k_rk4StageWeight * k2r + k_rk4StageWeight * k3r + k4r) * sixthDt;
    f_state.velocityMps = f_state.velocityMps +
                          (k1v + k_rk4StageWeight * k2v + k_rk4StageWeight * k3v + k4v) * sixthDt;
}

}  // namespace rbwd::orbital
