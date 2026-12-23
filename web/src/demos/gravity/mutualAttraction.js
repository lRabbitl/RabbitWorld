// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import { attachCanvasViewport, getHiDpiContext } from "../../core/canvas2d.js?v=53";
import {
  K_GRAVITY_CONSTANT_SI,
  K_KG_TO_LBM,
  K_M_TO_FT,
  K_N_TO_LBF,
} from "../../physics/constants.js?v=53";
import { formatNumber } from "../../core/units.js?v=53";

const K_SPACE_DEFAULT_W = 500;
const K_CANVAS_DEFAULT_W = 760;
const K_SPACE_HEIGHT_PX = 280;
const K_PLOT_HEIGHT_PX = 145;
const K_MASS_SCALE_KG = 1e10;
const K_FORCE_MEGA_DIVISOR = 1e6;
const K_SIM_TIME_WARP = 15;
const K_MAX_FRAME_DT_S = 0.05;
const K_GRID_STEP_PX = 40;
const K_SPACE_FOOTER_CLEARANCE_PX = 22;
const K_MIN_SEPARATION_M = 40;
const K_CONTACT_MARGIN_PX = 2;
const K_MAX_HISTORY_POINTS = 400;
const K_PLOT_LEFT_PX = 66;
const K_PLOT_RIGHT_MARGIN_PX = 14;
const K_PLOT_TOP_PX = 18;
const K_PLOT_BOTTOM_MARGIN_PX = 20;

/**
 * Mounts the interactive Two-Body Mutual Attraction demonstration with Center of Mass and a1/a2 plot.
 * @param {HTMLElement} f_host Container element where the demo card will be rendered.
 * @param {() => {system: 'si'|'imp', precision: number, format: string}} f_getUnits Callback returning active UI unit settings.
 * @returns {void}
 */
export function mountMutualAttractionDemo(f_host, f_getUnits) {
  f_host.innerHTML = `
    <div class="demo-card">
      <div class="demo-title">Interactive Demo: Two-Body Mutual Attraction (F = G·m₁·m₂ / r²)</div>
      <div class="demo-row">
        <label>Mass 1 (m₁): <strong id="attr-m1-lbl"></strong>
          <input id="attr-m1" type="range" min="1" max="100" step="1" value="20" />
        </label>
        <label>Radius 1 (R₁): <strong id="attr-r1-lbl"></strong>
          <input id="attr-r1" type="range" min="10" max="60" step="2" value="18" />
        </label>
        <label>Mass 2 (m₂): <strong id="attr-m2-lbl"></strong>
          <input id="attr-m2" type="range" min="1" max="100" step="1" value="65" />
        </label>
        <label>Radius 2 (R₂): <strong id="attr-r2-lbl"></strong>
          <input id="attr-r2" type="range" min="10" max="60" step="2" value="30" />
        </label>
      </div>
      <div class="demo-row demo-row-full">
        <label>Center-to-Center Distance (r): <strong id="attr-r-lbl"></strong>
          <input id="attr-r" type="range" min="140" max="440" step="10" value="300" />
        </label>
      </div>
      <div class="demo-row">
        <button id="attr-release" class="nv-btn">Release and Watch Pull</button>
        <button id="attr-reset" class="nv-btn">Reset</button>
        <span class="demo-readout" id="attr-readout"></span>
      </div>
      <div class="demo-split">
        <canvas id="attr-canvas" width="500" height="280"></canvas>
        <div class="demo-table-wrap" id="attr-table-wrap">
          <table class="demo-step-table">
            <thead>
              <tr>
                <th>Step</th>
                <th>t</th>
                <th>dist</th>
                <th>F</th>
                <th>a₁</th>
                <th>a₂</th>
              </tr>
            </thead>
            <tbody id="attr-table-body"></tbody>
          </table>
        </div>
      </div>
      <canvas id="attr-accel-canvas" width="760" height="145"></canvas>
    </div>
  `;

  const canvasEl = f_host.querySelector("#attr-canvas");
  const accelCanvasEl = f_host.querySelector("#attr-accel-canvas");
  const m1El = f_host.querySelector("#attr-m1");
  const r1El = f_host.querySelector("#attr-r1");
  const m2El = f_host.querySelector("#attr-m2");
  const r2El = f_host.querySelector("#attr-r2");
  const rEl = f_host.querySelector("#attr-r");
  const m1Lbl = f_host.querySelector("#attr-m1-lbl");
  const r1Lbl = f_host.querySelector("#attr-r1-lbl");
  const m2Lbl = f_host.querySelector("#attr-m2-lbl");
  const r2Lbl = f_host.querySelector("#attr-r2-lbl");
  const rLbl = f_host.querySelector("#attr-r-lbl");
  const readoutEl = f_host.querySelector("#attr-readout");
  const tableWrapEl = f_host.querySelector("#attr-table-wrap");
  const tableBodyEl = f_host.querySelector("#attr-table-body");
  const releaseBtn = f_host.querySelector("#attr-release");
  const resetBtn = f_host.querySelector("#attr-reset");

  let simActive = false;
  let elapsedS = 0;
  let stepCount = 0;
  let hasCollided = false;
  let startX1 = 0;
  let startX2 = 0;
  let x1 = 0;
  let x2 = 0;
  let v1 = 0;
  let v2 = 0;
  const accelHistory = [];
  let viewport = null;

  const formatStepRowHtml = (f_pt, f_units) => {
    const { system, precision, format } = f_units;
    const distUnit = system === "imp" ? "ft" : "m";
    const distVal = system === "imp" ? f_pt.dist * K_M_TO_FT : f_pt.dist;
    const forceUnit = system === "imp" ? "Mlbf" : "MN";
    const forceVal = system === "imp"
      ? (f_pt.forceN * K_N_TO_LBF) / K_FORCE_MEGA_DIVISOR
      : f_pt.forceN / K_FORCE_MEGA_DIVISOR;
    const accelFactor = system === "imp" ? K_M_TO_FT : 1.0;
    const accelUnit = system === "imp" ? "ft/s²" : "m/s²";
    const stepLabel = f_pt.collided ? `t${f_pt.step} (hit)` : `t${f_pt.step}`;
    return `
      <td>${stepLabel}</td>
      <td>${formatNumber(f_pt.t, 2, format)} s</td>
      <td>${formatNumber(distVal, 2, format)} ${distUnit}</td>
      <td>${formatNumber(forceVal, precision, format)} ${forceUnit}</td>
      <td class="col-a1">${formatNumber(f_pt.a1 * accelFactor, 4, format)} ${accelUnit}</td>
      <td class="col-a2">${formatNumber(f_pt.a2 * accelFactor, 4, format)} ${accelUnit}</td>
    `;
  };

  const appendTableRow = (f_pt) => {
    const tr = document.createElement("tr");
    if (f_pt.collided) tr.className = "is-collision";
    tr.innerHTML = formatStepRowHtml(f_pt, f_getUnits());
    tableBodyEl.appendChild(tr);
    while (tableBodyEl.children.length > K_MAX_HISTORY_POINTS) {
      tableBodyEl.removeChild(tableBodyEl.firstElementChild);
    }
    tableWrapEl.scrollTop = tableWrapEl.scrollHeight;
  };

  const rebuildTable = () => {
    const units = f_getUnits();
    tableBodyEl.innerHTML = "";
    const frag = document.createDocumentFragment();
    for (const pt of accelHistory) {
      const tr = document.createElement("tr");
      if (pt.collided) tr.className = "is-collision";
      tr.innerHTML = formatStepRowHtml(pt, units);
      frag.appendChild(tr);
    }
    tableBodyEl.appendChild(frag);
    tableWrapEl.scrollTop = tableWrapEl.scrollHeight;
  };

  const resetPositions = () => {
    simActive = false;
    elapsedS = 0;
    stepCount = 0;
    hasCollided = false;
    accelHistory.length = 0;
    releaseBtn.textContent = "Release and Watch Pull";
    const r = Number(rEl.value);
    const logicalW = Math.max(320, Math.round(canvasEl.clientWidth) || K_SPACE_DEFAULT_W);
    const cx = logicalW / 2;
    startX1 = cx - r / 2;
    startX2 = cx + r / 2;
    x1 = startX1;
    x2 = startX2;
    v1 = 0;
    v2 = 0;

    const m1Kg = Number(m1El.value) * K_MASS_SCALE_KG;
    const m2Kg = Number(m2El.value) * K_MASS_SCALE_KG;
    const dist = Math.max(K_MIN_SEPARATION_M, Math.abs(x2 - x1));
    const forceN = (K_GRAVITY_CONSTANT_SI * m1Kg * m2Kg) / (dist * dist);
    accelHistory.push({
      step: 0,
      t: 0,
      dist,
      forceN,
      a1: forceN / m1Kg,
      a2: forceN / m2Kg,
      collided: false,
    });
    rebuildTable();
  };

  const render = () => {
    const { ctx, width: cw, height: ch } = getHiDpiContext(
      canvasEl,
      K_SPACE_DEFAULT_W,
      K_SPACE_HEIGHT_PX,
    );
    const { ctx: aCtx, width: aw, height: ah } = getHiDpiContext(
      accelCanvasEl,
      K_CANVAS_DEFAULT_W,
      K_PLOT_HEIGHT_PX,
    );

    const drawArrow = (f_x0, f_y0, f_x1, f_color) => {
      ctx.strokeStyle = f_color;
      ctx.fillStyle = f_color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(f_x0, f_y0);
      ctx.lineTo(f_x1, f_y0);
      ctx.stroke();

      const dir = f_x1 >= f_x0 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(f_x1, f_y0);
      ctx.lineTo(f_x1 - dir * 8, f_y0 - 5);
      ctx.lineTo(f_x1 - dir * 8, f_y0 + 5);
      ctx.closePath();
      ctx.fill();
    };

    const { system, precision, format } = f_getUnits();
    const m1Kg = Number(m1El.value) * K_MASS_SCALE_KG;
    const m2Kg = Number(m2El.value) * K_MASS_SCALE_KG;
    const rM = Math.max(K_MIN_SEPARATION_M, Math.abs(x2 - x1));
    const forceN = (K_GRAVITY_CONSTANT_SI * m1Kg * m2Kg) / (rM * rM);
    const a1 = forceN / m1Kg;
    const a2 = forceN / m2Kg;

    m1Lbl.textContent =
      system === "imp"
        ? `${formatNumber((m1Kg * K_KG_TO_LBM) / K_MASS_SCALE_KG, 1, format)}×10¹⁰ lbm`
        : `${formatNumber(m1Kg / K_MASS_SCALE_KG, 0, format)}×10¹⁰ kg`;
    r1Lbl.textContent =
      system === "imp"
        ? `${formatNumber(Number(r1El.value) * K_M_TO_FT, 0, format)} ft`
        : `${formatNumber(Number(r1El.value), 0, format)} m`;
    m2Lbl.textContent =
      system === "imp"
        ? `${formatNumber((m2Kg * K_KG_TO_LBM) / K_MASS_SCALE_KG, 1, format)}×10¹⁰ lbm`
        : `${formatNumber(m2Kg / K_MASS_SCALE_KG, 0, format)}×10¹⁰ kg`;
    r2Lbl.textContent =
      system === "imp"
        ? `${formatNumber(Number(r2El.value) * K_M_TO_FT, 0, format)} ft`
        : `${formatNumber(Number(r2El.value), 0, format)} m`;
    rLbl.textContent =
      system === "imp"
        ? `${formatNumber(rM * K_M_TO_FT, 0, format)} ft`
        : `${formatNumber(rM, 0, format)} m`;

    const forceText =
      system === "imp"
        ? `${formatNumber((forceN * K_N_TO_LBF) / K_FORCE_MEGA_DIVISOR, precision, format)} Mlbf`
        : `${formatNumber(forceN / K_FORCE_MEGA_DIVISOR, precision, format)} MN`;
    const accelFactor = system === "imp" ? K_M_TO_FT : 1.0;
    const accelUnit = system === "imp" ? "ft/s²" : "m/s²";

    const r0 = Number(rEl.value);
    const tCollS =
      (Math.PI / (2.0 * Math.sqrt(2.0 * K_GRAVITY_CONSTANT_SI * (m1Kg + m2Kg)))) * Math.pow(r0, 1.5);
    const tCollText =
      tCollS >= 120
        ? `${formatNumber(tCollS / 60.0, 1, format)} min`
        : `${formatNumber(tCollS, 1, format)} s`;
    readoutEl.innerHTML = `F₁₂ = F₂₁ = <strong>${forceText}</strong> · a₁=${formatNumber(a1 * accelFactor, 2, format)} ${accelUnit}, a₂=${formatNumber(a2 * accelFactor, 2, format)} ${accelUnit} · t=${formatNumber(elapsedS, 1, format)} s (t_coll ≈ ${tCollText})`;

    ctx.fillStyle = "#0d0e15";
    ctx.fillRect(0, 0, cw, ch);

    const { panX, panY, zoom } = viewport ? viewport.getState() : { panX: 0, panY: 0, zoom: 1 };
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, cw, ch - K_SPACE_FOOTER_CLEARANCE_PX);
    ctx.clip();
    ctx.translate(cw * 0.5 + panX, ch * 0.5 + panY);
    ctx.scale(zoom, zoom);
    ctx.translate(-cw * 0.5, -ch * 0.5);

    ctx.strokeStyle = "#191c2b";
    ctx.lineWidth = 1 / zoom;
    for (let gx = -cw; gx <= cw * 2; gx += K_GRID_STEP_PX) {
      ctx.beginPath();
      ctx.moveTo(gx, -ch);
      ctx.lineTo(gx, ch * 2);
      ctx.stroke();
    }
    for (let gy = -ch; gy <= ch * 2; gy += K_GRID_STEP_PX) {
      ctx.beginPath();
      ctx.moveTo(-cw, gy);
      ctx.lineTo(cw * 2, gy);
      ctx.stroke();
    }

    const cy = ch / 2 + 6;
    const rad1 = Number(r1El.value);
    const rad2 = Number(r2El.value);

    [startX1, startX2].forEach((sx, idx) => {
      ctx.strokeStyle = idx === 0 ? "rgba(122, 162, 247, 0.35)" : "rgba(187, 154, 247, 0.35)";
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.arc(sx, cy, idx === 0 ? rad1 : rad2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#565f89";
      ctx.font = "10px monospace";
      ctx.textAlign = "center";
      ctx.fillText("start", sx, cy + (idx === 0 ? rad1 : rad2) + 12);
    });
    ctx.textAlign = "left";

    const xCom = (m1Kg * x1 + m2Kg * x2) / (m1Kg + m2Kg);

    ctx.strokeStyle = "#292e42";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x1, cy);
    ctx.lineTo(x2, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    const bracketY = cy - Math.max(rad1, rad2) - 24;
    ctx.strokeStyle = "#565f89";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x1, bracketY);
    ctx.lineTo(x2, bracketY);
    ctx.moveTo(x1, bracketY - 4);
    ctx.lineTo(x1, bracketY + 4);
    ctx.moveTo(x2, bracketY - 4);
    ctx.lineTo(x2, bracketY + 4);
    ctx.stroke();
    ctx.fillStyle = "#a9b1d6";
    ctx.font = "11px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`r = ${rLbl.textContent}`, (x1 + x2) / 2, bracketY - 6);

    ctx.strokeStyle = "#e0af68";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(xCom - 5, cy - 5);
    ctx.lineTo(xCom + 5, cy + 5);
    ctx.moveTo(xCom + 5, cy - 5);
    ctx.lineTo(xCom - 5, cy + 5);
    ctx.stroke();
    ctx.fillStyle = "#e0af68";
    ctx.fillText("CoM", xCom, cy + 20);
    ctx.textAlign = "left";

    ctx.fillStyle = "#7aa2f7";
    ctx.beginPath();
    ctx.arc(x1, cy, rad1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#bb9af7";
    ctx.beginPath();
    ctx.arc(x2, cy, rad2, 0, Math.PI * 2);
    ctx.fill();

    const arrowLen = Math.min(110, Math.max(18, Math.sqrt(forceN / 1e5) * 14));
    const f1ArrowStart = x1 + rad1 + 4;
    const f2ArrowStart = x2 - rad2 - 4;
    drawArrow(f1ArrowStart, cy, f1ArrowStart + arrowLen, "#9ece6a");
    drawArrow(f2ArrowStart, cy, f2ArrowStart - arrowLen, "#9ece6a");

    ctx.font = "11px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#9ece6a";
    ctx.fillText("F₁₂", f1ArrowStart + arrowLen * 0.5, cy + 15);
    ctx.fillText("F₂₁", f2ArrowStart - arrowLen * 0.5, cy + 15);

    ctx.font = "12px monospace";
    ctx.fillStyle = "#7aa2f7";
    ctx.fillText("m₁ (a₁)", x1, cy - rad1 - 8);
    ctx.fillStyle = "#bb9af7";
    ctx.fillText("m₂ (a₂)", x2, cy - rad2 - 8);
    ctx.textAlign = "left";
    ctx.restore();

    ctx.fillStyle = "#565f89";
    ctx.font = "11px monospace";
    ctx.fillText("drag: pan · scroll: zoom · dblclick: reset", 12, 16);
    ctx.fillText(
      "Equal & opposite pull (F₁₂ = F₂₁) — both accelerate toward the Center of Mass (CoM)",
      12,
      ch - 8,
    );

    aCtx.fillStyle = "#0d0e15";
    aCtx.fillRect(0, 0, aw, ah);
    aCtx.strokeStyle = "#191c2b";
    aCtx.lineWidth = 1;
    for (let gy = 25; gy < ah; gy += 25) {
      aCtx.beginPath();
      aCtx.moveTo(0, gy);
      aCtx.lineTo(aw, gy);
      aCtx.stroke();
    }

    const plotRight = aw - K_PLOT_RIGHT_MARGIN_PX;
    const plotBottom = ah - K_PLOT_BOTTOM_MARGIN_PX;
    const plotW = plotRight - K_PLOT_LEFT_PX;
    const plotH = plotBottom - K_PLOT_TOP_PX;

    aCtx.strokeStyle = "#565f89";
    aCtx.lineWidth = 1;
    aCtx.beginPath();
    aCtx.moveTo(K_PLOT_LEFT_PX, K_PLOT_TOP_PX);
    aCtx.lineTo(K_PLOT_LEFT_PX, plotBottom);
    aCtx.lineTo(plotRight, plotBottom);
    aCtx.stroke();

    let maxA = 0.01;
    if (accelHistory.length > 0) {
      for (const pt of accelHistory) {
        maxA = Math.max(maxA, pt.a1 * accelFactor, pt.a2 * accelFactor);
      }
      const drawSeries = (f_key, f_color) => {
        aCtx.strokeStyle = f_color;
        aCtx.lineWidth = 2;
        aCtx.beginPath();
        accelHistory.forEach((pt, idx) => {
          const px = K_PLOT_LEFT_PX + (idx / Math.max(1, accelHistory.length - 1)) * plotW;
          const py = plotBottom - ((pt[f_key] * accelFactor) / maxA) * plotH;
          if (idx === 0) aCtx.moveTo(px, py);
          else aCtx.lineTo(px, py);
        });
        aCtx.stroke();
      };
      drawSeries("a1", "#7aa2f7");
      drawSeries("a2", "#bb9af7");
    }

    aCtx.fillStyle = "#a9b1d6";
    aCtx.font = "10px monospace";
    aCtx.textAlign = "right";
    aCtx.fillText(formatNumber(maxA, 2, format), K_PLOT_LEFT_PX - 6, K_PLOT_TOP_PX + 4);
    aCtx.fillText(formatNumber(maxA * 0.5, 2, format), K_PLOT_LEFT_PX - 6, K_PLOT_TOP_PX + plotH * 0.5 + 3);
    aCtx.fillText("0", K_PLOT_LEFT_PX - 6, plotBottom + 3);

    aCtx.textAlign = "left";
    aCtx.fillText("0 s", K_PLOT_LEFT_PX, ah - 5);
    aCtx.textAlign = "center";
    aCtx.fillText(`${formatNumber(elapsedS * 0.5, 0, format)} s`, K_PLOT_LEFT_PX + plotW * 0.5, ah - 5);
    aCtx.textAlign = "right";
    aCtx.fillText(`${formatNumber(elapsedS, 1, format)} s`, plotRight, ah - 5);
    aCtx.textAlign = "left";

    aCtx.fillStyle = "#a9b1d6";
    aCtx.font = "11px monospace";
    aCtx.fillText(`Acceleration (${accelUnit}) vs time (${K_SIM_TIME_WARP}x speed)`, K_PLOT_LEFT_PX + 6, 13);
    aCtx.fillStyle = "#7aa2f7";
    aCtx.fillText("— a₁ (m₁)", aw - 165, 13);
    aCtx.fillStyle = "#bb9af7";
    aCtx.fillText("— a₂ (m₂)", aw - 85, 13);
  };

  let prevTs = performance.now();
  const loop = (f_ts) => {
    if (!document.body.contains(canvasEl)) return;
    const dt = Math.min((f_ts - prevTs) / 1000.0, K_MAX_FRAME_DT_S);
    prevTs = f_ts;

    if (simActive) {
      const m1Kg = Number(m1El.value) * K_MASS_SCALE_KG;
      const m2Kg = Number(m2El.value) * K_MASS_SCALE_KG;
      const radSum = Number(r1El.value) + Number(r2El.value) + K_CONTACT_MARGIN_PX;
      const dist = x2 - x1;
      if (dist > radSum) {
        const forceN = (K_GRAVITY_CONSTANT_SI * m1Kg * m2Kg) / (dist * dist);
        const a1Now = forceN / m1Kg;
        const a2Now = forceN / m2Kg;
        const simDt = dt * K_SIM_TIME_WARP;
        elapsedS += simDt;
        stepCount += 1;
        v1 += a1Now * simDt;
        v2 -= a2Now * simDt;
        x1 += v1 * simDt;
        x2 += v2 * simDt;
        const nextDist = Math.max(K_MIN_SEPARATION_M, x2 - x1);
        const nextForceN = (K_GRAVITY_CONSTANT_SI * m1Kg * m2Kg) / (nextDist * nextDist);
        const nextPt = {
          step: stepCount,
          t: elapsedS,
          dist: nextDist,
          forceN: nextForceN,
          a1: nextForceN / m1Kg,
          a2: nextForceN / m2Kg,
          collided: x2 - x1 <= radSum,
        };
        accelHistory.push(nextPt);
        if (accelHistory.length > K_MAX_HISTORY_POINTS) accelHistory.shift();
        appendTableRow(nextPt);
        if (nextPt.collided) {
          hasCollided = true;
          simActive = false;
          releaseBtn.textContent = "Release and Watch Pull";
        }
      } else {
        if (!hasCollided) {
          hasCollided = true;
        }
        simActive = false;
        releaseBtn.textContent = "Release and Watch Pull";
      }
    }
    render();
    requestAnimationFrame(loop);
  };

  [m1El, r1El, m2El, r2El].forEach((el) =>
    el.addEventListener("input", () => {
      if (!simActive && stepCount === 0) {
        resetPositions();
      }
      render();
    }),
  );
  rEl.addEventListener("input", () => {
    resetPositions();
    render();
  });
  releaseBtn.addEventListener("click", () => {
    if (hasCollided) resetPositions();
    simActive = !simActive;
    releaseBtn.textContent = simActive ? "Pause" : "Release and Watch Pull";
  });
  resetBtn.addEventListener("click", () => {
    resetPositions();
    if (viewport) viewport.reset();
    render();
  });
  f_host.addEventListener("rbwd:units-changed", () => {
    rebuildTable();
    render();
  });

  viewport = attachCanvasViewport(canvasEl, render);
  resetPositions();
  requestAnimationFrame(loop);
}
