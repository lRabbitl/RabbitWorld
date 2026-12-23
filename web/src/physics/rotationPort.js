// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

const K_DEG_TO_RAD = Math.PI / 180.0;
const K_HALF_ANGLE = 0.5;
const K_QUAT_MATRIX_DOUBLE = 2.0;

/**
 * Converts degrees to radians.
 * @param {number} f_deg Angle in degrees.
 * @returns {number} Angle in radians.
 */
export function degToRad(f_deg) {
  return f_deg * K_DEG_TO_RAD;
}

/**
 * Rotates a 2D point counter-clockwise around the origin (mirrors `rbwd::math::rotate2D`).
 * @param {number} f_x Input X coordinate.
 * @param {number} f_y Input Y coordinate.
 * @param {number} f_angleDeg Counter-clockwise angle in degrees.
 * @returns {{x: number, y: number, cos: number, sin: number}} Rotated coordinates and trig terms.
 */
export function rotate2dPoint(f_x, f_y, f_angleDeg) {
  const rad = degToRad(f_angleDeg);
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return {
    x: f_x * c - f_y * s,
    y: f_x * s + f_y * c,
    cos: c,
    sin: s,
  };
}

/**
 * Multiplies two 3x3 row-major matrices (A * B).
 * @param {number[][]} f_a Left 3x3 matrix.
 * @param {number[][]} f_b Right 3x3 matrix.
 * @returns {number[][]} Product 3x3 matrix.
 */
export function mat3Multiply(f_a, f_b) {
  const out = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      out[r][c] = f_a[r][0] * f_b[0][c] + f_a[r][1] * f_b[1][c] + f_a[r][2] * f_b[2][c];
    }
  }
  return out;
}

/**
 * Builds a 3x3 elementary rotation matrix around the +X axis.
 * @param {number} f_rad Angle in radians.
 * @returns {number[][]} 3x3 rotation matrix around X.
 */
function rotXMat(f_rad) {
  const c = Math.cos(f_rad);
  const s = Math.sin(f_rad);
  return [
    [1, 0, 0],
    [0, c, -s],
    [0, s, c],
  ];
}

/**
 * Builds a 3x3 elementary rotation matrix around the +Y axis.
 * @param {number} f_rad Angle in radians.
 * @returns {number[][]} 3x3 rotation matrix around Y.
 */
function rotYMat(f_rad) {
  const c = Math.cos(f_rad);
  const s = Math.sin(f_rad);
  return [
    [c, 0, s],
    [0, 1, 0],
    [-s, 0, c],
  ];
}

/**
 * Builds a 3x3 elementary rotation matrix around the +Z axis.
 * @param {number} f_rad Angle in radians.
 * @returns {number[][]} 3x3 rotation matrix around Z.
 */
function rotZMat(f_rad) {
  const c = Math.cos(f_rad);
  const s = Math.sin(f_rad);
  return [
    [c, -s, 0],
    [s, c, 0],
    [0, 0, 1],
  ];
}

/**
 * Composes a 3x3 rotation matrix from aircraft Euler angles in Three.js body coordinates
 * (X = Pitch wing-to-wing, Y = Yaw vertical up, Z = Roll nose-to-tail).
 * @param {number} f_rollDeg Roll around Z (nose-to-tail) in degrees.
 * @param {number} f_pitchDeg Pitch around X (wing-to-wing) in degrees.
 * @param {number} f_yawDeg Yaw around Y (vertical up) in degrees.
 * @param {'PYR'|'YPR'|'RPY'} f_order Multiplication order identifier.
 * @returns {number[][]} Combined 3x3 orthogonal rotation matrix.
 */
export function composeEulerMatrix(f_rollDeg, f_pitchDeg, f_yawDeg, f_order) {
  const rRoll = rotZMat(degToRad(f_rollDeg));
  const rPitch = rotXMat(degToRad(f_pitchDeg));
  const rYaw = rotYMat(degToRad(f_yawDeg));
  if (f_order === "PYR") {
    return mat3Multiply(rYaw, mat3Multiply(rPitch, rRoll));
  }
  if (f_order === "YPR") {
    return mat3Multiply(rPitch, mat3Multiply(rYaw, rRoll));
  }
  return mat3Multiply(rYaw, mat3Multiply(rRoll, rPitch));
}

/**
 * Creates a normalized axis-angle quaternion (mirrors `rbwd::math::Quaternion::fromAxisAngle`).
 * @param {number} f_ax Axis X component.
 * @param {number} f_ay Axis Y component.
 * @param {number} f_az Axis Z component.
 * @param {number} f_angleDeg Rotation angle in degrees.
 * @returns {{w: number, x: number, y: number, z: number}} Unit quaternion.
 */
export function quatFromAxisAngle(f_ax, f_ay, f_az, f_angleDeg) {
  const len = Math.hypot(f_ax, f_ay, f_az);
  if (len <= 0) {
    return { w: 1, x: 0, y: 0, z: 0 };
  }
  const half = degToRad(f_angleDeg) * K_HALF_ANGLE;
  const s = Math.sin(half) / len;
  return {
    w: Math.cos(half),
    x: f_ax * s,
    y: f_ay * s,
    z: f_az * s,
  };
}

/**
 * Multiplies and normalizes two quaternions (Hamilton product).
 * @param {{w: number, x: number, y: number, z: number}} f_a Left quaternion.
 * @param {{w: number, x: number, y: number, z: number}} f_b Right quaternion.
 * @returns {{w: number, x: number, y: number, z: number}} Normalized product quaternion.
 */
export function quatMultiply(f_a, f_b) {
  const w = f_a.w * f_b.w - f_a.x * f_b.x - f_a.y * f_b.y - f_a.z * f_b.z;
  const x = f_a.w * f_b.x + f_a.x * f_b.w + f_a.y * f_b.z - f_a.z * f_b.y;
  const y = f_a.w * f_b.y - f_a.x * f_b.z + f_a.y * f_b.w + f_a.z * f_b.x;
  const z = f_a.w * f_b.z + f_a.x * f_b.y - f_a.y * f_b.x + f_a.z * f_b.w;
  const norm = Math.hypot(w, x, y, z) || 1;
  return { w: w / norm, x: x / norm, y: y / norm, z: z / norm };
}

/**
 * Converts a unit quaternion to its equivalent 3x3 orthogonal rotation matrix (mirrors `Quaternion::toMat3`).
 * @param {{w: number, x: number, y: number, z: number}} f_q Unit quaternion.
 * @returns {number[][]} Equivalent 3x3 rotation matrix.
 */
export function quaternionToMat3(f_q) {
  const norm = Math.hypot(f_q.w, f_q.x, f_q.y, f_q.z) || 1;
  const w = f_q.w / norm;
  const x = f_q.x / norm;
  const y = f_q.y / norm;
  const z = f_q.z / norm;
  const xx = x * x;
  const yy = y * y;
  const zz = z * z;
  const xy = x * y;
  const xz = x * z;
  const yz = y * z;
  const wx = w * x;
  const wy = w * y;
  const wz = w * z;

  return [
    [1 - K_QUAT_MATRIX_DOUBLE * (yy + zz), K_QUAT_MATRIX_DOUBLE * (xy - wz), K_QUAT_MATRIX_DOUBLE * (xz + wy)],
    [K_QUAT_MATRIX_DOUBLE * (xy + wz), 1 - K_QUAT_MATRIX_DOUBLE * (xx + zz), K_QUAT_MATRIX_DOUBLE * (yz - wx)],
    [K_QUAT_MATRIX_DOUBLE * (xz - wy), K_QUAT_MATRIX_DOUBLE * (yz + wx), 1 - K_QUAT_MATRIX_DOUBLE * (xx + yy)],
  ];
}

/**
 * Formats a 3x3 matrix into compact fixed-decimal text rows for UI telemetry.
 * @param {number[][]} f_mat 3x3 rotation matrix.
 * @returns {string} Multi-line formatted matrix string.
 */
export function formatMatrix3(f_mat) {
  return f_mat
    .map(
      (row) =>
        `[ ${row.map((val) => (val >= 0 ? " " : "") + val.toFixed(3)).join("  ")} ]`,
    )
    .join("\n");
}
