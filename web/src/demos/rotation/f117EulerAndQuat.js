// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { attachDirectDragRotation, createThreeStage, observeThreeResize } from "../../core/threeStage.js?v=53";
import { loadF117NighthawkModel } from "../../models/f117Nighthawk.js?v=70";
import { applyMat3ToObject, buildTwilightNevadaDesert } from "../../models/nevadaDesert.js?v=53";
import {
  analyzeMat3,
  composeEulerMatrix,
  composeEulerSequence,
  formatMatrix3,
  initRotationWasm,
  isRotationWasmReady,
  mat3ToQuaternion,
  quatFromAxisAngle,
  quaternionToMat3,
  quatMultiply,
  quatSlerp,
} from "../../physics/rotationPort.js?v=77";
import { generateRotationSnippet } from "./codeSnippet.js?v=77";

const K_STAGE_HEIGHT_PX = 310;
const K_AXIS_STAGE_HEIGHT_PX = 180;
const K_MIN_STAGE_W_PX = 320;
const K_DEFAULT_STAGE_W_PX = 440;
const K_MIN_AXIS_STAGE_W_PX = 180;
const K_DEFAULT_AXIS_STAGE_W_PX = 220;
const K_F117_ALTITUDE = 2.6;
const K_CAM_OFFSET_X = 3.8;
const K_CAM_OFFSET_Y = 1.65;
const K_CAM_OFFSET_Z = 4.8;
const K_AXES_HELPER_LEN = 1.9;
const K_DRAG_SENSITIVITY_DEG = 0.45;
const K_QUAT_STEP_DEG = 15;
const K_GIMBAL_LOCK_WARN_DEG = 88;
const K_AXIS_SWING_RAD = 0.65;
const K_AXIS_SWING_SPEED = 1.7;
const K_BYO_ORTHO_TOL = 1e-2;
const K_BYO_DET_TOL = 0.05;
const K_GRAD_AXIS_LEN = 2.15;
const K_GRAD_TICK_STEP = 0.5;
const K_GRAD_TICK_HALF = 0.06;
const K_GRAD_RING_RADIUS = 1.85;
const K_GRAD_RING_TICKS = 24;
const K_GRAD_RING_MAJOR_EVERY = 3;
const K_BYO_CAM_OFFSET_X = 3.1;
const K_BYO_CAM_OFFSET_Y = 1.25;
const K_BYO_CAM_OFFSET_Z = 3.5;

/**
 * Builds realistic graduated 3D axes (-L..+L with tick marks, cones, and degree rings) for aerospace attitude reading.
 * @param {number} f_opacity Line opacity for distinguishing body vs. world reference frames.
 * @returns {THREE.Group} Three.js group containing graduated X/Y/Z axes and degree rings.
 */
function createGraduatedAxesGroup(f_opacity) {
  const group = new THREE.Group();
  const axisSpecs = [
    { dir: new THREE.Vector3(1, 0, 0), tickPerp: new THREE.Vector3(0, 1, 0), color: 0xf7768e },
    { dir: new THREE.Vector3(0, 1, 0), tickPerp: new THREE.Vector3(1, 0, 0), color: 0x9ece6a },
    { dir: new THREE.Vector3(0, 0, 1), tickPerp: new THREE.Vector3(0, 1, 0), color: 0x7aa2f7 },
  ];

  axisSpecs.forEach(({ dir, tickPerp, color }) => {
    const pts = [dir.clone().multiplyScalar(-K_GRAD_AXIS_LEN), dir.clone().multiplyScalar(K_GRAD_AXIS_LEN)];
    for (let s = -K_GRAD_AXIS_LEN + K_GRAD_TICK_STEP; s < K_GRAD_AXIS_LEN; s += K_GRAD_TICK_STEP) {
      const center = dir.clone().multiplyScalar(s);
      pts.push(
        center.clone().addScaledVector(tickPerp, -K_GRAD_TICK_HALF),
        center.clone().addScaledVector(tickPerp, K_GRAD_TICK_HALF),
      );
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: f_opacity });
    group.add(new THREE.LineSegments(geo, mat));

    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.16, 8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: f_opacity }),
    );
    cone.position.copy(dir.clone().multiplyScalar(K_GRAD_AXIS_LEN));
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    group.add(cone);
  });

  // Graduated degree rings (15 deg minor ticks, 45 deg major ticks)
  const ringPlanes = [
    { normal: new THREE.Vector3(0, 1, 0), color: 0x9ece6a },
    { normal: new THREE.Vector3(1, 0, 0), color: 0xf7768e },
    { normal: new THREE.Vector3(0, 0, 1), color: 0x7aa2f7 },
  ];
  ringPlanes.forEach(({ normal, color }) => {
    const ringPts = [];
    const qRot = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    for (let i = 0; i < K_GRAD_RING_TICKS; i += 1) {
      const a0 = (i / K_GRAD_RING_TICKS) * Math.PI * 2;
      const a1 = ((i + 1) / K_GRAD_RING_TICKS) * Math.PI * 2;
      const p0 = new THREE.Vector3(Math.cos(a0) * K_GRAD_RING_RADIUS, Math.sin(a0) * K_GRAD_RING_RADIUS, 0).applyQuaternion(qRot);
      const p1 = new THREE.Vector3(Math.cos(a1) * K_GRAD_RING_RADIUS, Math.sin(a1) * K_GRAD_RING_RADIUS, 0).applyQuaternion(qRot);
      ringPts.push(p0, p1);

      const tickLen = i % K_GRAD_RING_MAJOR_EVERY === 0 ? 0.12 : 0.06;
      const pIn = new THREE.Vector3(
        Math.cos(a0) * (K_GRAD_RING_RADIUS - tickLen),
        Math.sin(a0) * (K_GRAD_RING_RADIUS - tickLen),
        0,
      ).applyQuaternion(qRot);
      ringPts.push(p0, pIn);
    }
    const rGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
    const rMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: f_opacity * 0.45 });
    group.add(new THREE.LineSegments(rGeo, rMat));
  });

  return group;
}

const K_AXIS_LEGEND_HTML =
  '<div class="demo-readout" style="margin-top:4px;"><span style="color:#f7768e">■ +X (Red): Nose (Roll)</span> · <span style="color:#9ece6a">■ +Y (Green): Left Wing (Pitch)</span> · <span style="color:#7dcfff">■ +Z (Blue): Sky (Yaw)</span></div>';

function createRoboticsWorldFrame(f_altitude = K_F117_ALTITUDE) {
  const frame = new THREE.Group();
  frame.position.set(0, f_altitude, 0);
  frame.setRotationFromMatrix(
    new THREE.Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1),
  );
  return frame;
}

/**
 * Creates a twilight Nevada desert stage with a Robotics Z-Up reference frame for the F-117A.
 * @param {HTMLElement} f_stageEl Target DOM container for the WebGL canvas.
 * @param {number} f_heightPx Logical height (px).
 * @param {number} f_minW Minimum width (px).
 * @param {number} f_defW Fallback width (px).
 * @param {() => void} [f_onModelLoaded] Optional callback invoked once the F-117A `.obj` loads.
 * @returns {{scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer, pivot: THREE.Group, roboticsFrame: THREE.Group}} Scene objects.
 */
function createNighthawkDesertStage(f_stageEl, f_heightPx, f_minW, f_defW, f_onModelLoaded) {
  const stage = createThreeStage(f_stageEl, {
    heightPx: f_heightPx,
    minWidthPx: f_minW,
    defaultWidthPx: f_defW,
  });
  buildTwilightNevadaDesert(stage.scene);
  stage.camera.position.set(K_CAM_OFFSET_X, K_F117_ALTITUDE + K_CAM_OFFSET_Y, K_CAM_OFFSET_Z);
  stage.camera.lookAt(0, K_F117_ALTITUDE, 0);

  const roboticsFrame = createRoboticsWorldFrame(K_F117_ALTITUDE);
  stage.scene.add(roboticsFrame);

  const pivot = new THREE.Group();
  pivot.add(new THREE.AxesHelper(K_AXES_HELPER_LEN));
  loadF117NighthawkModel(pivot, () => {
    if (f_onModelLoaded) f_onModelLoaded();
    else stage.renderer.render(stage.scene, stage.camera);
  });
  roboticsFrame.add(pivot);

  return { ...stage, pivot, roboticsFrame };
}

/**
 * Mounts three side-by-side F-117A Nighthawk mini-viewports demonstrating Roll (X), Pitch (Y), and Yaw (Z).
 * @param {HTMLElement} f_host Container element where the demo card will be rendered.
 * @returns {void}
 */
export function mountF117AxesDemo(f_host) {
  f_host.innerHTML = `
    <div class="demo-card">
      <div class="demo-title">Visualizing the Three Robotics Z-Up Axes: Roll (X), Pitch (Y) &amp; Yaw (Z)</div>
      <div class="rot-axes-grid">
        <div class="rot-panel-box">
          <div class="rot-panel-title">Roll (+X Red) — Tilt Wings</div>
          <div class="rot-canvas-3d" id="axis-roll-stage"></div>
        </div>
        <div class="rot-panel-box">
          <div class="rot-panel-title">Pitch (+Y Green) — Nose Up/Down</div>
          <div class="rot-canvas-3d" id="axis-pitch-stage"></div>
        </div>
        <div class="rot-panel-box">
          <div class="rot-panel-title">Yaw (+Z Blue) — Nose Left/Right</div>
          <div class="rot-canvas-3d" id="axis-yaw-stage"></div>
        </div>
      </div>
      ${K_AXIS_LEGEND_HTML}
    </div>
  `;

  const specs = [
    { id: "#axis-roll-stage", axis: "x" },
    { id: "#axis-pitch-stage", axis: "y" },
    { id: "#axis-yaw-stage", axis: "z" },
  ];

  const views = specs.map(({ id, axis }) => {
    const el = f_host.querySelector(id);
    const view = createNighthawkDesertStage(el, K_AXIS_STAGE_HEIGHT_PX, K_MIN_AXIS_STAGE_W_PX, K_DEFAULT_AXIS_STAGE_W_PX);
    observeThreeResize(el, view.camera, view.renderer, K_AXIS_STAGE_HEIGHT_PX, K_MIN_AXIS_STAGE_W_PX);
    return { axis, ...view };
  });

  const startMs = performance.now();
  const animate = (f_now) => {
    if (!document.body.contains(f_host)) return;
    const t = (f_now - startMs) / 1000.0;
    const angle = Math.sin(t * K_AXIS_SWING_SPEED) * K_AXIS_SWING_RAD;
    views.forEach(({ axis, scene, camera, renderer, pivot }) => {
      pivot.rotation.set(
        axis === "x" ? angle : 0,
        axis === "y" ? angle : 0,
        axis === "z" ? angle : 0,
      );
      renderer.render(scene, camera);
    });
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
}

/**
 * Mounts the 3D F-117A Nighthawk Euler rotation-matrix demo with direct drag-to-rotate inside the viewport.
 * @param {HTMLElement} f_host Container element where the demo card will be rendered.
 * @returns {void}
 */
export function mountF117EulerDemo(f_host) {
  f_host.innerHTML = `
    <div class="demo-card">
      <div class="demo-title">3D Demo A: F-117A Nighthawk — Euler Rotation Matrices (Drag Jet Directly!)</div>
      <div class="demo-row">
        <label>Roll (X): <strong id="eul-r-lbl">0°</strong>
          <input id="eul-r" type="range" min="-180" max="180" step="1" value="0" />
        </label>
        <label>Pitch (Y): <strong id="eul-p-lbl">30°</strong>
          <input id="eul-p" type="range" min="-90" max="90" step="1" value="30" />
        </label>
        <label>Yaw (Z): <strong id="eul-y-lbl">40°</strong>
          <input id="eul-y" type="range" min="-180" max="180" step="1" value="40" />
        </label>
      </div>
      <div class="demo-row">
        <label>Rotation Sequence:
          <select id="eul-order">
            <option value="PYR" selected>Pitch (Y) then Yaw (Z) [R_z · R_y · R_x]</option>
            <option value="YPR">Yaw (Z) then Pitch (Y) [R_y · R_z · R_x]</option>
            <option value="RPY">Pitch (Y) then Roll (X) then Yaw (Z)</option>
          </select>
        </label>
        <button class="nv-btn" id="eul-gimbal">Trigger Gimbal Lock (90° Pitch)</button>
        <button class="nv-btn" id="eul-reset">Reset</button>
      </div>
      <div class="demo-split">
        <div class="rot-canvas-3d" id="eul-stage"></div>
        <div class="rot-matrix-panel">
          <div class="rot-panel-title">3x3 Rotation Matrix (R)</div>
          <pre id="eul-mat"></pre>
          <div class="demo-readout" id="eul-status"></div>
          ${K_AXIS_LEGEND_HTML}
        </div>
      </div>
    </div>
  `;

  const stageEl = f_host.querySelector("#eul-stage");
  const rEl = f_host.querySelector("#eul-r");
  const pEl = f_host.querySelector("#eul-p");
  const yEl = f_host.querySelector("#eul-y");
  const orderEl = f_host.querySelector("#eul-order");
  const rLbl = f_host.querySelector("#eul-r-lbl");
  const pLbl = f_host.querySelector("#eul-p-lbl");
  const yLbl = f_host.querySelector("#eul-y-lbl");
  const matEl = f_host.querySelector("#eul-mat");
  const statusEl = f_host.querySelector("#eul-status");

  const { scene, camera, renderer, pivot } = createNighthawkDesertStage(
    stageEl,
    K_STAGE_HEIGHT_PX,
    K_MIN_STAGE_W_PX,
    K_DEFAULT_STAGE_W_PX,
  );
  camera.position.set(K_BYO_CAM_OFFSET_X, K_F117_ALTITUDE + K_BYO_CAM_OFFSET_Y, K_BYO_CAM_OFFSET_Z);
  camera.lookAt(0, K_F117_ALTITUDE, 0);

  // Replace default simple AxesHelper with realistic graduated world & body attitude frames
  const defaultAxes = pivot.children.find((ch) => ch.isAxesHelper);
  if (defaultAxes) pivot.remove(defaultAxes);
  const worldRefFrame = createGraduatedAxesGroup(0.32);
  worldRefFrame.position.set(0, K_F117_ALTITUDE, 0);
  scene.add(worldRefFrame);
  pivot.add(createGraduatedAxesGroup(0.92));

  const update = () => {
    const roll = Number(rEl.value);
    const pitch = Number(pEl.value);
    const yaw = Number(yEl.value);
    rLbl.textContent = `${roll}°`;
    pLbl.textContent = `${pitch}°`;
    yLbl.textContent = `${yaw}°`;

    const mat3 = composeEulerMatrix(roll, pitch, yaw, orderEl.value);
    applyMat3ToObject(pivot, mat3);
    matEl.textContent = formatMatrix3(mat3);
    statusEl.innerHTML =
      Math.abs(pitch) >= K_GIMBAL_LOCK_WARN_DEG
        ? `<span style="color:#f7768e">GIMBAL LOCK ZONE (axes aligned!)</span>`
        : `<span>Drag inside the 3D viewport to pitch/yaw the F-117A</span>`;
    renderer.render(scene, camera);
  };

  attachDirectDragRotation(renderer.domElement, (dx, dy) => {
    const nextYaw = ((Number(yEl.value) + dx * K_DRAG_SENSITIVITY_DEG + 180) % 360) - 180;
    const nextPitch = Math.min(90, Math.max(-90, Number(pEl.value) + dy * K_DRAG_SENSITIVITY_DEG));
    yEl.value = String(Math.round(nextYaw));
    pEl.value = String(Math.round(nextPitch));
    update();
  });

  [rEl, pEl, yEl, orderEl].forEach((el) => el.addEventListener("input", update));
  f_host.querySelector("#eul-gimbal").addEventListener("click", () => {
    pEl.value = "90";
    update();
  });
  f_host.querySelector("#eul-reset").addEventListener("click", () => {
    rEl.value = "0";
    pEl.value = "0";
    yEl.value = "0";
    update();
  });

  observeThreeResize(stageEl, camera, renderer, K_STAGE_HEIGHT_PX, K_MIN_STAGE_W_PX, update);
  update();
}

/**
 * Mounts the 3D F-117A Nighthawk singularity-free Quaternion demo with direct 4D trackball dragging.
 * @param {HTMLElement} f_host Container element where the demo card will be rendered.
 * @returns {void}
 */
export function mountF117QuaternionDemo(f_host) {
  f_host.innerHTML = `
    <div class="demo-card">
      <div class="demo-title">3D Demo B: F-117A Nighthawk — Quaternions (Drag Inside 3D/4D Space!)</div>
      <div class="demo-row">
        <button class="nv-btn" data-axis="x" data-dir="1">Roll +15°</button>
        <button class="nv-btn" data-axis="x" data-dir="-1">Roll -15°</button>
        <button class="nv-btn" data-axis="y" data-dir="1">Pitch +15°</button>
        <button class="nv-btn" data-axis="y" data-dir="-1">Pitch -15°</button>
        <button class="nv-btn" data-axis="z" data-dir="1">Yaw +15°</button>
        <button class="nv-btn" data-axis="z" data-dir="-1">Yaw -15°</button>
        <button class="nv-btn" id="quat-pitch90">Pitch 90° + Yaw</button>
        <button class="nv-btn" id="quat-reset">Reset</button>
      </div>
      <div class="demo-split">
        <div class="rot-canvas-3d" id="quat-stage"></div>
        <div class="rot-matrix-panel">
          <div class="rot-panel-title">Unit Quaternion (q on S³) &amp; Matrix (R)</div>
          <pre id="quat-vec"></pre>
          <pre id="quat-mat"></pre>
          <div class="demo-readout">Drag anywhere in the sky to rotate freely without gimbal lock!</div>
          ${K_AXIS_LEGEND_HTML}
        </div>
      </div>
    </div>
  `;

  const stageEl = f_host.querySelector("#quat-stage");
  const vecEl = f_host.querySelector("#quat-vec");
  const matEl = f_host.querySelector("#quat-mat");

  const { scene, camera, renderer, pivot, roboticsFrame } = createNighthawkDesertStage(
    stageEl,
    K_STAGE_HEIGHT_PX,
    K_MIN_STAGE_W_PX,
    K_DEFAULT_STAGE_W_PX,
  );
  camera.position.set(K_BYO_CAM_OFFSET_X, K_F117_ALTITUDE + K_BYO_CAM_OFFSET_Y, K_BYO_CAM_OFFSET_Z);
  camera.lookAt(0, K_F117_ALTITUDE, 0);

  // Replace default simple AxesHelper with realistic graduated world & body attitude frames
  const defaultAxes = pivot.children.find((ch) => ch.isAxesHelper);
  if (defaultAxes) pivot.remove(defaultAxes);
  const worldRefFrame = createGraduatedAxesGroup(0.32);
  roboticsFrame.add(worldRefFrame);
  pivot.add(createGraduatedAxesGroup(0.92));
  let qState = quatMultiply(quatFromAxisAngle(0, 0, 1, 40), quatFromAxisAngle(0, 1, 0, 30));

  const update = () => {
    const mat3 = quaternionToMat3(qState);
    applyMat3ToObject(pivot, mat3);
    const norm = Math.hypot(qState.w, qState.x, qState.y, qState.z);
    vecEl.textContent = `q = [${qState.w.toFixed(3)}, ${qState.x.toFixed(3)}i, ${qState.y.toFixed(3)}j, ${qState.z.toFixed(3)}k]  |q|=${norm.toFixed(4)}`;
    matEl.textContent = formatMatrix3(mat3);
    renderer.render(scene, camera);
  };

  attachDirectDragRotation(renderer.domElement, (dx, dy) => {
    const qYaw = quatFromAxisAngle(0, 0, 1, dx * K_DRAG_SENSITIVITY_DEG);
    const qPitch = quatFromAxisAngle(0, 1, 0, dy * K_DRAG_SENSITIVITY_DEG);
    qState = quatMultiply(qYaw, quatMultiply(qPitch, qState));
    update();
  });

  f_host.querySelectorAll("button[data-axis]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const axis = btn.dataset.axis;
      const deg = Number(btn.dataset.dir) * K_QUAT_STEP_DEG;
      const dq = quatFromAxisAngle(axis === "x" ? 1 : 0, axis === "y" ? 1 : 0, axis === "z" ? 1 : 0, deg);
      qState = quatMultiply(qState, dq);
      update();
    });
  });

  f_host.querySelector("#quat-pitch90").addEventListener("click", () => {
    const qp = quatFromAxisAngle(0, 1, 0, 90);
    const qy = quatFromAxisAngle(0, 0, 1, 40);
    qState = quatMultiply(qy, qp);
    update();
  });

  f_host.querySelector("#quat-reset").addEventListener("click", () => {
    qState = { w: 1, x: 0, y: 0, z: 0 };
    update();
  });

  observeThreeResize(stageEl, camera, renderer, K_STAGE_HEIGHT_PX, K_MIN_STAGE_W_PX, update);
  update();
}

/**
 * Mounts the Bring-Your-Own 3x3 Matrix or Quaternion F-117A Nighthawk sandbox.
 * @param {HTMLElement} f_host Container element where the demo card will be rendered.
 * @returns {void}
 */
export function mountF117ByoDemo(f_host) {
  f_host.innerHTML = `
    <div class="demo-card">
      <div class="demo-title">3D Demo C: Bring Your Own Matrix, Quaternion, or Euler Angles!</div>
      <div class="demo-row">
        <button class="nv-btn" id="byo-mode-mat">Mode: 3x3 Matrix</button>
        <button class="nv-btn" id="byo-mode-quat">Mode: Quaternion [w, x, y, z]</button>
        <button class="nv-btn" id="byo-mode-euler">Mode: Euler Angles (X, Y, Z)</button>
        <button class="nv-btn" id="byo-reset">Reset</button>
      </div>
      <div class="demo-split">
        <div class="rot-canvas-3d" id="byo-stage"></div>
        <div class="rot-matrix-panel">
          <div class="rot-panel-title" id="byo-panel-title">Enter 3x3 Rotation Matrix (R)</div>
          <div class="byo-grid-3x3" id="byo-mat-grid">
            <input type="number" step="0.01" value="1" /><input type="number" step="0.01" value="0" /><input type="number" step="0.01" value="0" />
            <input type="number" step="0.01" value="0" /><input type="number" step="0.01" value="1" /><input type="number" step="0.01" value="0" />
            <input type="number" step="0.01" value="0" /><input type="number" step="0.01" value="0" /><input type="number" step="0.01" value="1" />
          </div>
          <div class="byo-grid-quat hidden" id="byo-quat-grid">
            <label>w <input type="number" step="0.01" value="1" /></label>
            <label>x (i) <input type="number" step="0.01" value="0" /></label>
            <label>y (j) <input type="number" step="0.01" value="0" /></label>
            <label>z (k) <input type="number" step="0.01" value="0" /></label>
          </div>
          <div class="byo-euler-box hidden" id="byo-euler-box">
            <div class="byo-grid-euler">
              <label>X Roll (°) <input id="byo-ang-x" type="number" step="1" value="0" /></label>
              <label>Y Pitch (°) <input id="byo-ang-y" type="number" step="1" value="0" /></label>
              <label>Z Yaw (°) <input id="byo-ang-z" type="number" step="1" value="0" /></label>
            </div>
            <div class="byo-seq-list" id="byo-seq-list"></div>
          </div>
          <button class="nv-btn" id="byo-apply">Apply to F-117A</button>
          <div class="demo-readout" id="byo-status"></div>
          ${K_AXIS_LEGEND_HTML}
        </div>
      </div>
      <div class="byo-snippet-box">
        <div class="demo-row">
          <strong class="rot-panel-title">Export Box Rotation Snippet:</strong>
          <select id="byo-lang">
            <option value="cpp" selected>C++20 (rbwd::math)</option>
            <option value="python">Python (NumPy)</option>
            <option value="js">JavaScript</option>
          </select>
          <button class="nv-btn" id="byo-copy">Copy Snippet</button>
          <span class="demo-readout" id="byo-copy-status"></span>
        </div>
        <pre class="byo-snippet-code" id="byo-snippet-code"></pre>
      </div>
    </div>
  `;

  const stageEl = f_host.querySelector("#byo-stage");
  const titleEl = f_host.querySelector("#byo-panel-title");
  const matGridEl = f_host.querySelector("#byo-mat-grid");
  const quatGridEl = f_host.querySelector("#byo-quat-grid");
  const eulerBoxEl = f_host.querySelector("#byo-euler-box");
  const seqListEl = f_host.querySelector("#byo-seq-list");
  const angXEl = f_host.querySelector("#byo-ang-x");
  const angYEl = f_host.querySelector("#byo-ang-y");
  const angZEl = f_host.querySelector("#byo-ang-z");
  const statusEl = f_host.querySelector("#byo-status");
  const langEl = f_host.querySelector("#byo-lang");
  const copyBtn = f_host.querySelector("#byo-copy");
  const copyStatusEl = f_host.querySelector("#byo-copy-status");
  const snippetCodeEl = f_host.querySelector("#byo-snippet-code");
  const matInputs = Array.from(matGridEl.querySelectorAll("input"));
  const quatInputs = Array.from(quatGridEl.querySelectorAll("input"));

  const { scene, camera, renderer, pivot, roboticsFrame } = createNighthawkDesertStage(
    stageEl,
    K_STAGE_HEIGHT_PX,
    K_MIN_STAGE_W_PX,
    K_DEFAULT_STAGE_W_PX,
  );
  camera.position.set(K_BYO_CAM_OFFSET_X, K_F117_ALTITUDE + K_BYO_CAM_OFFSET_Y, K_BYO_CAM_OFFSET_Z);
  camera.lookAt(0, K_F117_ALTITUDE, 0);

  const defaultAxes = pivot.children.find((ch) => ch.isAxesHelper);
  if (defaultAxes) pivot.remove(defaultAxes);
  const worldRefFrame = createGraduatedAxesGroup(0.32);
  roboticsFrame.add(worldRefFrame);
  pivot.add(createGraduatedAxesGroup(0.92));

  let mode = "mat";
  let eulerSeq = ["x", "y", "z"];
  let lastAppliedMat = composeEulerMatrix(0, 0, 0, "PYR");
  let lastAppliedQuat = { w: 1, x: 0, y: 0, z: 0 };

  const axisNames = { x: "X (Roll)", y: "Y (Pitch)", z: "Z (Yaw)" };

  const renderSeqList = () => {
    seqListEl.innerHTML = eulerSeq
      .map(
        (axis, idx) => `
          <div class="byo-seq-item">
            <span>${idx + 1}. ${axisNames[axis]}</span>
            <div class="byo-seq-btns">
              <button class="nv-btn" data-move="${idx}" data-dir="-1" ${idx === 0 ? "disabled" : ""} title="Move Up">▲</button>
              <button class="nv-btn" data-move="${idx}" data-dir="1" ${idx === 2 ? "disabled" : ""} title="Move Down">▼</button>
            </div>
          </div>
        `,
      )
      .join("");
  };

  const setMatInputs = (f_m) => {
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        matInputs[r * 3 + c].value = f_m[r][c].toFixed(3);
      }
    }
  };

  const setQuatInputs = (f_q) => {
    [f_q.w, f_q.x, f_q.y, f_q.z].forEach((val, idx) => {
      quatInputs[idx].value = val.toFixed(3);
    });
  };

  const updateSnippet = () => {
    const angles = {
      x: Number(angXEl.value) || 0,
      y: Number(angYEl.value) || 0,
      z: Number(angZEl.value) || 0,
    };
    snippetCodeEl.textContent = generateRotationSnippet(langEl.value, mode, {
      mat: lastAppliedMat,
      quat: lastAppliedQuat,
      angles,
      seq: eulerSeq,
    });
  };

  const applyCurrent = () => {
    if (mode === "mat") {
      const vals = matInputs.map((el) => Number(el.value) || 0);
      const mat = [
        [vals[0], vals[1], vals[2]],
        [vals[3], vals[4], vals[5]],
        [vals[6], vals[7], vals[8]],
      ];
      lastAppliedMat = mat;
      const { det, orthoError } = analyzeMat3(mat);
      applyMat3ToObject(pivot, mat);
      const isPureRot = orthoError <= K_BYO_ORTHO_TOL && Math.abs(det - 1) <= K_BYO_DET_TOL;
      if (isPureRot) {
        statusEl.innerHTML = `<span style="color:#9ece6a">Valid SO(3) rotation · det=${det.toFixed(3)} · err=${orthoError.toFixed(4)}</span>`;
      } else {
        statusEl.innerHTML = `<span style="color:#ff9e64">Non-orthogonal or reflection! det=${det.toFixed(3)} · |R^T R - I|=${orthoError.toFixed(3)}</span>`;
      }
    } else if (mode === "quat") {
      const raw = {
        w: Number(quatInputs[0].value) || 0,
        x: Number(quatInputs[1].value) || 0,
        y: Number(quatInputs[2].value) || 0,
        z: Number(quatInputs[3].value) || 0,
      };
      const norm = Math.hypot(raw.w, raw.x, raw.y, raw.z);
      const mat = quaternionToMat3(raw);
      lastAppliedMat = mat;
      lastAppliedQuat = raw;
      applyMat3ToObject(pivot, mat);
      if (norm <= 0) {
        statusEl.innerHTML = `<span style="color:#f7768e">Zero quaternion — falling back to Identity</span>`;
      } else {
        const note = Math.abs(norm - 1) > K_BYO_ORTHO_TOL ? ` (auto-normalized from |q|=${norm.toFixed(3)})` : "";
        statusEl.innerHTML = `<span style="color:#9ece6a">Applied q on S³${note}</span>`;
      }
    } else {
      const angles = {
        x: Number(angXEl.value) || 0,
        y: Number(angYEl.value) || 0,
        z: Number(angZEl.value) || 0,
      };
      const mat = composeEulerSequence(angles, eulerSeq);
      lastAppliedMat = mat;
      lastAppliedQuat = mat3ToQuaternion(mat);
      applyMat3ToObject(pivot, mat);
      statusEl.innerHTML = `<span style="color:#9ece6a">Order: ${eulerSeq.map((a) => `${a.toUpperCase()}(${angles[a]}°)`).join(" -> ")}</span>`;
    }
    updateSnippet();
    renderer.render(scene, camera);
  };

  const switchMode = (f_nextMode, f_title) => {
    mode = f_nextMode;
    titleEl.textContent = f_title;
    if (mode === "mat") {
      setMatInputs(lastAppliedMat);
    } else if (mode === "quat") {
      lastAppliedQuat = mat3ToQuaternion(lastAppliedMat);
      setQuatInputs(lastAppliedQuat);
    }
    matGridEl.classList.toggle("hidden", mode !== "mat");
    quatGridEl.classList.toggle("hidden", mode !== "quat");
    eulerBoxEl.classList.toggle("hidden", mode !== "euler");
    applyCurrent();
  };

  f_host.querySelector("#byo-mode-mat").addEventListener("click", () => switchMode("mat", "Enter 3x3 Rotation Matrix (R)"));
  f_host.querySelector("#byo-mode-quat").addEventListener("click", () => switchMode("quat", "Enter Quaternion [w, x, y, z]"));
  f_host.querySelector("#byo-mode-euler").addEventListener("click", () => switchMode("euler", "Enter Euler Angles & Order (X, Y, Z)"));

  seqListEl.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-move]");
    if (!btn) return;
    const idx = Number(btn.dataset.move);
    const dir = Number(btn.dataset.dir);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= eulerSeq.length) return;
    const copy = [...eulerSeq];
    const tmp = copy[idx];
    copy[idx] = copy[swapIdx];
    copy[swapIdx] = tmp;
    eulerSeq = copy;
    renderSeqList();
    applyCurrent();
  });

  f_host.querySelector("#byo-reset").addEventListener("click", () => {
    lastAppliedMat = composeEulerMatrix(0, 0, 0, "PYR");
    lastAppliedQuat = { w: 1, x: 0, y: 0, z: 0 };
    setMatInputs(lastAppliedMat);
    setQuatInputs(lastAppliedQuat);
    angXEl.value = "0";
    angYEl.value = "0";
    angZEl.value = "0";
    eulerSeq = ["x", "y", "z"];
    renderSeqList();
    applyCurrent();
  });

  langEl.addEventListener("change", updateSnippet);
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(snippetCodeEl.textContent);
      copyStatusEl.textContent = "Copied!";
    } catch {
      copyStatusEl.textContent = "Select & copy from box below";
    }
    setTimeout(() => {
      if (document.body.contains(copyStatusEl)) copyStatusEl.textContent = "";
    }, 2000);
  });

  f_host.querySelector("#byo-apply").addEventListener("click", applyCurrent);
  observeThreeResize(stageEl, camera, renderer, K_STAGE_HEIGHT_PX, K_MIN_STAGE_W_PX, applyCurrent);
  renderSeqList();
  applyCurrent();
}

const K_SPHERE_SLERP_ENDPOINTS = {
  a: { roll: 0, pitch: -30, yaw: 0 },
  b: { roll: 180, pitch: -30, yaw: 180 },
};

/**
 * Mounts a 3D unit-sphere path comparison between Quaternion SLERP, Euler Lerp, and Matrix Lerp.
 * @param {HTMLElement} f_host Target demo container element.
 * @returns {void}
 */
export function mountSphereSlerpDemo(f_host) {
  f_host.innerHTML = `
    <div class="demo-card">
      <div class="demo-title">3D Sphere Paths: Quaternion SLERP vs. Euler Lerp vs. Matrix Lerp</div>
      <div class="demo-row" style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <span style="white-space:nowrap; font-family:monospace;">t = <strong id="slerp-t-val">0.00</strong></span>
        <input id="slerp-t" type="range" min="0" max="1" step="0.005" value="0" style="width:170px; margin:0; vertical-align:middle;" />
        <button class="nv-btn" id="slerp-play">Play</button>
        <button class="nv-btn" id="slerp-reset">Reset</button>
        <span class="demo-readout" id="slerp-wasm-badge" style="margin-left:auto;"></span>
      </div>
      <div style="position:relative; width:100%;">
        <div class="rot-canvas-3d" id="slerp-stage" style="width:100%;"></div>
        <div id="slerp-hud" style="position:absolute; top:10px; left:12px; pointer-events:none; background:rgba(22,22,30,0.82); border:1px solid #3b4261; border-radius:6px; padding:8px 11px; font-family:monospace; font-size:12px; line-height:1.45; color:#c0caf5; max-width:340px;">
          <div id="slerp-err-readout"></div>
          <div id="slerp-euler-readout"></div>
          <div id="slerp-mat-readout"></div>
          <div id="slerp-why-readout" style="margin-top:5px; color:#9aa5ce; font-size:11px;"></div>
        </div>
      </div>
    </div>
  `;

  const tSliderEl = f_host.querySelector("#slerp-t");
  const tValEl = f_host.querySelector("#slerp-t-val");
  const playBtn = f_host.querySelector("#slerp-play");
  const resetBtn = f_host.querySelector("#slerp-reset");
  const badgeEl = f_host.querySelector("#slerp-wasm-badge");
  const stageEl = f_host.querySelector("#slerp-stage");
  const errReadoutEl = f_host.querySelector("#slerp-err-readout");
  const eulerReadoutEl = f_host.querySelector("#slerp-euler-readout");
  const matReadoutEl = f_host.querySelector("#slerp-mat-readout");
  const whyReadoutEl = f_host.querySelector("#slerp-why-readout");

  const { scene, camera, renderer } = createThreeStage(stageEl, {
    heightPx: K_STAGE_HEIGHT_PX + 40,
    minWidthPx: K_MIN_STAGE_W_PX,
    defaultWidthPx: 720,
  });
  scene.background = new THREE.Color(0x16161e);
  camera.position.set(0.0, 2.05, 4.45);
  camera.lookAt(0, 0, 0);
  const controls = new OrbitControls(camera, renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.4);
  dirLight.position.set(3, 5, 4);
  scene.add(dirLight);

  const roboticsFrame = createRoboticsWorldFrame(0);
  scene.add(roboticsFrame);

  const sphereGroup = new THREE.Group();
  sphereGroup.position.set(0, -1.35, 0);
  roboticsFrame.add(sphereGroup);

  const unitSphere = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 24),
    new THREE.MeshBasicMaterial({ color: 0x292e42, transparent: true, opacity: 0.28, depthWrite: false }),
  );
  const sphereWire = new THREE.Mesh(
    new THREE.SphereGeometry(1.002, 18, 12),
    new THREE.MeshBasicMaterial({ color: 0x414868, wireframe: true, transparent: true, opacity: 0.45 }),
  );
  sphereGroup.add(unitSphere);
  sphereGroup.add(sphereWire);
  sphereGroup.add(new THREE.AxesHelper(1.25));

  const K_SAMPLES = 64;
  const { a, b } = K_SPHERE_SLERP_ENDPOINTS;
  const matA = composeEulerMatrix(a.roll, a.pitch, a.yaw, "PYR");
  const matB = composeEulerMatrix(b.roll, b.pitch, b.yaw, "PYR");
  const qA = mat3ToQuaternion(matA);
  const qB = mat3ToQuaternion(matB);

  const vecFromMat = (f_m) => new THREE.Vector3(f_m[0][0], f_m[1][0], f_m[2][0]);
  const lerpMat3 = (f_t) =>
    matA.map((row, r) => row.map((val, c) => val + f_t * (matB[r][c] - val)));

  const slerpPts = [];
  const eulerPts = [];
  const matPts = [];
  for (let i = 0; i <= K_SAMPLES; i += 1) {
    const s = i / K_SAMPLES;
    slerpPts.push(vecFromMat(quaternionToMat3(quatSlerp(qA, qB, s))));
    eulerPts.push(
      vecFromMat(
        composeEulerMatrix(
          a.roll + s * (b.roll - a.roll),
          a.pitch + s * (b.pitch - a.pitch),
          a.yaw + s * (b.yaw - a.yaw),
          "PYR",
        ),
      ),
    );
    matPts.push(vecFromMat(lerpMat3(s)));
  }

  const pathLength = (f_pts) => {
    let total = 0;
    for (let i = 1; i < f_pts.length; i += 1) total += f_pts[i].distanceTo(f_pts[i - 1]);
    return total;
  };
  const lenSlerp = pathLength(slerpPts);
  const lenEuler = pathLength(eulerPts);
  const lenMat = pathLength(matPts);
  const eulerExtraPct = ((lenEuler - lenSlerp) / lenSlerp) * 100;
  const matShortPct = ((lenSlerp - lenMat) / lenSlerp) * 100;

  sphereGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(slerpPts), new THREE.LineBasicMaterial({ color: 0x7dcfff })));
  sphereGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(eulerPts), new THREE.LineBasicMaterial({ color: 0xff7a59 })));
  sphereGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(matPts), new THREE.LineBasicMaterial({ color: 0xbb9af7 })));

  const makeMarker = (f_color, f_r = 0.045) =>
    new THREE.Mesh(new THREE.SphereGeometry(f_r, 16, 12), new THREE.MeshBasicMaterial({ color: f_color }));

  const markerStart = makeMarker(0x9ece6a, 0.04);
  const markerEnd = makeMarker(0xe0af68, 0.04);
  markerStart.position.copy(vecFromMat(matA));
  markerEnd.position.copy(vecFromMat(matB));
  sphereGroup.add(markerStart);
  sphereGroup.add(markerEnd);

  const dotSlerp = makeMarker(0x7dcfff, 0.052);
  const dotEuler = makeMarker(0xff7a59, 0.048);
  const dotMat = makeMarker(0xbb9af7, 0.045);
  sphereGroup.add(dotSlerp);
  sphereGroup.add(dotEuler);
  sphereGroup.add(dotMat);

  const quatJetPivot = new THREE.Group();
  quatJetPivot.position.set(0, 1.45, 0);
  quatJetPivot.scale.setScalar(1.1);
  roboticsFrame.add(quatJetPivot);

  const eulerJetPivot = new THREE.Group();
  eulerJetPivot.position.set(0, 1.45, 0);
  eulerJetPivot.scale.setScalar(1.1);
  roboticsFrame.add(eulerJetPivot);

  const cyanJetMat = new THREE.MeshStandardMaterial({
    color: 0x45a3d8,
    flatShading: true,
    roughness: 0.4,
    metalness: 0.35,
    side: THREE.DoubleSide,
  });
  const redGhostMat = new THREE.MeshBasicMaterial({
    color: 0xff7a59,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  quatJetPivot.add(new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 0), 1.05, 0x7dcfff, 0.15, 0.1));
  eulerJetPivot.add(new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 0), 1.05, 0xff7a59, 0.15, 0.1));

  let playing = false;
  let rafId = null;
  let lastFrameMs = 0;
  let tCurrent = 0;
  const K_SLERP_DURATION_S = 5.0;

  const updateBadge = () => {
    badgeEl.innerHTML = isRotationWasmReady()
      ? '<span style="color:#9ece6a">WASM: rbwd::math active</span>'
      : '<span style="color:#e0af68">JS fallback</span>';
  };

  const renderScene = () => {
    const t = tCurrent;
    tSliderEl.value = t.toFixed(3);
    tValEl.textContent = t.toFixed(2);

    const qT = quatSlerp(qA, qB, t);
    const mSlerp = quaternionToMat3(qT);
    const roll = a.roll + t * (b.roll - a.roll);
    const pitch = a.pitch + t * (b.pitch - a.pitch);
    const yaw = a.yaw + t * (b.yaw - a.yaw);
    const mEuler = composeEulerMatrix(roll, pitch, yaw, "PYR");
    const mLerp = lerpMat3(t);

    const pSlerp = vecFromMat(mSlerp);
    const pEuler = vecFromMat(mEuler);
    const pMat = vecFromMat(mLerp);

    dotSlerp.position.copy(pSlerp);
    dotEuler.position.copy(pEuler);
    dotMat.position.copy(pMat);
    applyMat3ToObject(quatJetPivot, mSlerp);
    applyMat3ToObject(eulerJetPivot, mEuler);

    const qE = mat3ToQuaternion(mEuler);
    const dot = Math.min(1, Math.abs(qE.w * qT.w + qE.x * qT.x + qE.y * qT.y + qE.z * qT.z));
    const eulerErrDeg = (2 * Math.acos(dot) * 180) / Math.PI;
    const matDet = analyzeMat3(mLerp).det;

    errReadoutEl.innerHTML = `<span style="color:#7dcfff">━━ SLERP:</span> L=${lenSlerp.toFixed(3)} rad (shortest geodesic) · |v|=${pSlerp.length().toFixed(3)}`;
    eulerReadoutEl.innerHTML = `<span style="color:#ff7a59">━━ Euler:</span> L=${lenEuler.toFixed(3)} (+${eulerExtraPct.toFixed(1)}%) · err=${eulerErrDeg.toFixed(1)}° · |v|=${pEuler.length().toFixed(3)}`;
    matReadoutEl.innerHTML = `<span style="color:#bb9af7">━━ Matrix:</span> L=${lenMat.toFixed(3)} (-${matShortPct.toFixed(1)}% chord) · |v|=${pMat.length().toFixed(3)} · det=${matDet.toFixed(2)}`;
    whyReadoutEl.textContent = "Why: Euler bends off the great circle; Matrix Lerp cuts inside the sphere (shrinking |v| < 1).";
    updateBadge();
    if (controls) controls.update();
    renderer.render(scene, camera);
  };

  const tick = (f_nowMs) => {
    if (!playing || !document.body.contains(f_host)) {
      playing = false;
      playBtn.textContent = "Play";
      return;
    }
    const dtS = lastFrameMs > 0 ? Math.min((f_nowMs - lastFrameMs) / 1000, 0.05) : 0;
    lastFrameMs = f_nowMs;
    tCurrent = Math.min(1, tCurrent + dtS / K_SLERP_DURATION_S);
    renderScene();
    if (tCurrent >= 1) {
      playing = false;
      playBtn.textContent = "Play";
      return;
    }
    rafId = requestAnimationFrame(tick);
  };

  playBtn.addEventListener("click", () => {
    playing = !playing;
    playBtn.textContent = playing ? "Pause" : "Play";
    if (playing) {
      if (tCurrent >= 1) tCurrent = 0;
      lastFrameMs = performance.now();
      rafId = requestAnimationFrame(tick);
    } else if (rafId) {
      cancelAnimationFrame(rafId);
    }
  });

  resetBtn.addEventListener("click", () => {
    playing = false;
    playBtn.textContent = "Play";
    if (rafId) cancelAnimationFrame(rafId);
    tCurrent = 0;
    renderScene();
  });

  tSliderEl.addEventListener("input", () => {
    tCurrent = Number(tSliderEl.value);
    renderScene();
  });
  if (controls) controls.addEventListener("change", () => renderer.render(scene, camera));
  observeThreeResize(stageEl, camera, renderer, K_STAGE_HEIGHT_PX + 40, K_MIN_STAGE_W_PX, renderScene);

  loadF117NighthawkModel(quatJetPivot, () => {
    quatJetPivot.traverse((ch) => {
      if (ch.isMesh) ch.material = cyanJetMat;
    });
    renderScene();
  });
  loadF117NighthawkModel(eulerJetPivot, () => {
    eulerJetPivot.traverse((ch) => {
      if (ch.isMesh) ch.material = redGhostMat;
    });
    renderScene();
  });

  initRotationWasm("wasm/rbwd_rotation.wasm").then(() => {
    if (document.body.contains(f_host)) renderScene();
  });
  renderScene();
}
