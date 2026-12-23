// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

#pragma once

#include <cmath>
#include <type_traits>

namespace rbwd::math {

/// 3D Cartesian vector supporting both raw scalars and `mp-units` quantities.
template <typename T = double>
struct Vec3 {
    T x{};
    T y{};
    T z{};

    /// Returns the component-wise sum of two vectors.
    /// @param f_other Right-hand vector operand.
    /// @return Sum vector with preserved value/unit type.
    [[nodiscard]] constexpr Vec3 operator+(const Vec3& f_other) const noexcept;

    /// Returns the component-wise difference of two vectors.
    /// @param f_other Subtrahend vector operand.
    /// @return Difference vector with preserved value/unit type.
    [[nodiscard]] constexpr Vec3 operator-(const Vec3& f_other) const noexcept;

    /// Returns the negated vector (additive inverse).
    /// @return Vector with negated components.
    [[nodiscard]] constexpr Vec3 operator-() const noexcept;
};

/// Multiplies a 3D vector by a scalar on the right, preserving dimensional units.
/// @param f_vec Input 3D vector.
/// @param f_scalar Scalar multiplier.
/// @return Scaled 3D vector with combined dimensional type.
template <typename T, typename Scalar>
[[nodiscard]] constexpr auto operator*(const Vec3<T>& f_vec, Scalar f_scalar) noexcept;

/// Multiplies a 3D vector by a scalar on the left, preserving dimensional units.
/// @param f_scalar Scalar multiplier.
/// @param f_vec Input 3D vector.
/// @return Scaled 3D vector with combined dimensional type.
template <typename Scalar, typename T>
[[nodiscard]] constexpr auto operator*(Scalar f_scalar, const Vec3<T>& f_vec) noexcept;

/// Divides a 3D vector by a scalar, preserving dimensional units.
/// @param f_vec Input 3D vector.
/// @param f_scalar Non-zero scalar divisor.
/// @return Divided 3D vector with combined dimensional type.
template <typename T, typename Scalar>
[[nodiscard]] constexpr auto operator/(const Vec3<T>& f_vec, Scalar f_scalar) noexcept;

/// Computes the Euclidean dot product (`a . b`) of two 3D vectors.
/// Physical principle: Measures projection / work alignment between two 3D vectors.
/// @param f_lhs Left-hand 3D vector.
/// @param f_rhs Right-hand 3D vector.
/// @return Scalar inner product with combined dimensional units.
template <typename T, typename U>
[[nodiscard]] constexpr auto dot(const Vec3<T>& f_lhs, const Vec3<U>& f_rhs) noexcept;

/// Computes the 3D right-handed cross product (`f_lhs x f_rhs`).
/// Physical principle: Produces a vector orthogonal to both operands (used for angular momentum `r
/// x v` and torque `r x F`).
/// @param f_lhs Left-hand 3D vector.
/// @param f_rhs Right-hand 3D vector.
/// @return Orthogonal 3D vector with combined dimensional units.
template <typename T, typename U>
[[nodiscard]] constexpr auto cross(const Vec3<T>& f_lhs, const Vec3<U>& f_rhs) noexcept;

/// Computes the squared Euclidean norm (`|f_vec|^2 = dot(v, v)`).
/// @param f_vec Input 3D vector.
/// @return Squared magnitude (avoids `sqrt` when only `r^2` is needed).
template <typename T>
[[nodiscard]] constexpr auto normSquared(const Vec3<T>& f_vec) noexcept;

/// Computes the Euclidean norm (`|f_vec|`) for arithmetic `Vec3<T>`.
/// @param f_vec Input 3D vector with arithmetic scalar components.
/// @return Non-negative Euclidean length.
template <typename T>
    requires std::is_arithmetic_v<T>
[[nodiscard]] inline T norm(const Vec3<T>& f_vec) noexcept;

/// Computes the unit direction vector of `f_vec`, guarding zero-length vectors.
/// @param f_vec Input 3D vector with arithmetic scalar components.
/// @return Unit-length direction vector, or zero vector if `|f_vec| <= 0`.
template <typename T>
    requires std::is_arithmetic_v<T>
[[nodiscard]] inline Vec3<T> normalized(const Vec3<T>& f_vec) noexcept;

}  // namespace rbwd::math

#include "rbwd/math/vec3.inl"
