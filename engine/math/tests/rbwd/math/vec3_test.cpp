// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)
// Spec: openspec/specs/physics/si-units-and-math/spec.md

#include "rbwd/math/vec3.hpp"

#include <gtest/gtest.h>
#include <mp-units/systems/si.h>

namespace rbwd::math {
namespace {

using mp_units::quantity;
using mp_units::si::metre;
using mp_units::si::second;
using mp_units::si::unit_symbols::m;
using mp_units::si::unit_symbols::s;

static_assert(dot(Vec3<double>{1.0, 2.0, 3.0}, Vec3<double>{4.0, -5.0, 6.0}) == 12.0);
static_assert(normSquared(Vec3<double>{3.0, 4.0, 0.0}) == 25.0);

TEST(Vec3Test, CrossProductIsOrthogonalToOperands) {
    const Vec3<double> a{1.5, -2.0, 3.0};
    const Vec3<double> b{-4.0, 0.5, 2.5};
    const Vec3<double> c = cross(a, b);

    EXPECT_NEAR(dot(c, a), 0.0, 1e-12);
    EXPECT_NEAR(dot(c, b), 0.0, 1e-12);
}

TEST(Vec3Test, TriangleInequalityAndNormalizationHold) {
    const Vec3<double> a{3.0, 4.0, 0.0};
    const Vec3<double> b{0.0, 5.0, 12.0};

    EXPECT_DOUBLE_EQ(norm(a), 5.0);
    EXPECT_LE(norm(a + b), norm(a) + norm(b) + 1e-12);

    const Vec3<double> unitA = normalized(a);
    EXPECT_NEAR(norm(unitA), 1.0, 1e-12);
    EXPECT_DOUBLE_EQ(norm(normalized(Vec3<double>{})), 0.0);
}

TEST(Vec3Test, MpUnitsDimensionalSafetyWorksWithVec3) {
    const Vec3<quantity<metre>> displacement{3.0 * m, 4.0 * m, 0.0 * m};
    const quantity<second> dt = 2.0 * s;
    const Vec3<quantity<metre / second>> velocity = displacement / dt;

    EXPECT_DOUBLE_EQ(velocity.x.numerical_value_in(m / s), 1.5);
    EXPECT_DOUBLE_EQ(velocity.y.numerical_value_in(m / s), 2.0);
    EXPECT_DOUBLE_EQ(velocity.z.numerical_value_in(m / s), 0.0);
}

}  // namespace
}  // namespace rbwd::math
