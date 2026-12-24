// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

const K_DEG_TO_RAD = Math.PI / 180.0;
const K_HALF_ANGLE = 0.5;
const K_QUAT_MATRIX_DOUBLE = 2.0;
const K_SLERP_DOT_THRESHOLD = 0.9995;

let wasmExports = null;
let wasmInitPromise = null;

function readWasmMat3(f_ptr) {
  const view = new Float64Array(wasmExports.memory.buffer, f_ptr, 9);
  return [
    [view[0], view[1], view[2]],
    [view[3], view[4], view[5]],
    [view[6], view[7], view[8]],
  ];
}

/**
 * Loads and instantiates the compiled C++20 `rbwd::math` WebAssembly module.
 * @param {string|ArrayBuffer|Uint8Array} [f_source] URL string or raw WASM bytes.
 * @returns {Promise<boolean>} Resolves to `true` when WASM exports are ready.
 */
export async function initRotationWasm(f_source = "wasm/rbwd_rotation.wasm") {
  if (wasmExports) return true;
  if (wasmInitPromise) return wasmInitPromise;

  wasmInitPromise = (async () => {
    try {
      let result;
      if (typeof f_source === "string") {
        if (typeof fetch !== "function") return false;
        const resp = await fetch(f_source);
        if (!resp.ok) return false;
        if (typeof WebAssembly.instantiateStreaming === "function") {
          result = await WebAssembly.instantiateStreaming(resp, {});
        } else {
          result = await WebAssembly.instantiate(await resp.arrayBuffer(), {});
        }
      } else {
        result = await WebAssembly.instantiate(f_source, {});
      }
      wasmExports = result.instance.exports;
      return true;
    } catch {
      wasmExports = null;
      return false;
    }
  })();

  return wasmInitPromise;
}

/**
 * Reports whether the compiled C++20 `rbwd::math` WASM module is active.
 * @returns {boolean} True when WASM exports are instantiated.
 */
export function isRotationWasmReady() {
  return Boolean(wasmExports);
}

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
 * Composes a 3x3 rotation matrix by applying X, Y, Z rotations in an arbitrary permutation order.
 * @param {{x: number, y: number, z: number}} f_anglesDeg Angles in degrees for X, Y, and Z axes.
 * @param {('x'|'y'|'z')[]} f_seq Three-element permutation applied from index 0 to index 2.
 * @returns {number[][]} Combined 3x3 orthogonal rotation matrix.
 */
export function composeEulerSequence(f_anglesDeg, f_seq) {
  if (wasmExports) {
    const key = f_seq.join("");
    if (key === "xyz") {
      return readWasmMat3(
        wasmExports.rbwd_compose_euler_xyz(f_anglesDeg.x || 0, f_anglesDeg.y || 0, f_anglesDeg.z || 0),
      );
    }
    if (key === "zyx") {
      return readWasmMat3(
        wasmExports.rbwd_compose_euler_zyx(f_anglesDeg.x || 0, f_anglesDeg.y || 0, f_anglesDeg.z || 0),
      );
    }
  }
  const builders = { x: rotXMat, y: rotYMat, z: rotZMat };
  let acc = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  for (const axis of f_seq) {
    const stepMat = builders[axis](degToRad(f_anglesDeg[axis] || 0));
    acc = mat3Multiply(stepMat, acc);
  }
  return acc;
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
  if (wasmExports) {
    return readWasmMat3(wasmExports.rbwd_quat_to_mat3(f_q.w, f_q.x, f_q.y, f_q.z));
  }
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
 * Converts a 3x3 orthogonal rotation matrix into an equivalent unit quaternion `[w, x, y, z]`.
 * @param {number[][]} f_m 3x3 rotation matrix.
 * @returns {{w: number, x: number, y: number, z: number}} Equivalent unit quaternion.
 */
export function mat3ToQuaternion(f_m) {
  const m00 = f_m[0][0];
  const m11 = f_m[1][1];
  const m22 = f_m[2][2];
  const trace = m00 + m11 + m22;

  let w = 1;
  let x = 0;
  let y = 0;
  let z = 0;
  if (trace > 0) {
    const s = Math.sqrt(trace + 1.0) * 2.0;
    w = 0.25 * s;
    x = (f_m[2][1] - f_m[1][2]) / s;
    y = (f_m[0][2] - f_m[2][0]) / s;
    z = (f_m[1][0] - f_m[0][1]) / s;
  } else if (m00 > m11 && m00 > m22) {
    const s = Math.sqrt(1.0 + m00 - m11 - m22) * 2.0;
    w = (f_m[2][1] - f_m[1][2]) / s;
    x = 0.25 * s;
    y = (f_m[0][1] + f_m[1][0]) / s;
    z = (f_m[0][2] + f_m[2][0]) / s;
  } else if (m11 > m22) {
    const s = Math.sqrt(1.0 + m11 - m00 - m22) * 2.0;
    w = (f_m[0][2] - f_m[2][0]) / s;
    x = (f_m[0][1] + f_m[1][0]) / s;
    y = 0.25 * s;
    z = (f_m[1][2] + f_m[2][1]) / s;
  } else {
    const s = Math.sqrt(1.0 + m22 - m00 - m11) * 2.0;
    w = (f_m[1][0] - f_m[0][1]) / s;
    x = (f_m[0][2] + f_m[2][0]) / s;
    y = (f_m[1][2] + f_m[2][1]) / s;
    z = 0.25 * s;
  }
  const norm = Math.hypot(w, x, y, z) || 1;
  return { w: w / norm, x: x / norm, y: y / norm, z: z / norm };
}

/**
 * Computes shortest-path spherical linear interpolation (SLERP) between two quaternions on S^3.
 * @param {{w: number, x: number, y: number, z: number}} f_a Start quaternion.
 * @param {{w: number, x: number, y: number, z: number}} f_b End quaternion.
 * @param {number} f_t Interpolation parameter clamped to [0, 1].
 * @returns {{w: number, x: number, y: number, z: number}} Interpolated unit quaternion.
 */
export function quatSlerp(f_a, f_b, f_t) {
  const clampedT = Math.max(0, Math.min(1, f_t));
  if (wasmExports) {
    const ptr = wasmExports.rbwd_quat_slerp(
      f_a.w,
      f_a.x,
      f_a.y,
      f_a.z,
      f_b.w,
      f_b.x,
      f_b.y,
      f_b.z,
      clampedT,
    );
    const view = new Float64Array(wasmExports.memory.buffer, ptr, 4);
    return { w: view[0], x: view[1], y: view[2], z: view[3] };
  }

  const na = Math.hypot(f_a.w, f_a.x, f_a.y, f_a.z) || 1;
  const nb = Math.hypot(f_b.w, f_b.x, f_b.y, f_b.z) || 1;
  const qa = { w: f_a.w / na, x: f_a.x / na, y: f_a.y / na, z: f_a.z / na };
  let qb = { w: f_b.w / nb, x: f_b.x / nb, y: f_b.y / nb, z: f_b.z / nb };

  let dot = qa.w * qb.w + qa.x * qb.x + qa.y * qb.y + qa.z * qb.z;
  if (dot < 0) {
    qb = { w: -qb.w, x: -qb.x, y: -qb.y, z: -qb.z };
    dot = -dot;
  }

  if (dot > K_SLERP_DOT_THRESHOLD) {
    const w = qa.w + clampedT * (qb.w - qa.w);
    const x = qa.x + clampedT * (qb.x - qa.x);
    const y = qa.y + clampedT * (qb.y - qa.y);
    const z = qa.z + clampedT * (qb.z - qa.z);
    const n = Math.hypot(w, x, y, z) || 1;
    return { w: w / n, x: x / n, y: y / n, z: z / n };
  }

  const theta0 = Math.acos(Math.min(1, dot));
  const sinTheta0 = Math.sin(theta0);
  const theta = theta0 * clampedT;
  const s0 = Math.sin(theta0 - theta) / sinTheta0;
  const s1 = Math.sin(theta) / sinTheta0;
  return {
    w: s0 * qa.w + s1 * qb.w,
    x: s0 * qa.x + s1 * qb.x,
    y: s0 * qa.y + s1 * qb.y,
    z: s0 * qa.z + s1 * qb.z,
  };
}

/**
 * Computes determinant and max orthogonality error max(|R^T * R - I|) of a 3x3 matrix.
 * @param {number[][]} f_mat 3x3 matrix to analyze.
 * @returns {{det: number, orthoError: number}} Determinant and max orthogonality deviation.
 */
export function analyzeMat3(f_mat) {
  const det = wasmExports
    ? wasmExports.rbwd_mat3_det(
        f_mat[0][0],
        f_mat[0][1],
        f_mat[0][2],
        f_mat[1][0],
        f_mat[1][1],
        f_mat[1][2],
        f_mat[2][0],
        f_mat[2][1],
        f_mat[2][2],
      )
    : f_mat[0][0] * (f_mat[1][1] * f_mat[2][2] - f_mat[1][2] * f_mat[2][1]) -
      f_mat[0][1] * (f_mat[1][0] * f_mat[2][2] - f_mat[1][2] * f_mat[2][0]) +
      f_mat[0][2] * (f_mat[1][0] * f_mat[2][1] - f_mat[1][1] * f_mat[2][0]);

  let orthoError = 0;
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      const dot = f_mat[0][i] * f_mat[0][j] + f_mat[1][i] * f_mat[1][j] + f_mat[2][i] * f_mat[2][j];
      const expected = i === j ? 1 : 0;
      orthoError = Math.max(orthoError, Math.abs(dot - expected));
    }
  }
  return { det, orthoError };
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
