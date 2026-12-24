// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

#include <array>
#include <cstddef>

#include "rbwd/math/rotation.hpp"

#ifdef __EMSCRIPTEN__
#include <emscripten/emscripten.h>
#define RBWD_WASM_EXPORT EMSCRIPTEN_KEEPALIVE
#else
#define RBWD_WASM_EXPORT
#endif

namespace {

constexpr std::size_t k_mat3ElementCount = 9;
constexpr std::size_t k_quatElementCount = 4;

alignas(8) std::array<double, k_mat3ElementCount> gOutMat{};
alignas(8) std::array<double, k_quatElementCount> gOutQuat{};

const double* storeMat3(const rbwd::math::Mat3<double>& f_mat) noexcept {
    for (std::size_t r = 0; r < 3; ++r) {
        for (std::size_t c = 0; c < 3; ++c) {
            gOutMat[r * 3 + c] = f_mat.data[r][c];
        }
    }
    return gOutMat.data();
}

}  // namespace

extern "C" {

/// Composes an X -> Y -> Z Euler rotation matrix (degrees) in linear memory.
/// @param f_rxDeg Roll angle around X in degrees.
/// @param f_ryDeg Pitch angle around Y in degrees.
/// @param f_rzDeg Yaw angle around Z in degrees.
/// @return Pointer to 9 row-major `double` entries in WASM memory.
RBWD_WASM_EXPORT const double* rbwd_compose_euler_xyz(double f_rxDeg, double f_ryDeg,
                                                      double f_rzDeg) noexcept {
    using rbwd::math::degreesToRadians;
    using rbwd::math::Mat3;
    return storeMat3(Mat3<double>::fromEulerXyz(
        degreesToRadians(f_rxDeg), degreesToRadians(f_ryDeg), degreesToRadians(f_rzDeg)));
}

/// Composes a Z -> Y -> X Euler rotation matrix (degrees) in linear memory.
/// @param f_rxDeg Roll angle around X in degrees.
/// @param f_ryDeg Pitch angle around Y in degrees.
/// @param f_rzDeg Yaw angle around Z in degrees.
/// @return Pointer to 9 row-major `double` entries in WASM memory.
RBWD_WASM_EXPORT const double* rbwd_compose_euler_zyx(double f_rxDeg, double f_ryDeg,
                                                      double f_rzDeg) noexcept {
    using rbwd::math::degreesToRadians;
    using rbwd::math::Mat3;
    return storeMat3(Mat3<double>::fromEulerZyx(
        degreesToRadians(f_rxDeg), degreesToRadians(f_ryDeg), degreesToRadians(f_rzDeg)));
}

/// Converts a quaternion `[w, x, y, z]` into an orthogonal 3x3 matrix in linear memory.
/// @param f_w Scalar part.
/// @param f_x i component.
/// @param f_y j component.
/// @param f_z k component.
/// @return Pointer to 9 row-major `double` entries in WASM memory.
RBWD_WASM_EXPORT const double* rbwd_quat_to_mat3(double f_w, double f_x, double f_y,
                                                 double f_z) noexcept {
    const rbwd::math::Quaternion<double> k_q{f_w, f_x, f_y, f_z};
    return storeMat3(k_q.toMat3());
}

/// Computes shortest-path SLERP between two quaternions `[w, x, y, z]` in linear memory.
/// @param f_aw Start w.
/// @param f_ax Start x.
/// @param f_ay Start y.
/// @param f_az Start z.
/// @param f_bw End w.
/// @param f_bx End x.
/// @param f_by End y.
/// @param f_bz End z.
/// @param f_t Interpolation parameter in [0, 1].
/// @return Pointer to 4 `double` entries `[w, x, y, z]` in WASM memory.
RBWD_WASM_EXPORT const double* rbwd_quat_slerp(double f_aw, double f_ax, double f_ay, double f_az,
                                               double f_bw, double f_bx, double f_by, double f_bz,
                                               double f_t) noexcept {
    const rbwd::math::Quaternion<double> k_q = rbwd::math::Quaternion<double>::slerp(
        rbwd::math::Quaternion<double>{f_aw, f_ax, f_ay, f_az},
        rbwd::math::Quaternion<double>{f_bw, f_bx, f_by, f_bz}, f_t);
    gOutQuat[0] = k_q.w;
    gOutQuat[1] = k_q.x;
    gOutQuat[2] = k_q.y;
    gOutQuat[3] = k_q.z;
    return gOutQuat.data();
}

/// Computes the determinant of a row-major 3x3 matrix.
/// @param f_m0 Row 0, Col 0.
/// @param f_m1 Row 0, Col 1.
/// @param f_m2 Row 0, Col 2.
/// @param f_m3 Row 1, Col 0.
/// @param f_m4 Row 1, Col 1.
/// @param f_m5 Row 1, Col 2.
/// @param f_m6 Row 2, Col 0.
/// @param f_m7 Row 2, Col 1.
/// @param f_m8 Row 2, Col 2.
/// @return Scalar determinant.
RBWD_WASM_EXPORT double rbwd_mat3_det(double f_m0, double f_m1, double f_m2, double f_m3,
                                      double f_m4, double f_m5, double f_m6, double f_m7,
                                      double f_m8) noexcept {
    const rbwd::math::Mat3<double> k_m{{{
        {{f_m0, f_m1, f_m2}},
        {{f_m3, f_m4, f_m5}},
        {{f_m6, f_m7, f_m8}},
    }}};
    return k_m.determinant();
}

}  // extern "C"
