// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

/**
 * Formats a 3x3 matrix for C++20 `rbwd::math::Mat3` initialization.
 * @param {number[][]} f_m 3x3 rotation matrix.
 * @returns {string} C++ initializer rows.
 */
function formatCppMatRows(f_m) {
  return f_m.map((r) => `        {{${r.map((v) => v.toFixed(4)).join(", ")}}}`).join(",\n");
}

/**
 * Builds the C++20 snippet tailored to the active rotation representation (`mat`, `quat`, or `euler`).
 * @param {'mat'|'quat'|'euler'} f_mode Active BYO rotation mode.
 * @param {{mat: number[][], quat: {w: number, x: number, y: number, z: number}, angles: {x: number, y: number, z: number}, seq: string[]}} f_state Current rotation parameters.
 * @returns {string} Self-contained documented C++20 snippet with `main()`.
 */
function buildCppSnippet(f_mode, f_state) {
  const { mat, quat, angles, seq } = f_state;

  if (f_mode === "quat") {
    return `// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)
#include <array>
#include <iostream>
#include "rbwd/math/rotation.hpp"

using rbwd::math::Quaternion;
using rbwd::math::Vec3;

/// Rotates a fixed-size array of 3D points using unit-quaternion conjugation.
/// @param f_quat Rotation quaternion [w, x, y, z].
/// @param f_points Input 3D box vertices.
/// @return Rotated 3D box vertices.
template <std::size_t N>
[[nodiscard]] std::array<Vec3<double>, N> rotatePoints(
    const Quaternion<double>& f_quat,
    const std::array<Vec3<double>, N>& f_points) noexcept {
    const Quaternion<double> unitQ = f_quat.normalized();
    std::array<Vec3<double>, N> out{};
    for (std::size_t i = 0; i < N; ++i) {
        out[i] = unitQ.rotate(f_points[i]);
    }
    return out;
}

/// Defines the quaternion and unit box vertices, then applies the rotation.
/// @return Exit status 0 on success.
int main() {
    const Quaternion<double> quat{${quat.w.toFixed(4)}, ${quat.x.toFixed(4)}, ${quat.y.toFixed(4)}, ${quat.z.toFixed(4)}};
    const std::array<Vec3<double>, 8> box = {{
        {-0.5, -0.5, -0.5}, {0.5, -0.5, -0.5}, {0.5, 0.5, -0.5}, {-0.5, 0.5, -0.5},
        {-0.5, -0.5,  0.5}, {0.5, -0.5,  0.5}, {0.5, 0.5,  0.5}, {-0.5, 0.5,  0.5},
    }};
    const auto rotatedBox = rotatePoints(quat, box);
    std::cout << "Rotated corner 0: (" << rotatedBox[0].x << ", " << rotatedBox[0].y << ", " << rotatedBox[0].z << ")\\n";
    return 0;
}`;
  }

  if (f_mode === "euler") {
    const orderChars = seq.map((a) => `'${a}'`).join(", ");
    return `// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)
#include <array>
#include <iostream>
#include "rbwd/math/rotation.hpp"

using rbwd::math::Mat3;
using rbwd::math::Vec3;
using rbwd::math::degreesToRadians;

/// Rotates a fixed-size array of 3D points using Euler angles (deg) and an axis order.
/// @param f_anglesDeg Euler angles {X, Y, Z} in degrees.
/// @param f_order Sequence of axes ('x', 'y', 'z') applied from index 0 to 2.
/// @param f_points Input 3D box vertices.
/// @return Rotated 3D box vertices.
template <std::size_t N>
[[nodiscard]] std::array<Vec3<double>, N> rotatePoints(
    const std::array<double, 3>& f_anglesDeg,
    const std::array<char, 3>& f_order,
    const std::array<Vec3<double>, N>& f_points) noexcept {
    Mat3<double> rot = Mat3<double>::identity();
    for (const char axis : f_order) {
        if (axis == 'x') rot = Mat3<double>::rotX(degreesToRadians(f_anglesDeg[0])) * rot;
        else if (axis == 'y') rot = Mat3<double>::rotY(degreesToRadians(f_anglesDeg[1])) * rot;
        else if (axis == 'z') rot = Mat3<double>::rotZ(degreesToRadians(f_anglesDeg[2])) * rot;
    }
    std::array<Vec3<double>, N> out{};
    for (std::size_t i = 0; i < N; ++i) {
        out[i] = rot * f_points[i];
    }
    return out;
}

/// Defines the Euler angles, axis sequence, and unit box vertices, then applies the rotation.
/// @return Exit status 0 on success.
int main() {
    const std::array<double, 3> anglesDeg = {${angles.x}, ${angles.y}, ${angles.z}};
    const std::array<char, 3> order = {${orderChars}};
    const std::array<Vec3<double>, 8> box = {{
        {-0.5, -0.5, -0.5}, {0.5, -0.5, -0.5}, {0.5, 0.5, -0.5}, {-0.5, 0.5, -0.5},
        {-0.5, -0.5,  0.5}, {0.5, -0.5,  0.5}, {0.5, 0.5,  0.5}, {-0.5, 0.5,  0.5},
    }};
    const auto rotatedBox = rotatePoints(anglesDeg, order, box);
    std::cout << "Rotated corner 0: (" << rotatedBox[0].x << ", " << rotatedBox[0].y << ", " << rotatedBox[0].z << ")\\n";
    return 0;
}`;
  }

  return `// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)
#include <array>
#include <iostream>
#include "rbwd/math/rotation.hpp"

using rbwd::math::Mat3;
using rbwd::math::Vec3;

/// Rotates a fixed-size array of 3D points using an orthogonal 3x3 rotation matrix.
/// @param f_rot 3x3 orthogonal rotation matrix.
/// @param f_points Input 3D box vertices.
/// @return Rotated 3D box vertices.
template <std::size_t N>
[[nodiscard]] std::array<Vec3<double>, N> rotatePoints(
    const Mat3<double>& f_rot,
    const std::array<Vec3<double>, N>& f_points) noexcept {
    std::array<Vec3<double>, N> out{};
    for (std::size_t i = 0; i < N; ++i) {
        out[i] = f_rot * f_points[i];
    }
    return out;
}

/// Defines the rotation matrix and unit box vertices, then applies the rotation.
/// @return Exit status 0 on success.
int main() {
    const Mat3<double> rot = Mat3<double>{{{
${formatCppMatRows(mat)}
    }}};
    const std::array<Vec3<double>, 8> box = {{
        {-0.5, -0.5, -0.5}, {0.5, -0.5, -0.5}, {0.5, 0.5, -0.5}, {-0.5, 0.5, -0.5},
        {-0.5, -0.5,  0.5}, {0.5, -0.5,  0.5}, {0.5, 0.5,  0.5}, {-0.5, 0.5,  0.5},
    }};
    const auto rotatedBox = rotatePoints(rot, box);
    std::cout << "Rotated corner 0: (" << rotatedBox[0].x << ", " << rotatedBox[0].y << ", " << rotatedBox[0].z << ")\\n";
    return 0;
}`;
}

/**
 * Builds the Python (NumPy) snippet tailored to the active rotation representation (`mat`, `quat`, or `euler`).
 * @param {'mat'|'quat'|'euler'} f_mode Active BYO rotation mode.
 * @param {{mat: number[][], quat: {w: number, x: number, y: number, z: number}, angles: {x: number, y: number, z: number}, seq: string[]}} f_state Current rotation parameters.
 * @returns {string} Self-contained documented Python snippet with `main()`.
 */
function buildPythonSnippet(f_mode, f_state) {
  const { mat, quat, angles, seq } = f_state;

  if (f_mode === "quat") {
    return `# ⛲🐇 RabbitWorld Rotation Snippet
import numpy as np


def rotate_points(quat: np.ndarray, points: np.ndarray) -> np.ndarray:
    """Rotate an (N, 3) array of 3D points using unit-quaternion conjugation.

    :param quat: Quaternion [w, x, y, z].
    :param points: Input (N, 3) vertex array.
    :return: Rotated (N, 3) vertex array.
    """
    norm = np.linalg.norm(quat)
    q = quat / norm if norm > 0.0 else np.array([1.0, 0.0, 0.0, 0.0])
    w, u = q[0], q[1:]
    t = 2.0 * np.cross(u, points)
    return points + w * t + np.cross(u, t)


def main() -> None:
    """Define the quaternion and 3D box vertices, then rotate and print them."""
    quat = np.array([${quat.w.toFixed(4)}, ${quat.x.toFixed(4)}, ${quat.y.toFixed(4)}, ${quat.z.toFixed(4)}])
    box = np.array([
        [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5],
        [-0.5, -0.5,  0.5], [0.5, -0.5,  0.5], [0.5, 0.5,  0.5], [-0.5, 0.5,  0.5],
    ])
    rotated_box = rotate_points(quat, box)
    print(rotated_box)


if __name__ == "__main__":
    main()`;
  }

  if (f_mode === "euler") {
    const pyOrder = seq.map((a) => `"${a}"`).join(", ");
    return `# ⛲🐇 RabbitWorld Rotation Snippet
import numpy as np


def rotate_points(angles_deg: dict[str, float], order: list[str], points: np.ndarray) -> np.ndarray:
    """Rotate an (N, 3) array of 3D points using Euler angles (deg) and an axis order.

    :param angles_deg: Mapping of 'x', 'y', 'z' angles in degrees.
    :param order: Sequence of axes applied from first to last.
    :param points: Input (N, 3) vertex array.
    :return: Rotated (N, 3) vertex array.
    """
    rot = np.eye(3)
    for axis in order:
        rad = np.deg2rad(angles_deg[axis])
        c, s = np.cos(rad), np.sin(rad)
        if axis == "x":
            step = np.array([[1.0, 0.0, 0.0], [0.0, c, -s], [0.0, s, c]])
        elif axis == "y":
            step = np.array([[c, 0.0, s], [0.0, 1.0, 0.0], [-s, 0.0, c]])
        else:
            step = np.array([[c, -s, 0.0], [s, c, 0.0], [0.0, 0.0, 1.0]])
        rot = step @ rot
    return points @ rot.T


def main() -> None:
    """Define the Euler angles, axis order, and 3D box vertices, then rotate them."""
    angles_deg = {"x": ${angles.x}, "y": ${angles.y}, "z": ${angles.z}}
    order = [${pyOrder}]
    box = np.array([
        [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5],
        [-0.5, -0.5,  0.5], [0.5, -0.5,  0.5], [0.5, 0.5,  0.5], [-0.5, 0.5,  0.5],
    ])
    rotated_box = rotate_points(angles_deg, order, box)
    print(rotated_box)


if __name__ == "__main__":
    main()`;
  }

  const pyMat = mat.map((r) => `        [${r.map((v) => v.toFixed(4)).join(", ")}]`).join(",\n");
  return `# ⛲🐇 RabbitWorld Rotation Snippet
import numpy as np


def rotate_points(rot: np.ndarray, points: np.ndarray) -> np.ndarray:
    """Rotate an (N, 3) array of 3D points using a 3x3 rotation matrix.

    :param rot: Orthogonal 3x3 rotation matrix.
    :param points: Input (N, 3) vertex array.
    :return: Rotated (N, 3) vertex array.
    """
    return points @ rot.T


def main() -> None:
    """Define the rotation matrix and 3D box vertices, then rotate and print them."""
    rot = np.array([
${pyMat}
    ])
    box = np.array([
        [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5],
        [-0.5, -0.5,  0.5], [0.5, -0.5,  0.5], [0.5, 0.5,  0.5], [-0.5, 0.5,  0.5],
    ])
    rotated_box = rotate_points(rot, box)
    print(rotated_box)


if __name__ == "__main__":
    main()`;
}

/**
 * Builds the JavaScript snippet tailored to the active rotation representation (`mat`, `quat`, or `euler`).
 * @param {'mat'|'quat'|'euler'} f_mode Active BYO rotation mode.
 * @param {{mat: number[][], quat: {w: number, x: number, y: number, z: number}, angles: {x: number, y: number, z: number}, seq: string[]}} f_state Current rotation parameters.
 * @returns {string} Self-contained documented JavaScript snippet with `main()`.
 */
function buildJsSnippet(f_mode, f_state) {
  const { mat, quat, angles, seq } = f_state;

  if (f_mode === "quat") {
    return `// ⛲🐇 RabbitWorld Rotation Snippet
/**
 * Rotates an array of 3D points using unit-quaternion conjugation.
 * @param {{w: number, x: number, y: number, z: number}} f_quat Rotation quaternion.
 * @param {number[][]} f_points Input array of [x, y, z] points.
 * @returns {number[][]} Rotated array of [x, y, z] points.
 */
function rotatePoints(f_quat, f_points) {
  const norm = Math.hypot(f_quat.w, f_quat.x, f_quat.y, f_quat.z) || 1;
  const w = f_quat.w / norm, qx = f_quat.x / norm, qy = f_quat.y / norm, qz = f_quat.z / norm;
  return f_points.map(([vx, vy, vz]) => {
    const tx = 2 * (qy * vz - qz * vy);
    const ty = 2 * (qz * vx - qx * vz);
    const tz = 2 * (qx * vy - qy * vx);
    return [
      vx + w * tx + (qy * tz - qz * ty),
      vy + w * ty + (qz * tx - qx * tz),
      vz + w * tz + (qx * ty - qy * tx),
    ];
  });
}

/**
 * Defines the quaternion and 3D box vertices, then runs the rotation.
 * @returns {void}
 */
function main() {
  const quat = { w: ${quat.w.toFixed(4)}, x: ${quat.x.toFixed(4)}, y: ${quat.y.toFixed(4)}, z: ${quat.z.toFixed(4)} };
  const box = [
    [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5],
    [-0.5, -0.5,  0.5], [0.5, -0.5,  0.5], [0.5, 0.5,  0.5], [-0.5, 0.5,  0.5],
  ];
  const rotatedBox = rotatePoints(quat, box);
  console.log(rotatedBox);
}

main();`;
  }

  if (f_mode === "euler") {
    const jsOrder = seq.map((a) => `"${a}"`).join(", ");
    return `// ⛲🐇 RabbitWorld Rotation Snippet
/**
 * Rotates an array of 3D points using Euler angles (deg) and an axis order.
 * @param {{x: number, y: number, z: number}} f_anglesDeg Euler angles in degrees.
 * @param {string[]} f_order Axis sequence applied from index 0 to 2.
 * @param {number[][]} f_points Input array of [x, y, z] points.
 * @returns {number[][]} Rotated array of [x, y, z] points.
 */
function rotatePoints(f_anglesDeg, f_order, f_points) {
  return f_points.map((pt) => {
    let [x, y, z] = pt;
    for (const axis of f_order) {
      const rad = (f_anglesDeg[axis] * Math.PI) / 180;
      const c = Math.cos(rad), s = Math.sin(rad);
      if (axis === "x") [y, z] = [c * y - s * z, s * y + c * z];
      else if (axis === "y") [x, z] = [c * x + s * z, -s * x + c * z];
      else [x, y] = [c * x - s * y, s * x + c * y];
    }
    return [x, y, z];
  });
}

/**
 * Defines the Euler angles, axis order, and 3D box vertices, then runs the rotation.
 * @returns {void}
 */
function main() {
  const anglesDeg = { x: ${angles.x}, y: ${angles.y}, z: ${angles.z} };
  const order = [${jsOrder}];
  const box = [
    [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5],
    [-0.5, -0.5,  0.5], [0.5, -0.5,  0.5], [0.5, 0.5,  0.5], [-0.5, 0.5,  0.5],
  ];
  const rotatedBox = rotatePoints(anglesDeg, order, box);
  console.log(rotatedBox);
}

main();`;
  }

  const jsMat = mat.map((r) => `    [${r.map((v) => v.toFixed(4)).join(", ")}]`).join(",\n");
  return `// ⛲🐇 RabbitWorld Rotation Snippet
/**
 * Rotates an array of 3D points using a 3x3 rotation matrix.
 * @param {number[][]} f_rot 3x3 orthogonal rotation matrix.
 * @param {number[][]} f_points Input array of [x, y, z] points.
 * @returns {number[][]} Rotated array of [x, y, z] points.
 */
function rotatePoints(f_rot, f_points) {
  return f_points.map(([x, y, z]) => [
    f_rot[0][0] * x + f_rot[0][1] * y + f_rot[0][2] * z,
    f_rot[1][0] * x + f_rot[1][1] * y + f_rot[1][2] * z,
    f_rot[2][0] * x + f_rot[2][1] * y + f_rot[2][2] * z,
  ]);
}

/**
 * Defines the rotation matrix and 3D box vertices, then runs the rotation.
 * @returns {void}
 */
function main() {
  const rot = [
${jsMat}
  ];
  const box = [
    [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5],
    [-0.5, -0.5,  0.5], [0.5, -0.5,  0.5], [0.5, 0.5,  0.5], [-0.5, 0.5,  0.5],
  ];
  const rotatedBox = rotatePoints(rot, box);
  console.log(rotatedBox);
}

main();`;
}

/**
 * Generates a ready-to-paste documented rotation function and `main()` caller in C++20, Python, or JS.
 * @param {'cpp'|'python'|'js'} f_lang Target programming language.
 * @param {'mat'|'quat'|'euler'} f_mode Active BYO rotation mode.
 * @param {{mat: number[][], quat: {w: number, x: number, y: number, z: number}, angles: {x: number, y: number, z: number}, seq: string[]}} f_state Current rotation parameters.
 * @returns {string} Self-contained documented code snippet with `main()`.
 */
export function generateRotationSnippet(f_lang, f_mode, f_state) {
  if (f_lang === "cpp") return buildCppSnippet(f_mode, f_state);
  if (f_lang === "python") return buildPythonSnippet(f_mode, f_state);
  return buildJsSnippet(f_mode, f_state);
}
