// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

#pragma once

namespace rbwd::math {

template <typename T>
constexpr Vec3<T> Vec3<T>::operator+(const Vec3& f_other) const noexcept {
    return {x + f_other.x, y + f_other.y, z + f_other.z};
}

template <typename T>
constexpr Vec3<T> Vec3<T>::operator-(const Vec3& f_other) const noexcept {
    return {x - f_other.x, y - f_other.y, z - f_other.z};
}

template <typename T>
constexpr Vec3<T> Vec3<T>::operator-() const noexcept {
    return {-x, -y, -z};
}

template <typename T, typename Scalar>
constexpr auto operator*(const Vec3<T>& f_vec, Scalar f_scalar) noexcept {
    using ResultT = decltype(f_vec.x * f_scalar);
    return Vec3<ResultT>{f_vec.x * f_scalar, f_vec.y * f_scalar, f_vec.z * f_scalar};
}

template <typename Scalar, typename T>
constexpr auto operator*(Scalar f_scalar, const Vec3<T>& f_vec) noexcept {
    return f_vec * f_scalar;
}

template <typename T, typename Scalar>
constexpr auto operator/(const Vec3<T>& f_vec, Scalar f_scalar) noexcept {
    using ResultT = decltype(f_vec.x / f_scalar);
    return Vec3<ResultT>{f_vec.x / f_scalar, f_vec.y / f_scalar, f_vec.z / f_scalar};
}

template <typename T, typename U>
constexpr auto dot(const Vec3<T>& f_lhs, const Vec3<U>& f_rhs) noexcept {
    return f_lhs.x * f_rhs.x + f_lhs.y * f_rhs.y + f_lhs.z * f_rhs.z;
}

template <typename T, typename U>
constexpr auto cross(const Vec3<T>& f_lhs, const Vec3<U>& f_rhs) noexcept {
    using ResultT = decltype(f_lhs.y * f_rhs.z - f_lhs.z * f_rhs.y);
    return Vec3<ResultT>{
        f_lhs.y * f_rhs.z - f_lhs.z * f_rhs.y,
        f_lhs.z * f_rhs.x - f_lhs.x * f_rhs.z,
        f_lhs.x * f_rhs.y - f_lhs.y * f_rhs.x,
    };
}

template <typename T>
constexpr auto normSquared(const Vec3<T>& f_vec) noexcept {
    return dot(f_vec, f_vec);
}

template <typename T>
    requires std::is_arithmetic_v<T>
inline T norm(const Vec3<T>& f_vec) noexcept {
    return std::sqrt(normSquared(f_vec));
}

template <typename T>
    requires std::is_arithmetic_v<T>
inline Vec3<T> normalized(const Vec3<T>& f_vec) noexcept {
    const T magnitude = norm(f_vec);
    if (magnitude <= T{0}) {
        return Vec3<T>{};
    }
    return f_vec / magnitude;
}

}  // namespace rbwd::math
