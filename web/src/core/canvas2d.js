// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

const K_MAX_DEVICE_PIXEL_RATIO = 2;
const K_MIN_LOGICAL_WIDTH_PX = 320;
const K_MIN_VIEW_ZOOM = 0.45;
const K_MAX_VIEW_ZOOM = 3.0;
const K_ZOOM_STEP_FACTOR = 0.12;

/**
 * Configures a 2D `<canvas>` for crisp HiDPI rendering matching its CSS `clientWidth`.
 * @param {HTMLCanvasElement} f_canvas Target canvas element to resize and scale.
 * @param {number} f_defaultW Fallback logical width (px) if `clientWidth` is 0.
 * @param {number} f_logicalH Desired logical CSS height (px).
 * @returns {{ctx: CanvasRenderingContext2D, width: number, height: number}} Scaled 2D context and logical dimensions.
 */
export function getHiDpiContext(f_canvas, f_defaultW, f_logicalH) {
  const dpr = Math.min(window.devicePixelRatio || 1, K_MAX_DEVICE_PIXEL_RATIO);
  const logicalW = Math.max(K_MIN_LOGICAL_WIDTH_PX, Math.round(f_canvas.clientWidth) || f_defaultW);
  const targetW = Math.round(logicalW * dpr);
  const targetH = Math.round(f_logicalH * dpr);
  if (f_canvas.width !== targetW || f_canvas.height !== targetH) {
    f_canvas.width = targetW;
    f_canvas.height = targetH;
  }
  f_canvas.style.height = `${f_logicalH}px`;
  const ctx = f_canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: logicalW, height: f_logicalH };
}

/**
 * Attaches interactive pan (drag), zoom (wheel), and double-click reset controls to a `<canvas>`.
 * @param {HTMLCanvasElement} f_canvas Target canvas element receiving pointer/wheel input.
 * @param {() => void} f_onChange Callback invoked whenever the viewport transform changes.
 * @returns {{getState: () => {panX: number, panY: number, zoom: number}, reset: () => void}} Viewport state accessor and reset helper.
 */
export function attachCanvasViewport(f_canvas, f_onChange) {
  let panX = 0;
  let panY = 0;
  let zoom = 1.0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  f_canvas.style.cursor = "grab";
  f_canvas.style.touchAction = "none";

  f_canvas.addEventListener("pointerdown", (ev) => {
    dragging = true;
    lastX = ev.clientX;
    lastY = ev.clientY;
    f_canvas.style.cursor = "grabbing";
    if (f_canvas.setPointerCapture) {
      f_canvas.setPointerCapture(ev.pointerId);
    }
  });

  f_canvas.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    panX += ev.clientX - lastX;
    panY += ev.clientY - lastY;
    lastX = ev.clientX;
    lastY = ev.clientY;
    f_onChange();
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    f_canvas.style.cursor = "grab";
  };
  f_canvas.addEventListener("pointerup", endDrag);
  f_canvas.addEventListener("pointercancel", endDrag);

  f_canvas.addEventListener(
    "wheel",
    (ev) => {
      ev.preventDefault();
      const factor = ev.deltaY < 0 ? 1 + K_ZOOM_STEP_FACTOR : 1 - K_ZOOM_STEP_FACTOR;
      zoom = Math.min(K_MAX_VIEW_ZOOM, Math.max(K_MIN_VIEW_ZOOM, zoom * factor));
      f_onChange();
    },
    { passive: false },
  );

  const reset = () => {
    panX = 0;
    panY = 0;
    zoom = 1.0;
    f_onChange();
  };
  f_canvas.addEventListener("dblclick", reset);

  return {
    getState: () => ({ panX, panY, zoom }),
    reset,
  };
}

/**
 * Registers a ResizeObserver on `f_el` that invokes `f_onResize` while `f_el` remains mounted.
 * @param {HTMLElement} f_el Observed element.
 * @param {() => void} f_onResize Callback invoked on size changes.
 * @returns {void}
 */
export function observeResize(f_el, f_onResize) {
  if (typeof ResizeObserver === "undefined") return;
  const ro = new ResizeObserver(() => {
    if (document.body.contains(f_el)) {
      f_onResize();
    }
  });
  ro.observe(f_el);
}

/**
 * Draws a uniform Cartesian background grid on a 2D canvas.
 * @param {CanvasRenderingContext2D} f_ctx Target 2D context.
 * @param {number} f_w Logical width (px).
 * @param {number} f_h Logical height (px).
 * @param {number} f_stepPx Grid spacing (px).
 * @param {string} f_color Stroke color CSS string.
 * @returns {void}
 */
export function drawCartesianGrid(f_ctx, f_w, f_h, f_stepPx, f_color) {
  f_ctx.strokeStyle = f_color;
  f_ctx.lineWidth = 1;
  for (let gx = f_stepPx; gx < f_w; gx += f_stepPx) {
    f_ctx.beginPath();
    f_ctx.moveTo(gx, 0);
    f_ctx.lineTo(gx, f_h);
    f_ctx.stroke();
  }
  for (let gy = f_stepPx; gy < f_h; gy += f_stepPx) {
    f_ctx.beginPath();
    f_ctx.moveTo(0, gy);
    f_ctx.lineTo(f_w, gy);
    f_ctx.stroke();
  }
}
