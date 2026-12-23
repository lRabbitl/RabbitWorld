// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import * as THREE from "three";
import { attachDirectDragRotation, createThreeStage, observeThreeResize } from "../../core/threeStage.js?v=53";
import { degToRad } from "../../physics/rotationPort.js?v=53";

const K_STAGE_H_PX = 250;
const K_MIN_STAGE_W_PX = 240;
const K_DEFAULT_STAGE_W_PX = 320;
const K_APPLE_CAM_Z = 3.3;
const K_APPLE_CAM_Y = 1.45;
const K_STATUE_CAM_Y = 2.45;
const K_STATUE_CAM_Z = 4.6;
const K_PERSON_ORBIT_RADIUS = 1.95;
const K_BRUISE_VISIBILITY_DEG = 130;
const K_DRAG_DEG_PER_PX = 0.65;
const K_MAX_APPLE_PITCH_DEG = 55;

/**
 * Builds a low-poly 3D museum visitor figure with head, hair, torso, and camera.
 * @returns {THREE.Group} Three.js group representing the walking observer.
 */
function createObserverPerson() {
  const person = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x3d5a80, flatShading: true });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c7a1, flatShading: true });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1b26, flatShading: true });

  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.34, 8), darkMat);
  legs.position.y = 0.17;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.42, 8), coatMat);
  torso.position.y = 0.54;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), skinMat);
  head.position.y = 0.87;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), darkMat);
  hair.position.y = 0.89;
  const cameraBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.08), darkMat);
  cameraBody.position.set(0, 0.65, -0.15);

  person.add(legs, torso, head, hair, cameraBody);
  return person;
}

/**
 * Populates studio lighting and a reference grid on a perspective demo Three.js scene.
 * @param {HTMLElement} f_el Target DOM container for the canvas.
 * @returns {{scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer}} Lit stage objects.
 */
function createLitPerspectiveStage(f_el) {
  const stage = createThreeStage(f_el, {
    heightPx: K_STAGE_H_PX,
    minWidthPx: K_MIN_STAGE_W_PX,
    defaultWidthPx: K_DEFAULT_STAGE_W_PX,
    fovDeg: 42,
    far: 50,
  });
  stage.scene.background = new THREE.Color(0x0d0e15);
  stage.scene.add(new THREE.HemisphereLight(0xfff4e6, 0x1e2235, 0.75));
  const keyLight = new THREE.DirectionalLight(0xffeedd, 1.35);
  keyLight.position.set(4, 7, 5);
  stage.scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0x7aa2f7, 0.55);
  fillLight.position.set(-4, 3, -3);
  stage.scene.add(fillLight);
  stage.scene.add(new THREE.GridHelper(6, 12, 0x292e42, 0x1a1e2e));
  return stage;
}

/**
 * Builds the low-poly 3D supermarket apple with stem and rear bruise spot.
 * @returns {THREE.Group} Three.js group representing the apple.
 */
function createAppleMesh() {
  const group = new THREE.Group();
  const appleBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xe05252, flatShading: true, roughness: 0.45 }),
  );
  appleBody.scale.set(1, 0.9, 1);
  appleBody.position.y = 0.7;

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.05, 0.25, 6),
    new THREE.MeshStandardMaterial({ color: 0x6b4423, flatShading: true }),
  );
  stem.position.y = 1.35;

  const wormHole = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x3b2414, flatShading: true }),
  );
  wormHole.scale.set(1, 1, 0.35);
  wormHole.position.set(0, 0.72, -0.6);

  const wormMat = new THREE.MeshStandardMaterial({ color: 0x9ece6a, flatShading: true, roughness: 0.4 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1a1b26, flatShading: true });
  const seg1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), wormMat);
  seg1.position.set(0, 0.72, -0.64);
  const seg2 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), wormMat);
  seg2.position.set(0, 0.75, -0.71);
  const seg3 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), wormMat);
  seg3.position.set(0, 0.79, -0.78);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeMat);
  eyeL.position.set(-0.03, 0.82, -0.84);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), eyeMat);
  eyeR.position.set(0.03, 0.82, -0.84);

  group.add(appleBody, stem, wormHole, seg1, seg2, seg3, eyeL, eyeR);
  return group;
}

/**
 * Builds a Michelangelo-inspired contrapposto Carrara marble statue atop a tiered museum pedestal.
 * @returns {THREE.Group} Three.js group representing the statue and pedestal.
 */
function createStatueMesh() {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, flatShading: true, roughness: 0.75 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x4c566a, flatShading: true, roughness: 0.6 });
  const plaqueMat = new THREE.MeshStandardMaterial({ color: 0xd4a448, metalness: 0.6, roughness: 0.35 });
  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xeae6df,
    flatShading: true,
    roughness: 0.38,
    metalness: 0.05,
  });

  // Tiered museum pedestal
  const baseStep = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 1.18), trimMat);
  baseStep.position.y = 0.07;
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.62, 0.92), stoneMat);
  shaft.position.y = 0.45;
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.1, 1.06), trimMat);
  topCap.position.y = 0.81;
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.03), plaqueMat);
  plaque.position.set(0, 0.56, 0.47);

  // Contrapposto marble sculpture
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.08, 12), marbleMat);
  plinth.position.y = 0.9;

  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.62, 8), marbleMat);
  legL.position.set(-0.11, 1.24, 0.02);
  const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.62, 8), marbleMat);
  legR.position.set(0.12, 1.23, 0.06);
  legR.rotation.x = -0.14;

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.2, 9), marbleMat);
  pelvis.position.set(0, 1.58, 0.02);
  const figLeaf = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0x7a9a65, flatShading: true, roughness: 0.55 }),
  );
  figLeaf.scale.set(0.85, 1.15, 0.35);
  figLeaf.position.set(0, 1.54, 0.18);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.46, 10), marbleMat);
  chest.position.set(0, 1.88, 0.02);
  chest.rotation.z = -0.04;

  // Right arm joint hierarchy (shoulder -> upper arm -> forearm)
  const rightShoulder = new THREE.Group();
  rightShoulder.position.set(0.24, 2.04, 0.02);
  rightShoulder.rotation.z = 0.12;
  rightShoulder.add(new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), marbleMat));
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.045, 0.48, 8), marbleMat);
  armR.position.y = -0.24;
  rightShoulder.add(armR);

  // Left arm joint hierarchy (shoulder -> upper arm -> elbow -> forearm bent toward chest)
  const leftShoulder = new THREE.Group();
  leftShoulder.position.set(-0.24, 2.04, 0.02);
  leftShoulder.rotation.set(-0.25, 0, -0.22);
  leftShoulder.add(new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), marbleMat));
  const upperArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.25, 8), marbleMat);
  upperArmL.position.y = -0.125;
  leftShoulder.add(upperArmL);

  const leftElbow = new THREE.Group();
  leftElbow.position.y = -0.25;
  leftElbow.rotation.set(-1.35, 0, 0.55);
  leftElbow.add(new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), marbleMat));
  const forearmL = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.24, 8), marbleMat);
  forearmL.position.y = -0.12;
  leftElbow.add(forearmL);
  leftShoulder.add(leftElbow);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.12, 8), marbleMat);
  neck.position.set(0, 2.15, 0.02);
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.155, 1), marbleMat);
  head.position.set(0.02, 2.31, 0.04);
  head.rotation.y = 0.28;
  const curls = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 0), marbleMat);
  curls.position.set(0.01, 2.35, -0.01);

  group.add(
    baseStep,
    shaft,
    topCap,
    plaque,
    plinth,
    legL,
    legR,
    pelvis,
    figLeaf,
    chest,
    rightShoulder,
    leftShoulder,
    neck,
    head,
    curls,
  );
  return group;
}

/**
 * Mounts two separate side-by-side 3D viewports: rotating an Apple vs. walking a person around a static Statue.
 * @param {HTMLElement} f_host Container element where the demo card will be rendered.
 * @returns {void}
 */
export function mountRotationPerspectiveDemo(f_host) {
  f_host.innerHTML = `
    <div class="demo-card">
      <div class="demo-title">Interactive Demo: Rotate the Object (Apple) vs. Rotate the Observer (Museum Statue)</div>
      <div class="demo-split">
        <div class="rot-panel-box">
          <div class="rot-panel-title">1. Supermarket Apple (Drag to Spin Apple) · <strong id="persp-apple-lbl">0°</strong></div>
          <div class="rot-canvas-3d" id="persp-apple-stage"></div>
          <div class="demo-readout" id="persp-apple-readout"></div>
        </div>
        <div class="rot-panel-box">
          <div class="rot-panel-title">2. Museum Statue (Drag to Walk Around) · <strong id="persp-statue-lbl">0°</strong></div>
          <div class="rot-canvas-3d" id="persp-statue-stage"></div>
          <div class="demo-readout" id="persp-statue-readout"></div>
        </div>
      </div>
    </div>
  `;

  const appleStage = f_host.querySelector("#persp-apple-stage");
  const statueStage = f_host.querySelector("#persp-statue-stage");
  const appleLbl = f_host.querySelector("#persp-apple-lbl");
  const statueLbl = f_host.querySelector("#persp-statue-lbl");
  const appleReadout = f_host.querySelector("#persp-apple-readout");
  const statueReadout = f_host.querySelector("#persp-statue-readout");

  const appleView = createLitPerspectiveStage(appleStage);
  appleView.camera.position.set(0, K_APPLE_CAM_Y, K_APPLE_CAM_Z);
  appleView.camera.lookAt(0, 0.72, 0);
  const appleGroup = createAppleMesh();
  appleView.scene.add(appleGroup);

  const statueView = createLitPerspectiveStage(statueStage);
  statueView.camera.position.set(0, K_STATUE_CAM_Y, K_STATUE_CAM_Z);
  statueView.camera.lookAt(0, 1.15, 0);
  statueView.scene.add(createStatueMesh());
  const person = createObserverPerson();
  statueView.scene.add(person);

  let appleYawDeg = 0;
  let applePitchDeg = 0;
  let statueWalkDeg = 0;

  const normalizeAngleDeg = (f_deg) => ((((f_deg + 180) % 360) + 360) % 360) - 180;

  const updateApple = () => {
    const wrapped = Math.round(normalizeAngleDeg(appleYawDeg));
    appleLbl.textContent = `${wrapped}°`;
    appleGroup.rotation.set(degToRad(applePitchDeg), degToRad(appleYawDeg), 0);
    appleReadout.innerHTML =
      Math.abs(wrapped) > K_BRUISE_VISIBILITY_DEG
        ? `<span style="color:#ff9e64">Unknown tenant found, ewwww!</span>`
        : `<span>Drag inside canvas · Apple rotated ${wrapped}°</span>`;
    appleView.renderer.render(appleView.scene, appleView.camera);
  };

  const updateStatue = () => {
    const wrapped = Math.round(normalizeAngleDeg(statueWalkDeg));
    const rad = degToRad(statueWalkDeg);
    statueLbl.textContent = `${wrapped}°`;
    person.position.set(Math.sin(rad) * K_PERSON_ORBIT_RADIUS, 0, Math.cos(rad) * K_PERSON_ORBIT_RADIUS);
    person.lookAt(0, 0.55, 0);
    statueReadout.innerHTML = `<span>Drag inside canvas · Person walked to ${wrapped}°</span>`;
    statueView.renderer.render(statueView.scene, statueView.camera);
  };

  attachDirectDragRotation(appleView.renderer.domElement, (dx, dy) => {
    appleYawDeg += dx * K_DRAG_DEG_PER_PX;
    applePitchDeg = Math.min(K_MAX_APPLE_PITCH_DEG, Math.max(-K_MAX_APPLE_PITCH_DEG, applePitchDeg + dy * K_DRAG_DEG_PER_PX));
    updateApple();
  });
  appleView.renderer.domElement.addEventListener("dblclick", () => {
    appleYawDeg = 0;
    applePitchDeg = 0;
    updateApple();
  });

  attachDirectDragRotation(statueView.renderer.domElement, (dx) => {
    statueWalkDeg += dx * K_DRAG_DEG_PER_PX;
    updateStatue();
  });
  statueView.renderer.domElement.addEventListener("dblclick", () => {
    statueWalkDeg = 0;
    updateStatue();
  });

  observeThreeResize(appleStage, appleView.camera, appleView.renderer, K_STAGE_H_PX, K_MIN_STAGE_W_PX, updateApple);
  observeThreeResize(statueStage, statueView.camera, statueView.renderer, K_STAGE_H_PX, K_MIN_STAGE_W_PX, updateStatue);

  updateApple();
  updateStatue();
}
