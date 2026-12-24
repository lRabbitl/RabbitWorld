// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import test from "node:test";
import assert from "node:assert/strict";
import { generateRotationSnippet } from "../src/demos/rotation/codeSnippet.js";

const K_SAMPLE_STATE = {
  mat: [
    [1, 0, 0],
    [0, 0, -1],
    [0, 1, 0],
  ],
  quat: { w: 0.7071, x: 0.7071, y: 0, z: 0 },
  angles: { x: 90, y: 0, z: 0 },
  seq: ["z", "y", "x"],
};

test("generateRotationSnippet produces C++20 snippets matched to active mode", () => {
  const cppMat = generateRotationSnippet("cpp", "mat", K_SAMPLE_STATE);
  assert.ok(cppMat.includes("⛲🐇"));
  assert.ok(cppMat.includes("const Mat3<double>& f_rot"));
  assert.ok(cppMat.includes("int main()"));

  const cppQuat = generateRotationSnippet("cpp", "quat", K_SAMPLE_STATE);
  assert.ok(cppQuat.includes("const Quaternion<double>& f_quat"));
  assert.ok(cppQuat.includes("unitQ.rotate("));
  assert.ok(!cppQuat.includes("Mat3<double>"));

  const cppEuler = generateRotationSnippet("cpp", "euler", K_SAMPLE_STATE);
  assert.ok(cppEuler.includes("const std::array<char, 3>& f_order"));
  assert.ok(cppEuler.includes("'z', 'y', 'x'"));
});

test("generateRotationSnippet produces Python snippets matched to active mode", () => {
  const pyMat = generateRotationSnippet("python", "mat", K_SAMPLE_STATE);
  assert.ok(pyMat.includes("# ⛲🐇 RabbitWorld Rotation Snippet"));
  assert.ok(pyMat.includes("def rotate_points(rot: np.ndarray, points: np.ndarray)"));
  assert.ok(pyMat.includes("def main() -> None:"));

  const pyQuat = generateRotationSnippet("python", "quat", K_SAMPLE_STATE);
  assert.ok(pyQuat.includes("def rotate_points(quat: np.ndarray, points: np.ndarray)"));
  assert.ok(pyQuat.includes("np.cross(u, points)"));

  const pyEuler = generateRotationSnippet("python", "euler", K_SAMPLE_STATE);
  assert.ok(pyEuler.includes("def rotate_points(angles_deg: dict[str, float], order: list[str]"));
  assert.ok(pyEuler.includes('order = ["z", "y", "x"]'));
});

test("generateRotationSnippet produces JavaScript snippets matched to active mode", () => {
  const jsMat = generateRotationSnippet("js", "mat", K_SAMPLE_STATE);
  assert.ok(jsMat.includes("// ⛲🐇 RabbitWorld Rotation Snippet"));
  assert.ok(jsMat.includes("function rotatePoints(f_rot, f_points)"));
  assert.ok(jsMat.includes("main();"));

  const jsQuat = generateRotationSnippet("js", "quat", K_SAMPLE_STATE);
  assert.ok(jsQuat.includes("function rotatePoints(f_quat, f_points)"));
  assert.ok(jsQuat.includes("const quat = { w: 0.7071"));

  const jsEuler = generateRotationSnippet("js", "euler", K_SAMPLE_STATE);
  assert.ok(jsEuler.includes("function rotatePoints(f_anglesDeg, f_order, f_points)"));
  assert.ok(jsEuler.includes('const order = ["z", "y", "x"];'));
});
