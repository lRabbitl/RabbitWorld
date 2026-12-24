// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

#pragma once

namespace rbwd::math {

template <typename T>
constexpr Mat3<T> Mat3<T>::identity() noexcept {
    return Mat3<T>{{{
        {{T{1}, T{0}, T{0}}},
        {{T{0}, T{1}, T{0}}},
        {{T{0}, T{0}, T{1}}},
    }}};
}

template <typename T>
Mat3<T> Mat3<T>::rotX(T f_angleRad) noexcept {
    const T c = std::cos(f_angleRad);
    const T s = std::sin(f_angleRad);
    return Mat3<T>{{{
        {{T{1}, T{0}, T{0}}},
        {{T{0}, c, -s}},
        {{T{0}, s, c}},
    }}};
}

template <typename T>
Mat3<T> Mat3<T>::rotY(T f_angleRad) noexcept {
    const T c = std::cos(f_angleRad);
    const T s = std::sin(f_angleRad);
    return Mat3<T>{{{
        {{c, T{0}, s}},
        {{T{0}, T{1}, T{0}}},
        {{-s, T{0}, c}},
    }}};
}

template <typename T>
Mat3<T> Mat3<T>::rotZ(T f_angleRad) noexcept {
    const T c = std::cos(f_angleRad);
    const T s = std::sin(f_angleRad);
    return Mat3<T>{{{
        {{c, -s, T{0}}},
        {{s, c, T{0}}},
        {{T{0}, T{0}, T{1}}},
    }}};
}

template <typename T>
Mat3<T> Mat3<T>::fromEulerXyz(T f_rollRad, T f_pitchRad, T f_yawRad) noexcept {
    return rotZ(f_yawRad) * rotY(f_pitchRad) * rotX(f_rollRad);
}

template <typename T>
Mat3<T> Mat3<T>::fromEulerZyx(T f_rollRad, T f_pitchRad, T f_yawRad) noexcept {
    return rotX(f_rollRad) * rotY(f_pitchRad) * rotZ(f_yawRad);
}

template <typename T>
constexpr Mat3<T> Mat3<T>::transposed() const noexcept {
    return Mat3<T>{{{
        {{data[0][0], data[1][0], data[2][0]}},
        {{data[0][1], data[1][1], data[2][1]}},
        {{data[0][2], data[1][2], data[2][2]}},
    }}};
}

template <typename T>
constexpr T Mat3<T>::determinant() const noexcept {
    return data[0][0] * (data[1][1] * data[2][2] - data[1][2] * data[2][1]) -
           data[0][1] * (data[1][0] * data[2][2] - data[1][2] * data[2][0]) +
           data[0][2] * (data[1][0] * data[2][1] - data[1][1] * data[2][0]);
}

template <typename T>
constexpr Mat3<T> Mat3<T>::operator*(const Mat3<T>& f_other) const noexcept {
    Mat3<T> result{};
    for (std::size_t r = 0; r < 3; ++r) {
        for (std::size_t c = 0; c < 3; ++c) {
            result.data[r][c] = data[r][0] * f_other.data[0][c] + data[r][1] * f_other.data[1][c] +
                                data[r][2] * f_other.data[2][c];
        }
    }
    return result;
}

template <typename T>
constexpr Vec3<T> Mat3<T>::operator*(const Vec3<T>& f_vec) const noexcept {
    return Vec3<T>{
        data[0][0] * f_vec.x + data[0][1] * f_vec.y + data[0][2] * f_vec.z,
        data[1][0] * f_vec.x + data[1][1] * f_vec.y + data[1][2] * f_vec.z,
        data[2][0] * f_vec.x + data[2][1] * f_vec.y + data[2][2] * f_vec.z,
    };
}

template <typename T>
constexpr Quaternion<T> Quaternion<T>::identity() noexcept {
    return Quaternion<T>{T{1}, T{0}, T{0}, T{0}};
}

template <typename T>
Quaternion<T> Quaternion<T>::fromAxisAngle(const Vec3<T>& f_axis, T f_angleRad) noexcept {
    const Vec3<T> unitAxis = rbwd::math::normalized(f_axis);
    const T axisLen = rbwd::math::norm(unitAxis);
    if (axisLen <= T{0}) {
        return identity();
    }
    const T halfAngle = f_angleRad * static_cast<T>(k_halfAngleFactor);
    const T sinHalf = std::sin(halfAngle);
    return Quaternion<T>{
        std::cos(halfAngle),
        unitAxis.x * sinHalf,
        unitAxis.y * sinHalf,
        unitAxis.z * sinHalf,
    };
}

template <typename T>
Quaternion<T> Quaternion<T>::fromEulerXyz(T f_rollRad, T f_pitchRad, T f_yawRad) noexcept {
    const Quaternion<T> qx = fromAxisAngle(Vec3<T>{T{1}, T{0}, T{0}}, f_rollRad);
    const Quaternion<T> qy = fromAxisAngle(Vec3<T>{T{0}, T{1}, T{0}}, f_pitchRad);
    const Quaternion<T> qz = fromAxisAngle(Vec3<T>{T{0}, T{0}, T{1}}, f_yawRad);
    return (qz * qy * qx).normalized();
}

template <typename T>
T Quaternion<T>::norm() const noexcept {
    return std::sqrt(w * w + x * x + y * y + z * z);
}

template <typename T>
Quaternion<T> Quaternion<T>::normalized() const noexcept {
    const T len = norm();
    if (len <= T{0}) {
        return identity();
    }
    const T invLen = T{1} / len;
    return Quaternion<T>{w * invLen, x * invLen, y * invLen, z * invLen};
}

template <typename T>
constexpr Quaternion<T> Quaternion<T>::operator*(const Quaternion<T>& f_other) const noexcept {
    return Quaternion<T>{
        w * f_other.w - x * f_other.x - y * f_other.y - z * f_other.z,
        w * f_other.x + x * f_other.w + y * f_other.z - z * f_other.y,
        w * f_other.y - x * f_other.z + y * f_other.w + z * f_other.x,
        w * f_other.z + x * f_other.y - y * f_other.x + z * f_other.w,
    };
}

template <typename T>
Vec3<T> Quaternion<T>::rotate(const Vec3<T>& f_vec) const noexcept {
    const Quaternion<T> unitQ = normalized();
    return unitQ.toMat3() * f_vec;
}

template <typename T>
Mat3<T> Quaternion<T>::toMat3() const noexcept {
    const Quaternion<T> q = normalized();
    const T kTwo = static_cast<T>(k_quatMatrixDoubleFactor);
    const T xx = q.x * q.x;
    const T yy = q.y * q.y;
    const T zz = q.z * q.z;
    const T xy = q.x * q.y;
    const T xz = q.x * q.z;
    const T yz = q.y * q.z;
    const T wx = q.w * q.x;
    const T wy = q.w * q.y;
    const T wz = q.w * q.z;

    return Mat3<T>{{{
        {{T{1} - kTwo * (yy + zz), kTwo * (xy - wz), kTwo * (xz + wy)}},
        {{kTwo * (xy + wz), T{1} - kTwo * (xx + zz), kTwo * (yz - wx)}},
        {{kTwo * (xz - wy), kTwo * (yz + wx), T{1} - kTwo * (xx + yy)}},
    }}};
}

template <typename T>
Quaternion<T> Quaternion<T>::slerp(const Quaternion<T>& f_a, const Quaternion<T>& f_b,
                                   T f_t) noexcept {
    const T clampedT = f_t < T{0} ? T{0} : (f_t > T{1} ? T{1} : f_t);
    const Quaternion<T> qa = f_a.normalized();
    Quaternion<T> qb = f_b.normalized();

    T dot = qa.w * qb.w + qa.x * qb.x + qa.y * qb.y + qa.z * qb.z;
    if (dot < T{0}) {
        qb = Quaternion<T>{-qb.w, -qb.x, -qb.y, -qb.z};
        dot = -dot;
    }

    if (dot > static_cast<T>(k_slerpDotThreshold)) {
        return Quaternion<T>{
            qa.w + clampedT * (qb.w - qa.w),
            qa.x + clampedT * (qb.x - qa.x),
            qa.y + clampedT * (qb.y - qa.y),
            qa.z + clampedT * (qb.z - qa.z),
        }
            .normalized();
    }

    const T safeDot = dot > T{1} ? T{1} : dot;
    const T theta0 = std::acos(safeDot);
    const T sinTheta0 = std::sin(theta0);
    const T theta = theta0 * clampedT;
    const T s0 = std::sin(theta0 - theta) / sinTheta0;
    const T s1 = std::sin(theta) / sinTheta0;

    return Quaternion<T>{
        s0 * qa.w + s1 * qb.w,
        s0 * qa.x + s1 * qb.x,
        s0 * qa.y + s1 * qb.y,
        s0 * qa.z + s1 * qb.z,
    }
        .normalized();
}

constexpr double degreesToRadians(double f_degrees) noexcept {
    return f_degrees * k_degToRadFactor;
}

template <typename T>
Vec2<T> rotate2D(const Vec2<T>& f_point, T f_angleRad) noexcept {
    const T c = std::cos(f_angleRad);
    const T s = std::sin(f_angleRad);
    return Vec2<T>{
        f_point.x * c - f_point.y * s,
        f_point.x * s + f_point.y * c,
    };
}

}  // namespace rbwd::math
