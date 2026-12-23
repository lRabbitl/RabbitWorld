// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import * as THREE from "three";
import { attachDirectDragRotation, createThreeStage, observeThreeResize } from "../../core/threeStage.js?v=53";
import { loadF117NighthawkModel } from "../../models/f117Nighthawk.js?v=54";
import { applyMat3ToObject, buildTwilightNevadaDesert } from "../../models/nevadaDesert.js?v=53";
import {
  composeEulerMatrix,
  formatMatrix3,
  quatFromAxisAngle,
  quaternionToMat3,
  quatMultiply,
} from "../../physics/rotationPort.js?v=53";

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

/**
 * Creates a twilight Nevada desert stage with an airborne F-117A Nighthawk pivot.
 * @param {HTMLElement} f_stageEl Target DOM container for the WebGL canvas.
 * @param {number} f_heightPx Logical height (px).
 * @param {number} f_minW Minimum width (px).
 * @param {number} f_defW Fallback width (px).
 * @param {() => void} [f_onModelLoaded] Optional callback invoked once the F-117A `.obj` loads.
 * @returns {{scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer, pivot: THREE.Group}} Scene objects.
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

  const pivot = new THREE.Group();
  pivot.position.set(0, K_F117_ALTITUDE, 0);
  pivot.add(new THREE.AxesHelper(K_AXES_HELPER_LEN));
  loadF117NighthawkModel(pivot, () => {
    if (f_onModelLoaded) f_onModelLoaded();
    else stage.renderer.render(stage.scene, stage.camera);
  });
  stage.scene.add(pivot);

  return { ...stage, pivot };
}

/**
 * Mounts three side-by-side F-117A Nighthawk mini-viewports demonstrating Roll (Z), Pitch (X), and Yaw (Y).
 * @param {HTMLElement} f_host Container element where the demo card will be rendered.
 * @returns {void}
 */
export function mountF117AxesDemo(f_host) {
  f_host.innerHTML = `
    <div class="demo-card">
      <div class="demo-title">Visualizing the Three 3D Axes: Roll (Z), Pitch (X) &amp; Yaw (Y)</div>
      <div class="rot-axes-grid">
        <div class="rot-panel-box">
          <div class="rot-panel-title">Roll (Z-axis) — Tilt Wings</div>
          <div class="rot-canvas-3d" id="axis-roll-stage"></div>
        </div>
        <div class="rot-panel-box">
          <div class="rot-panel-title">Pitch (X-axis) — Nose Up/Down</div>
          <div class="rot-canvas-3d" id="axis-pitch-stage"></div>
        </div>
        <div class="rot-panel-box">
          <div class="rot-panel-title">Yaw (Y-axis) — Nose Left/Right</div>
          <div class="rot-canvas-3d" id="axis-yaw-stage"></div>
        </div>
      </div>
    </div>
  `;

  const specs = [
    { id: "#axis-roll-stage", axis: "z" },
    { id: "#axis-pitch-stage", axis: "x" },
    { id: "#axis-yaw-stage", axis: "y" },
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
        <label>Roll (Z): <strong id="eul-r-lbl">0°</strong>
          <input id="eul-r" type="range" min="-180" max="180" step="1" value="0" />
        </label>
        <label>Pitch (X): <strong id="eul-p-lbl">30°</strong>
          <input id="eul-p" type="range" min="-90" max="90" step="1" value="30" />
        </label>
        <label>Yaw (Y): <strong id="eul-y-lbl">40°</strong>
          <input id="eul-y" type="range" min="-180" max="180" step="1" value="40" />
        </label>
      </div>
      <div class="demo-row">
        <label>Rotation Sequence:
          <select id="eul-order">
            <option value="PYR" selected>Pitch (X) then Yaw (Y) [R_y · R_x · R_z]</option>
            <option value="YPR">Yaw (Y) then Pitch (X) [R_x · R_y · R_z]</option>
            <option value="RPY">Pitch (X) then Roll (Z) then Yaw (Y)</option>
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
        <button class="nv-btn" data-axis="z" data-dir="1">Roll +15°</button>
        <button class="nv-btn" data-axis="z" data-dir="-1">Roll -15°</button>
        <button class="nv-btn" data-axis="x" data-dir="1">Pitch +15°</button>
        <button class="nv-btn" data-axis="x" data-dir="-1">Pitch -15°</button>
        <button class="nv-btn" data-axis="y" data-dir="1">Yaw +15°</button>
        <button class="nv-btn" data-axis="y" data-dir="-1">Yaw -15°</button>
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
        </div>
      </div>
    </div>
  `;

  const stageEl = f_host.querySelector("#quat-stage");
  const vecEl = f_host.querySelector("#quat-vec");
  const matEl = f_host.querySelector("#quat-mat");

  const { scene, camera, renderer, pivot } = createNighthawkDesertStage(
    stageEl,
    K_STAGE_HEIGHT_PX,
    K_MIN_STAGE_W_PX,
    K_DEFAULT_STAGE_W_PX,
  );
  let qState = { w: 1, x: 0, y: 0, z: 0 };

  const update = () => {
    const mat3 = quaternionToMat3(qState);
    applyMat3ToObject(pivot, mat3);
    const norm = Math.hypot(qState.w, qState.x, qState.y, qState.z);
    vecEl.textContent = `q = [${qState.w.toFixed(3)}, ${qState.x.toFixed(3)}i, ${qState.y.toFixed(3)}j, ${qState.z.toFixed(3)}k]  |q|=${norm.toFixed(4)}`;
    matEl.textContent = formatMatrix3(mat3);
    renderer.render(scene, camera);
  };

  attachDirectDragRotation(renderer.domElement, (dx, dy) => {
    const qYaw = quatFromAxisAngle(0, 1, 0, dx * K_DRAG_SENSITIVITY_DEG);
    const qPitch = quatFromAxisAngle(1, 0, 0, dy * K_DRAG_SENSITIVITY_DEG);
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
    const qp = quatFromAxisAngle(1, 0, 0, 90);
    const qy = quatFromAxisAngle(0, 1, 0, 40);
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
