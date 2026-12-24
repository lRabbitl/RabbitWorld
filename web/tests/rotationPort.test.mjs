// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  analyzeMat3,
  composeEulerMatrix,
  composeEulerSequence,
  degToRad,
  formatMatrix3,
  initRotationWasm,
  isRotationWasmReady,
  mat3Multiply,
  mat3ToQuaternion,
  quatFromAxisAngle,
  quatMultiply,
  quaternionToMat3,
  quatSlerp,
  rotate2dPoint,
} from "../src/physics/rotationPort.js";

const K_EPS = 1e-6;

function assertMatClose(f_actual, f_expected, f_eps = K_EPS) {
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      assert.ok(
        Math.abs(f_actual[r][c] - f_expected[r][c]) <= f_eps,
        `Mismatch at [${r}][${c}]: ${f_actual[r][c]} vs ${f_expected[r][c]}`,
      );
    }
  }
}

test("degToRad and rotate2dPoint handle cardinal and 45-deg rotations", () => {
  assert.ok(Math.abs(degToRad(180) - Math.PI) <= 1e-12);
  const p90 = rotate2dPoint(1, 0, 90);
  assert.ok(Math.abs(p90.x) <= K_EPS);
  assert.ok(Math.abs(p90.y - 1) <= K_EPS);

  const p45 = rotate2dPoint(1, 1, 45);
  assert.ok(Math.abs(p45.x) <= K_EPS);
  assert.ok(Math.abs(p45.y - Math.SQRT2) <= K_EPS);
});

test("composeEulerMatrix demonstrates non-commutativity of YPR vs PYR", () => {
  const ypr = composeEulerMatrix(25, 45, 35, "YPR");
  const pyr = composeEulerMatrix(25, 45, 35, "PYR");
  const diff = Math.abs(ypr[0][0] - pyr[0][0]) + Math.abs(ypr[1][2] - pyr[1][2]);
  assert.ok(diff > 0.01, "YPR and PYR should produce distinct matrices for non-zero angles");
});

test("composeEulerSequence respects custom axis order and matches SO(3)", () => {
  const mXyz = composeEulerSequence({ x: 30, y: 40, z: -20 }, ["x", "y", "z"]);
  const mZyx = composeEulerSequence({ x: 30, y: 40, z: -20 }, ["z", "y", "x"]);
  const a1 = analyzeMat3(mXyz);
  const a2 = analyzeMat3(mZyx);
  assert.ok(Math.abs(a1.det - 1) <= K_EPS);
  assert.ok(a1.orthoError <= K_EPS);
  assert.ok(Math.abs(a2.det - 1) <= K_EPS);
  assert.ok(a2.orthoError <= K_EPS);
  assert.ok(Math.abs(mXyz[0][1] - mZyx[0][1]) > 1e-3);
});

test("quaternionToMat3 and mat3ToQuaternion round-trip across all trace branches", () => {
  const cases = [
    { x: 0, y: 0, z: 0 },
    { x: 30, y: 40, z: -15 },
    { x: 180, y: 0, z: 0 },
    { x: 0, y: 180, z: 0 },
    { x: 0, y: 0, z: 180 },
  ];
  for (const ang of cases) {
    const mat = composeEulerSequence(ang, ["x", "y", "z"]);
    const q = mat3ToQuaternion(mat);
    const norm = Math.hypot(q.w, q.x, q.y, q.z);
    assert.ok(Math.abs(norm - 1) <= K_EPS);
    const back = quaternionToMat3(q);
    assertMatClose(back, mat);
  }
});

test("quatFromAxisAngle and quatMultiply compose rotations on S^3", () => {
  const q1 = quatFromAxisAngle(0, 1, 0, 45);
  const q2 = quatFromAxisAngle(0, 1, 0, 45);
  const q90 = quatMultiply(q1, q2);
  const expected = quatFromAxisAngle(0, 1, 0, 90);
  assert.ok(Math.abs(q90.w - expected.w) <= K_EPS);
  assert.ok(Math.abs(q90.y - expected.y) <= K_EPS);

  const fallback = quaternionToMat3({ w: 0, x: 0, y: 0, z: 0 });
  assertMatClose(fallback, mat3Multiply([[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]]));
});

test("analyzeMat3 detects reflections and non-orthogonal matrices, formatMatrix3 formats rows", () => {
  const reflection = [[-1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const res = analyzeMat3(reflection);
  assert.equal(res.det, -1);
  assert.ok(res.orthoError <= K_EPS);

  const formatted = formatMatrix3([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  assert.ok(formatted.includes("1.000"));
});

test("quatSlerp interpolates shortest arc and handles antipodal quaternions", () => {
  const qA = { w: 1, x: 0, y: 0, z: 0 };
  const qB = quatFromAxisAngle(0, 1, 0, 90);
  const qAntipodal = { w: -qB.w, x: -qB.x, y: -qB.y, z: -qB.z };

  const qMid = quatSlerp(qA, qAntipodal, 0.5);
  const expected = quatFromAxisAngle(0, 1, 0, 45);
  assert.ok(Math.abs(Math.abs(qMid.w) - Math.abs(expected.w)) <= K_EPS);
  assert.ok(Math.abs(Math.abs(qMid.y) - Math.abs(expected.y)) <= K_EPS);
});

test("initRotationWasm loads compiled C++20 rbwd_rotation.wasm and computes exact rotations", async () => {
  const wasmPath = path.resolve(import.meta.dirname, "../wasm/rbwd_rotation.wasm");
  assert.ok(fs.existsSync(wasmPath), "Expected compiled web/wasm/rbwd_rotation.wasm to exist");
  const ok = await initRotationWasm(fs.readFileSync(wasmPath));
  assert.equal(ok, true);
  assert.equal(isRotationWasmReady(), true);

  const mWasm = composeEulerSequence({ x: 30, y: 40, z: 0 }, ["x", "y", "z"]);
  const mRef = composeEulerMatrix(0, 30, 40, "PYR");
  assertMatClose(mWasm, mRef);

  const qWasm = quatSlerp({ w: 1, x: 0, y: 0, z: 0 }, quatFromAxisAngle(0, 1, 0, 90), 0.5);
  const qExp = quatFromAxisAngle(0, 1, 0, 45);
  assert.ok(Math.abs(qWasm.w - qExp.w) <= K_EPS);
  assert.ok(Math.abs(qWasm.y - qExp.y) <= K_EPS);
  assert.equal(analyzeMat3([[-1, 0, 0], [0, 1, 0], [0, 0, 1]]).det, -1);
});
