// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

#pragma once

#include <array>
#include <cmath>
#include <numbers>

#include "rbwd/math/vec3.hpp"

namespace rbwd::math {

/// Degrees-to-radians conversion factor (pi / 180).
inline constexpr double k_degToRadFactor = std::numbers::pi_v<double> / 180.0;

/// Half-angle multiplier (0.5) used in quaternion exponential maps.
inline constexpr double k_halfAngleFactor = 0.5;

/// Double-product multiplier (2.0) used in quaternion-to-matrix conversion.
inline constexpr double k_quatMatrixDoubleFactor = 2.0;

/// Dot-product threshold above which SLERP falls back to normalized linear interpolation.
inline constexpr double k_slerpDotThreshold = 0.9995;

/// 2D Cartesian point or displacement vector.
template <typename T = double>
struct Vec2 {
    T x{};
    T y{};
};

/// 3x3 row-major rotation matrix backed by fixed-size `std::array` (zero heap allocation).
template <typename T = double>
struct Mat3 {
    std::array<std::array<T, 3>, 3> data{};

    /// Returns the 3x3 identity matrix representing zero rotation.
    /// @return Identity 3x3 matrix.
    [[nodiscard]] static constexpr Mat3 identity() noexcept;

    /// Builds an elementary rotation matrix around the +X (roll) axis.
    /// Physical principle: Right-handed rotation preserving X while rotating Y toward Z.
    /// @param f_angleRad Roll angle in radians.
    /// @return Orthogonal 3x3 rotation matrix around X.
    [[nodiscard]] static Mat3 rotX(T f_angleRad) noexcept;

    /// Builds an elementary rotation matrix around the +Y (pitch) axis.
    /// Physical principle: Right-handed rotation preserving Y while rotating Z toward X.
    /// @param f_angleRad Pitch angle in radians.
    /// @return Orthogonal 3x3 rotation matrix around Y.
    [[nodiscard]] static Mat3 rotY(T f_angleRad) noexcept;

    /// Builds an elementary rotation matrix around the +Z (yaw) axis.
    /// Physical principle: Right-handed rotation preserving Z while rotating X toward Y.
    /// @param f_angleRad Yaw angle in radians.
    /// @return Orthogonal 3x3 rotation matrix around Z.
    [[nodiscard]] static Mat3 rotZ(T f_angleRad) noexcept;

    /// Composes intrinsic/extrinsic Euler rotations applied in X -> Y -> Z order (R = Rz * Ry *
    /// Rx). Physical principle: Matrix multiplication is non-commutative, so rotation order changes
    /// final attitude.
    /// @param f_rollRad Rotation around X in radians.
    /// @param f_pitchRad Rotation around Y in radians.
    /// @param f_yawRad Rotation around Z in radians.
    /// @return Combined 3x3 orthogonal rotation matrix.
    [[nodiscard]] static Mat3 fromEulerXyz(T f_rollRad, T f_pitchRad, T f_yawRad) noexcept;

    /// Composes Euler rotations applied in Z -> Y -> X order (R = Rx * Ry * Rz).
    /// Physical principle: Reversed multiplication order demonstrates non-commutativity vs
    /// `fromEulerXyz`.
    /// @param f_rollRad Rotation around X in radians.
    /// @param f_pitchRad Rotation around Y in radians.
    /// @param f_yawRad Rotation around Z in radians.
    /// @return Combined 3x3 orthogonal rotation matrix.
    [[nodiscard]] static Mat3 fromEulerZyx(T f_rollRad, T f_pitchRad, T f_yawRad) noexcept;

    /// Computes the transpose R^T (equal to R^-1 for orthogonal rotation matrices).
    /// @return Transposed 3x3 matrix.
    [[nodiscard]] constexpr Mat3 transposed() const noexcept;

    /// Computes the determinant of the 3x3 matrix (equal to +1 for proper rotations).
    /// @return Scalar determinant value.
    [[nodiscard]] constexpr T determinant() const noexcept;

    /// Multiplies this 3x3 matrix by another 3x3 matrix (R_out = (*this) * f_other).
    /// @param f_other Right-hand 3x3 matrix operand.
    /// @return Composed 3x3 matrix product.
    [[nodiscard]] constexpr Mat3 operator*(const Mat3& f_other) const noexcept;

    /// Transforms a 3D vector by this 3x3 matrix (v_out = (*this) * f_vec).
    /// @param f_vec Input 3D column vector.
    /// @return Rotated 3D vector.
    [[nodiscard]] constexpr Vec3<T> operator*(const Vec3<T>& f_vec) const noexcept;
};

/// Unit quaternion representing singularity-free 3D orientation (w + xi + yj + zk).
template <typename T = double>
struct Quaternion {
    T w{1};
    T x{0};
    T y{0};
    T z{0};

    /// Returns the identity quaternion representing zero rotation.
    /// @return Identity unit quaternion (1, 0, 0, 0).
    [[nodiscard]] static constexpr Quaternion identity() noexcept;

    /// Constructs a unit quaternion from a rotation axis and angle.
    /// Physical principle: Euler's rotation theorem encodes any 3D rotation as cos(theta/2) +
    /// u*sin(theta/2).
    /// @param f_axis Direction vector of the rotation axis (normalized internally).
    /// @param f_angleRad Rotation angle in radians.
    /// @return Unit quaternion representing the axis-angle rotation.
    [[nodiscard]] static Quaternion fromAxisAngle(const Vec3<T>& f_axis, T f_angleRad) noexcept;

    /// Constructs a unit quaternion from X -> Y -> Z Euler angles without gimbal-lock singularity.
    /// @param f_rollRad Rotation around X in radians.
    /// @param f_pitchRad Rotation around Y in radians.
    /// @param f_yawRad Rotation around Z in radians.
    /// @return Unit quaternion equivalent to `Mat3::fromEulerXyz`.
    [[nodiscard]] static Quaternion fromEulerXyz(T f_rollRad, T f_pitchRad, T f_yawRad) noexcept;

    /// Computes the Euclidean norm |q| = sqrt(w^2 + x^2 + y^2 + z^2).
    /// @return Scalar quaternion norm.
    [[nodiscard]] T norm() const noexcept;

    /// Returns a unit-length copy of this quaternion (falls back to identity if norm <= 0).
    /// @return Normalized unit quaternion.
    [[nodiscard]] Quaternion normalized() const noexcept;

    /// Computes the Hamilton product (*this) * f_other composing two 3D rotations.
    /// Physical principle: Quaternion multiplication composes rotations in 4D without Euler gimbal
    /// lock.
    /// @param f_other Right-hand quaternion operand.
    /// @return Composed quaternion product.
    [[nodiscard]] constexpr Quaternion operator*(const Quaternion& f_other) const noexcept;

    /// Rotates a 3D vector using sandwich conjugation q * v * q^-1.
    /// @param f_vec Input 3D vector.
    /// @return Rotated 3D vector.
    [[nodiscard]] Vec3<T> rotate(const Vec3<T>& f_vec) const noexcept;

    /// Converts this unit quaternion to an equivalent 3x3 orthogonal rotation matrix.
    /// @return Equivalent 3x3 rotation matrix.
    [[nodiscard]] Mat3<T> toMat3() const noexcept;

    /// Computes shortest-path spherical linear interpolation (SLERP) between two quaternions on
    /// S^3. Physical principle: Follows a constant-angular-velocity geodesic arc without Euler
    /// wobble.
    /// @param f_a Start orientation quaternion.
    /// @param f_b End orientation quaternion.
    /// @param f_t Interpolation parameter clamped to [0, 1].
    /// @return Interpolated unit quaternion.
    [[nodiscard]] static Quaternion slerp(const Quaternion& f_a, const Quaternion& f_b,
                                          T f_t) noexcept;
};

/// Converts an angle from degrees to radians.
/// @param f_degrees Angle in degrees.
/// @return Angle in radians.
[[nodiscard]] constexpr double degreesToRadians(double f_degrees) noexcept;

/// Rotates a 2D point counter-clockwise around the origin by `f_angleRad`.
/// Physical principle: Applies the 2x2 orthogonal rotation matrix [cos -sin; sin cos].
/// @param f_point Input 2D coordinates (x, y).
/// @param f_angleRad Counter-clockwise rotation angle in radians.
/// @return Rotated 2D coordinates.
template <typename T>
[[nodiscard]] Vec2<T> rotate2D(const Vec2<T>& f_point, T f_angleRad) noexcept;

}  // namespace rbwd::math

#include "rbwd/math/rotation.inl"
