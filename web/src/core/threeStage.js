// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import * as THREE from "three";

const K_MAX_DPR = 2;
const K_DEFAULT_FOV_DEG = 44;
const K_DEFAULT_NEAR = 0.1;
const K_DEFAULT_FAR = 120;

/**
 * Creates a Three.js scene, perspective camera, and antialias WebGL renderer inside `f_el`.
 * @param {HTMLElement} f_el Target DOM container element.
 * @param {{heightPx: number, minWidthPx?: number, defaultWidthPx?: number, fovDeg?: number, far?: number}} f_opts Stage dimensions and camera options.
 * @returns {{scene: THREE.Scene, camera: THREE.PerspectiveCamera, renderer: THREE.WebGLRenderer}} Initialized Three.js stage.
 */
export function createThreeStage(f_el, f_opts) {
  const minW = f_opts.minWidthPx || 240;
  const defW = f_opts.defaultWidthPx || 420;
  const width = Math.max(minW, f_el.clientWidth || defW);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    f_opts.fovDeg || K_DEFAULT_FOV_DEG,
    width / f_opts.heightPx,
    K_DEFAULT_NEAR,
    f_opts.far || K_DEFAULT_FAR,
  );
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, K_MAX_DPR));
  renderer.setSize(width, f_opts.heightPx);
  f_el.appendChild(renderer.domElement);
  return { scene, camera, renderer };
}

/**
 * Observes `f_el` width changes and resizes the Three.js camera and WebGL renderer accordingly.
 * @param {HTMLElement} f_el Observed stage container.
 * @param {THREE.PerspectiveCamera} f_camera Camera whose aspect ratio is updated.
 * @param {THREE.WebGLRenderer} f_renderer Renderer to resize.
 * @param {number} f_heightPx Fixed logical stage height (px).
 * @param {number} f_minWidthPx Minimum logical width (px).
 * @param {() => void} [f_afterResize] Optional callback invoked after resizing.
 * @returns {void}
 */
export function observeThreeResize(f_el, f_camera, f_renderer, f_heightPx, f_minWidthPx, f_afterResize) {
  if (typeof ResizeObserver === "undefined") return;
  const ro = new ResizeObserver(() => {
    if (!document.body.contains(f_el)) return;
    const w = Math.max(f_minWidthPx, f_el.clientWidth || f_minWidthPx);
    f_camera.aspect = w / f_heightPx;
    f_camera.updateProjectionMatrix();
    f_renderer.setSize(w, f_heightPx);
    if (f_afterResize) f_afterResize();
  });
  ro.observe(f_el);
}

/**
 * Attaches pointer drag-to-rotate handlers directly to a 3D canvas element.
 * @param {HTMLElement} f_domEl Canvas element receiving pointer events.
 * @param {(f_dx: number, f_dy: number) => void} f_onDelta Callback invoked with pointer deltas in pixels.
 * @returns {void}
 */
export function attachDirectDragRotation(f_domEl, f_onDelta) {
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  f_domEl.style.cursor = "grab";
  f_domEl.style.touchAction = "none";

  f_domEl.addEventListener("pointerdown", (ev) => {
    dragging = true;
    lastX = ev.clientX;
    lastY = ev.clientY;
    f_domEl.style.cursor = "grabbing";
    if (f_domEl.setPointerCapture) f_domEl.setPointerCapture(ev.pointerId);
  });
  f_domEl.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    const dx = ev.clientX - lastX;
    const dy = ev.clientY - lastY;
    lastX = ev.clientX;
    lastY = ev.clientY;
    f_onDelta(dx, dy);
  });
  const end = () => {
    dragging = false;
    f_domEl.style.cursor = "grab";
  };
  f_domEl.addEventListener("pointerup", end);
  f_domEl.addEventListener("pointercancel", end);
}
