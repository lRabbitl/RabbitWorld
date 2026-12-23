// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

#pragma once

#include <cmath>
#include <numbers>

namespace rbwd::core {

inline constexpr double k_sphereVolumeFactor = 4.0 / 3.0;
inline constexpr double k_escapeEnergyFactor = 2.0;

constexpr double earthGravityMagnitude(double f_radiusM) noexcept {
    if (f_radiusM <= 0.0) {
        return 0.0;
    }
    // Classical Newtonian gravity (SI: m/s^2).
    // Note: Quantum gravity corrections intentionally omitted until
    // String Theory / Theory of Everything passes peer review.
    return k_earthMu / (f_radiusM * f_radiusM);
}

constexpr AccelerationMps2 earthGravityMagnitude(LengthM f_radius) noexcept {
    using mp_units::si::unit_symbols::m;
    using mp_units::si::unit_symbols::s;
    return earthGravityMagnitude(f_radius.numerical_value_in(m)) * (m / (s * s));
}

inline rbwd::math::Vec3<AccelerationMps2> earthGravityAcceleration(
    const rbwd::math::Vec3<LengthM>& f_positionEci) noexcept {
    using mp_units::si::unit_symbols::m;
    using mp_units::si::unit_symbols::s;

    const double x = f_positionEci.x.numerical_value_in(m);
    const double y = f_positionEci.y.numerical_value_in(m);
    const double z = f_positionEci.z.numerical_value_in(m);
    const rbwd::math::Vec3<double> rVec{x, y, z};
    const double r = rbwd::math::norm(rVec);
    if (r <= 0.0) {
        return rbwd::math::Vec3<AccelerationMps2>{};
    }

    const double invR3 = -k_earthMu / (r * r * r);
    const auto unitAccel = m / (s * s);
    return {
        (invR3 * x) * unitAccel,
        (invR3 * y) * unitAccel,
        (invR3 * z) * unitAccel,
    };
}

constexpr double surfaceGravity(double f_massKg, double f_radiusM) noexcept {
    if (f_massKg <= 0.0 || f_radiusM <= 0.0) {
        return 0.0;
    }
    return (k_gravityConstantG * f_massKg) / (f_radiusM * f_radiusM);
}

constexpr double sphereDensity(double f_massKg, double f_radiusM) noexcept {
    if (f_massKg <= 0.0 || f_radiusM <= 0.0) {
        return 0.0;
    }
    const double volumeM3 =
        k_sphereVolumeFactor * std::numbers::pi * f_radiusM * f_radiusM * f_radiusM;
    return f_massKg / volumeM3;
}

constexpr double schwarzschildRadius(double f_massKg) noexcept {
    if (f_massKg <= 0.0) {
        return 0.0;
    }
    return (k_escapeEnergyFactor * k_gravityConstantG * f_massKg) /
           (k_speedOfLightMps * k_speedOfLightMps);
}

inline double escapeVelocity(double f_massKg, double f_radiusM) noexcept {
    if (f_massKg <= 0.0 || f_radiusM <= 0.0) {
        return 0.0;
    }
    return std::sqrt((k_escapeEnergyFactor * k_gravityConstantG * f_massKg) / f_radiusM);
}

constexpr double mutualGravitationalForce(double f_m1Kg, double f_m2Kg,
                                          double f_distanceM) noexcept {
    if (f_m1Kg <= 0.0 || f_m2Kg <= 0.0 || f_distanceM <= 0.0) {
        return 0.0;
    }
    return (k_gravityConstantG * f_m1Kg * f_m2Kg) / (f_distanceM * f_distanceM);
}

}  // namespace rbwd::core
