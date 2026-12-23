// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)
// Spec: openspec/specs/physics/gravity-and-orbital/spec.md

#include "rbwd/core/gravity.hpp"

#include <gtest/gtest.h>

namespace rbwd::core {
namespace {

using mp_units::si::unit_symbols::m;
using mp_units::si::unit_symbols::s;

static_assert(earthGravityMagnitude(0.0) == 0.0);
static_assert(earthGravityMagnitude(k_earthRadiusM) > 9.79 &&
              earthGravityMagnitude(k_earthRadiusM) < 9.80);
static_assert(surfaceGravity(0.0, 100.0) == 0.0);
static_assert(schwarzschildRadius(0.0) == 0.0);
static_assert(mutualGravitationalForce(10.0, 20.0, 0.0) == 0.0);

TEST(GravityTest, EarthSurfaceGravityMatchesSI) {
    const double g = earthGravityMagnitude(k_earthRadiusM);
    // Expected ~9.798 m/s^2 at equatorial radius (without J2 or centrifugal effects).
    EXPECT_NEAR(g, 9.798285, 1e-5);

    const AccelerationMps2 gTyped = earthGravityMagnitude(k_earthRadiusM * m);
    EXPECT_NEAR(gTyped.numerical_value_in(m / (s * s)), g, 1e-12);
}

TEST(GravityTest, NonPositiveRadiusReturnsZero) {
    EXPECT_DOUBLE_EQ(earthGravityMagnitude(0.0), 0.0);
    EXPECT_DOUBLE_EQ(earthGravityMagnitude(-100.0), 0.0);
    EXPECT_DOUBLE_EQ(earthGravityMagnitude(0.0 * m).numerical_value_in(m / (s * s)), 0.0);
}

TEST(GravityTest, EciGravityVectorPointsInwardAndFollowsInverseSquareLaw) {
    const rbwd::math::Vec3<LengthM> r1{k_earthRadiusM * m, 0.0 * m, 0.0 * m};
    const rbwd::math::Vec3<LengthM> r2{2.0 * k_earthRadiusM * m, 0.0 * m, 0.0 * m};

    const auto g1 = earthGravityAcceleration(r1);
    const auto g2 = earthGravityAcceleration(r2);

    const double g1x = g1.x.numerical_value_in(m / (s * s));
    const double g2x = g2.x.numerical_value_in(m / (s * s));

    EXPECT_LT(g1x, 0.0);
    EXPECT_DOUBLE_EQ(g1.y.numerical_value_in(m / (s * s)), 0.0);
    EXPECT_DOUBLE_EQ(g1.z.numerical_value_in(m / (s * s)), 0.0);
    EXPECT_NEAR(g1x / g2x, 4.0, 1e-12);

    const auto gZero = earthGravityAcceleration(rbwd::math::Vec3<LengthM>{});
    EXPECT_DOUBLE_EQ(gZero.x.numerical_value_in(m / (s * s)), 0.0);
    EXPECT_DOUBLE_EQ(gZero.y.numerical_value_in(m / (s * s)), 0.0);
    EXPECT_DOUBLE_EQ(gZero.z.numerical_value_in(m / (s * s)), 0.0);
}

TEST(GravityTest, SphericalDensitySchwarzschildAndEscapeVelocityMatchEarth) {
    constexpr double k_meanRadiusM = 6'371'000.0;
    EXPECT_NEAR(surfaceGravity(k_earthMassKg, k_meanRadiusM), 9.820, 1e-2);
    EXPECT_NEAR(sphereDensity(k_earthMassKg, k_meanRadiusM), 5513.0, 5.0);
    EXPECT_NEAR(schwarzschildRadius(k_earthMassKg), 0.00887, 1e-4);
    EXPECT_NEAR(escapeVelocity(k_earthMassKg, k_meanRadiusM), 11186.0, 5.0);
    EXPECT_DOUBLE_EQ(escapeVelocity(-1.0, k_meanRadiusM), 0.0);
}

TEST(GravityTest, MutualGravitationalForceFollowsInverseSquareLaw) {
    constexpr double k_mass1Kg = 1.0e10;
    constexpr double k_mass2Kg = 2.0e10;
    constexpr double k_nearM = 100.0;
    constexpr double k_farM = 200.0;
    const double f1 = mutualGravitationalForce(k_mass1Kg, k_mass2Kg, k_nearM);
    const double f2 = mutualGravitationalForce(k_mass1Kg, k_mass2Kg, k_farM);
    EXPECT_NEAR(f1 / f2, 4.0, 1e-12);
}

TEST(GravityTest, QuantumGravityPlaceholderIsDisabledUntilUnified) {
    EXPECT_FALSE(k_quantumGravityEnabled);
}

}  // namespace
}  // namespace rbwd::core
