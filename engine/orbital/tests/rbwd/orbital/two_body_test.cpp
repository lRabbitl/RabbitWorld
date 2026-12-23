// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)
// Spec: openspec/specs/physics/gravity-and-orbital/spec.md

#include "rbwd/orbital/two_body.hpp"

#include <gtest/gtest.h>

#include <cmath>

namespace rbwd::orbital {
namespace {

static_assert(specificAngularMomentum(OrbitalState{{10.0, 0.0, 0.0}, {0.0, 5.0, 0.0}}).z == 50.0);

TEST(TwoBodyTest, SymplecticVerletAndRk4ConserveEnergyAndMomentumOverFullOrbit) {
    constexpr double k_perigeeAltM = 500'000.0;
    constexpr double k_perigeeM = rbwd::core::k_earthRadiusM + k_perigeeAltM;
    constexpr double k_eccentricity = 0.35;
    constexpr double k_semiMajorAxisM = k_perigeeM / (1.0 - k_eccentricity);
    const double vPerigeeMps =
        std::sqrt(rbwd::core::k_earthMu * (2.0 / k_perigeeM - 1.0 / k_semiMajorAxisM));
    const double periodS = keplerianPeriodS(k_semiMajorAxisM);

    const OrbitalState initial{{k_perigeeM, 0.0, 0.0}, {0.0, vPerigeeMps, 0.0}};
    const double initialEnergy = specificEnergy(initial);
    const double initialH = rbwd::math::norm(specificAngularMomentum(initial));

    OrbitalState verletState = initial;
    OrbitalState rk4State = initial;
    constexpr double k_dtS = 1.0;
    const int steps = static_cast<int>(std::llround(periodS / k_dtS));

    for (int i = 0; i < steps; ++i) {
        stepSymplecticVerlet(verletState, k_dtS);
        stepRk4(rk4State, k_dtS);
    }

    const double verletEnergyDrift =
        std::abs(specificEnergy(verletState) - initialEnergy) / std::abs(initialEnergy);
    const double rk4EnergyDrift =
        std::abs(specificEnergy(rk4State) - initialEnergy) / std::abs(initialEnergy);
    const double verletHDrift =
        std::abs(rbwd::math::norm(specificAngularMomentum(verletState)) - initialH) / initialH;

    EXPECT_LT(verletEnergyDrift, 1e-5);
    EXPECT_LT(rk4EnergyDrift, 1e-6);
    EXPECT_LT(verletHDrift, 1e-10);
    EXPECT_NEAR(rbwd::math::norm(verletState.positionM - initial.positionM), 0.0, 2.0e4);
}

}  // namespace
}  // namespace rbwd::orbital
