// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)
// Spec: openspec/specs/physics/si-units-and-math/spec.md

#include "rbwd/math/rotation.hpp"

#include <gtest/gtest.h>

#include <cmath>

namespace {

using rbwd::math::degreesToRadians;
using rbwd::math::Mat3;
using rbwd::math::Quaternion;
using rbwd::math::rotate2D;
using rbwd::math::Vec2;
using rbwd::math::Vec3;

constexpr double k_tol = 1e-12;
constexpr double k_pitchDeg = 30.0;
constexpr double k_yawDeg = 40.0;
constexpr double k_rollDeg = 15.0;
constexpr double k_rightAngleDeg = 90.0;

TEST(RotationMathTest, Rotation2DRotatesQuarterTurn) {
    const Vec2<double> rotated =
        rotate2D(Vec2<double>{1.0, 0.0}, degreesToRadians(k_rightAngleDeg));
    EXPECT_NEAR(rotated.x, 0.0, k_tol);
    EXPECT_NEAR(rotated.y, 1.0, k_tol);
}

TEST(RotationMathTest, Mat3IsOrthogonalWithUnitDeterminant) {
    const Mat3<double> r = Mat3<double>::fromEulerXyz(
        degreesToRadians(k_rollDeg), degreesToRadians(k_pitchDeg), degreesToRadians(k_yawDeg));
    const Mat3<double> rtR = r.transposed() * r;
    const Mat3<double> eye = Mat3<double>::identity();

    EXPECT_NEAR(r.determinant(), 1.0, k_tol);
    for (std::size_t row = 0; row < 3; ++row) {
        for (std::size_t col = 0; col < 3; ++col) {
            EXPECT_NEAR(rtR.data[row][col], eye.data[row][col], k_tol);
        }
    }
}

TEST(RotationMathTest, EulerRotationOrderIsNonCommutative) {
    const double pitchRad = degreesToRadians(k_pitchDeg);
    const double yawRad = degreesToRadians(k_yawDeg);

    const Mat3<double> pitchThenYaw = Mat3<double>::rotZ(yawRad) * Mat3<double>::rotY(pitchRad);
    const Mat3<double> yawThenPitch = Mat3<double>::rotY(pitchRad) * Mat3<double>::rotZ(yawRad);

    const Vec3<double> probe{1.0, 0.5, 0.25};
    const Vec3<double> outA = pitchThenYaw * probe;
    const Vec3<double> outB = yawThenPitch * probe;

    const double diff =
        std::abs(outA.x - outB.x) + std::abs(outA.y - outB.y) + std::abs(outA.z - outB.z);
    EXPECT_GT(diff, 0.05);
}

TEST(RotationMathTest, QuaternionMatchesMat3AndPreservesUnitNorm) {
    const double rollRad = degreesToRadians(k_rollDeg);
    const double pitchRad = degreesToRadians(k_pitchDeg);
    const double yawRad = degreesToRadians(k_yawDeg);

    const Quaternion<double> q = Quaternion<double>::fromEulerXyz(rollRad, pitchRad, yawRad);
    const Mat3<double> matFromEuler = Mat3<double>::fromEulerXyz(rollRad, pitchRad, yawRad);
    const Mat3<double> matFromQuat = q.toMat3();

    EXPECT_NEAR(q.norm(), 1.0, k_tol);
    for (std::size_t row = 0; row < 3; ++row) {
        for (std::size_t col = 0; col < 3; ++col) {
            EXPECT_NEAR(matFromQuat.data[row][col], matFromEuler.data[row][col], k_tol);
        }
    }

    const Vec3<double> probe{2.0, -1.0, 0.5};
    const Vec3<double> rotatedQuat = q.rotate(probe);
    const Vec3<double> rotatedMat = matFromEuler * probe;
    EXPECT_NEAR(rotatedQuat.x, rotatedMat.x, k_tol);
    EXPECT_NEAR(rotatedQuat.y, rotatedMat.y, k_tol);
    EXPECT_NEAR(rotatedQuat.z, rotatedMat.z, k_tol);
}

TEST(RotationMathTest, QuaternionHandlesNinetyDegreePitchWithoutSingularity) {
    const Quaternion<double> qPitch90 = Quaternion<double>::fromAxisAngle(
        Vec3<double>{0.0, 1.0, 0.0}, degreesToRadians(k_rightAngleDeg));
    const Quaternion<double> qExtraYaw =
        Quaternion<double>::fromAxisAngle(Vec3<double>{0.0, 0.0, 1.0}, degreesToRadians(k_yawDeg));
    const Quaternion<double> combined = (qExtraYaw * qPitch90).normalized();

    EXPECT_NEAR(combined.norm(), 1.0, k_tol);
    EXPECT_NEAR(combined.toMat3().determinant(), 1.0, k_tol);
}

TEST(RotationMathTest, QuaternionSlerpInterpolatesMidpointAndShortestArc) {
    const Quaternion<double> qStart = Quaternion<double>::identity();
    const Quaternion<double> qEnd = Quaternion<double>::fromAxisAngle(
        Vec3<double>{0.0, 1.0, 0.0}, degreesToRadians(k_rightAngleDeg));
    const Quaternion<double> qAntipodal{-qEnd.w, -qEnd.x, -qEnd.y, -qEnd.z};

    const Quaternion<double> qMid = Quaternion<double>::slerp(qStart, qAntipodal, 0.5);
    const Quaternion<double> qExpected = Quaternion<double>::fromAxisAngle(
        Vec3<double>{0.0, 1.0, 0.0}, degreesToRadians(k_rightAngleDeg * 0.5));

    EXPECT_NEAR(qMid.norm(), 1.0, k_tol);
    EXPECT_NEAR(std::abs(qMid.w), std::abs(qExpected.w), k_tol);
    EXPECT_NEAR(std::abs(qMid.y), std::abs(qExpected.y), k_tol);
}

TEST(RotationMathTest, QuaternionSlerpHandlesNearIdenticalQuaternions) {
    const Quaternion<double> qA = Quaternion<double>::identity();
    const Quaternion<double> qB =
        Quaternion<double>::fromAxisAngle(Vec3<double>{1.0, 0.0, 0.0}, degreesToRadians(0.5));

    const Quaternion<double> qHalf = Quaternion<double>::slerp(qA, qB, 0.5);
    EXPECT_NEAR(qHalf.norm(), 1.0, k_tol);
    EXPECT_GT(qHalf.w, 0.999);
}

}  // namespace
