// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import { attachCanvasViewport, getHiDpiContext } from "./canvasHiDpi.js?v=42";
import {
  K_FT_PER_NMI,
  K_GRAVITY_CONSTANT_SI,
  K_KG_TO_LBM,
  K_M_TO_FT,
  K_M_TO_KM,
  K_MPS_TO_KMPS,
  K_MPS_TO_KNOTS,
  K_N_TO_LBF,
  K_PLANET_BODIES,
  K_SPEED_OF_LIGHT_MPS,
  K_SPHERE_VOLUME_FACTOR,
} from "./physicsConstants.js?v=39";
import { formatNumber } from "./units.js?v=39";

const K_CANVAS_DEFAULT_W = 760;
const K_CANVAS_HEIGHT_PX = 310;
const K_REF_RADIUS_PX = 24;
const K_MAX_PLANET_PX = 48;
const K_MIN_PLANET_PX = 5;
const K_BLACK_HOLE_CORE_PX = 10;
const K_BLACK_HOLE_VISUAL_PX = 16;
const K_BLACK_HOLE_ACC_RADIUS_PX = 28;
const K_BLACK_HOLE_COLLAPSE_FACTOR = 0.5;
const K_HALO_RADIUS_MULT = 5.2;
const K_STRONG_FIELD_THRESHOLD_MPS2 = 30.0;
const K_BAR_W_PX = 16;
const K_BAR_H_PX = 200;
const K_BAR_TOP_Y_PX = 34;
const K_BAR_MIN_X_OFFSET_PX = 215;
const K_BAR_RIGHT_MARGIN_PX = 335;
const K_DIAGRAM_BAR_GAP_PX = 16;
const K_DIAGRAM_FOOTER_CLEARANCE_PX = 24;
const K_RING_SPECS = [
  { mult: 1, pct: "100%", side: -1, yOff: -32 },
  { mult: 2, pct: "25%", side: 1, yOff: -22 },
  { mult: 3, pct: "11.1%", side: -1, yOff: 0 },
  { mult: 4, pct: "6.25%", side: 1, yOff: 20 },
  { mult: 5, pct: "4%", side: -1, yOff: 34 },
];

function formatSci(f_val, f_format) {
  const exp = Math.floor(Math.log10(f_val));
  const mant = f_val / Math.pow(10, exp);
  return `${formatNumber(mant, 2, f_format)} × 10^${exp}`;
}

/**
 * Mounts the interactive Mass, Weight, Density & Black Hole Collapse demonstration.
 * @param {HTMLElement} f_host Container element where the demo card will be rendered.
 * @param {() => {system: 'si'|'imp', precision: number, format: string}} f_getUnits Callback returning active UI unit settings.
 * @returns {void}
 */
export function mountMassWeightDensityDemo(f_host, f_getUnits) {
  f_host.innerHTML = `
    <div class="demo-card">
      <div class="demo-title">Interactive Demo: Mass, Weight, Density &amp; Black Hole Collapse</div>
      <div class="demo-row" id="mwd-presets">
        <button class="nv-btn" data-body="moon">Moon (1,737 km)</button>
        <button class="nv-btn" data-body="mars">Mars (3,390 km)</button>
        <button class="nv-btn" data-body="earth">Earth (6,371 km)</button>
        <button class="nv-btn" data-body="jupiter">Jupiter (69,911 km)</button>
        <button class="nv-btn" data-body="sun">Sun (696,340 km)</button>
        <button class="nv-btn" data-bh="true">Collapse to Black Hole</button>
      </div>
      <div class="demo-row">
        <label>Your Mass (m): <strong id="mwd-mass-lbl"></strong>
          <input id="mwd-mass" type="range" min="10" max="200" step="5" value="70" />
        </label>
        <label>Body Radius (R): <strong id="mwd-rad-lbl"></strong>
          <input id="mwd-rad" type="range" min="0.2" max="2.0" step="0.05" value="1.0" />
        </label>
      </div>
      <div class="demo-row demo-row-full">
        <label>Body Mass (M): <strong id="mwd-bmass-lbl"></strong>
          <input id="mwd-bmass" type="range" min="20" max="36" step="0.001" value="24.776" />
        </label>
      </div>
      <div class="demo-row">
        <label class="demo-check">
          <input id="mwd-lock-rings" type="checkbox" checked />
          <span>Lock dashed scale to R₀ (compare field at fixed distances)</span>
        </label>
      </div>
      <canvas id="mwd-canvas" width="760" height="310"></canvas>
      <div class="demo-readout" id="mwd-readout"></div>
    </div>
  `;

  const canvasEl = f_host.querySelector("#mwd-canvas");
  const presetsEl = f_host.querySelector("#mwd-presets");
  const massEl = f_host.querySelector("#mwd-mass");
  const bmassEl = f_host.querySelector("#mwd-bmass");
  const radEl = f_host.querySelector("#mwd-rad");
  const lockRingsEl = f_host.querySelector("#mwd-lock-rings");
  const massLbl = f_host.querySelector("#mwd-mass-lbl");
  const bmassLbl = f_host.querySelector("#mwd-bmass-lbl");
  const radLbl = f_host.querySelector("#mwd-rad-lbl");
  const readoutEl = f_host.querySelector("#mwd-readout");

  let activeBodyKey = "earth";
  let forcedBlackHole = false;
  let viewport = null;

  const render = () => {
    const { ctx, width: cw, height: ch } = getHiDpiContext(
      canvasEl,
      K_CANVAS_DEFAULT_W,
      K_CANVAS_HEIGHT_PX,
    );
    const { panX, panY, zoom } = viewport ? viewport.getState() : { panX: 0, panY: 0, zoom: 1 };
    const { system, precision, format } = f_getUnits();
    const body = K_PLANET_BODIES[activeBodyKey];
    const yourMassKg = Number(massEl.value);
    const radScale = Number(radEl.value);
    const bodyMassKg = Math.pow(10, Number(bmassEl.value));

    const schwarzschildM =
      (2.0 * K_GRAVITY_CONSTANT_SI * bodyMassKg) / (K_SPEED_OF_LIGHT_MPS * K_SPEED_OF_LIGHT_MPS);
    const radiusM = forcedBlackHole
      ? schwarzschildM * K_BLACK_HOLE_COLLAPSE_FACTOR
      : body.radiusM * radScale;
    const isBlackHole = radiusM <= schwarzschildM;

    const volumeM3 = K_SPHERE_VOLUME_FACTOR * Math.PI * Math.pow(radiusM, 3);
    const densityKgM3 = bodyMassKg / volumeM3;
    const surfaceG = (K_GRAVITY_CONSTANT_SI * bodyMassKg) / (radiusM * radiusM);
    const weightN = yourMassKg * surfaceG;

    massLbl.textContent =
      system === "imp"
        ? `${formatNumber(yourMassKg * K_KG_TO_LBM, precision, format)} lbm`
        : `${formatNumber(yourMassKg, precision, format)} kg`;
    bmassLbl.textContent =
      system === "imp"
        ? `${formatSci(bodyMassKg * K_KG_TO_LBM, format)} lbm`
        : `${formatSci(bodyMassKg, format)} kg`;

    if (forcedBlackHole) {
      radLbl.textContent = `${body.name} (collapsed <= Rs)`;
    } else if (system === "imp") {
      radLbl.textContent = `${formatNumber((radiusM * K_M_TO_FT) / K_FT_PER_NMI, 0, format)} nmi (${formatNumber(radScale, 2, format)}x)`;
    } else {
      radLbl.textContent = `${formatNumber(radiusM / K_M_TO_KM, 0, format)} km (${formatNumber(radScale, 2, format)}x)`;
    }

    ctx.fillStyle = "#0d0e15";
    ctx.fillRect(0, 0, cw, ch);
    const cx = Math.round(cw * 0.28) + panX;
    const cy = ch / 2 - 6 + panY;

    const visRadius =
      (isBlackHole
        ? K_BLACK_HOLE_VISUAL_PX
        : Math.min(K_MAX_PLANET_PX, Math.max(K_MIN_PLANET_PX, K_REF_RADIUS_PX * radScale))) * zoom;

    const lockRingsToR0 = lockRingsEl.checked;
    const ringBasePx = lockRingsToR0 ? K_REF_RADIUS_PX * zoom : visRadius;
    const ringSymbol = lockRingsToR0 ? "R₀" : "R";
    const scaleRadiusM = lockRingsToR0 ? body.radiusM : radiusM;
    const gAtR0 = (K_GRAVITY_CONSTANT_SI * bodyMassKg) / (body.radiusM * body.radiusM);
    const scaleBaseG = lockRingsToR0 ? gAtR0 : surfaceG;
    const barX = Math.max(cx + K_BAR_MIN_X_OFFSET_PX, cw - K_BAR_RIGHT_MARGIN_PX);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, barX - K_DIAGRAM_BAR_GAP_PX, ch - K_DIAGRAM_FOOTER_CLEARANCE_PX);
    ctx.clip();

    const fieldStrength = Math.min(1.0, Math.max(0.05, Math.log10(Math.max(0.01, scaleBaseG) * 100.0) / 4.5));
    const haloRadius = ringBasePx * K_HALO_RADIUS_MULT;
    const heatGrad = ctx.createRadialGradient(cx, cy, visRadius * 0.8, cx, cy, haloRadius);
    const isStrongField = isBlackHole || surfaceG > K_STRONG_FIELD_THRESHOLD_MPS2 || scaleBaseG > K_STRONG_FIELD_THRESHOLD_MPS2;
    if (isStrongField) {
      heatGrad.addColorStop(0, `rgba(255, 158, 100, ${(0.7 * fieldStrength).toFixed(2)})`);
      heatGrad.addColorStop(0.35, `rgba(187, 154, 247, ${(0.35 * fieldStrength).toFixed(2)})`);
      heatGrad.addColorStop(0.7, `rgba(122, 162, 247, ${(0.12 * fieldStrength).toFixed(2)})`);
    } else {
      heatGrad.addColorStop(0, `rgba(125, 207, 255, ${(0.6 * fieldStrength).toFixed(2)})`);
      heatGrad.addColorStop(0.4, `rgba(122, 162, 247, ${(0.28 * fieldStrength).toFixed(2)})`);
      heatGrad.addColorStop(0.75, `rgba(86, 95, 137, ${(0.1 * fieldStrength).toFixed(2)})`);
    }
    heatGrad.addColorStop(1, "rgba(13, 14, 21, 0)");
    ctx.fillStyle = heatGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, haloRadius, 0, Math.PI * 2);
    ctx.fill();

    if (isBlackHole) {
      const accGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, K_BLACK_HOLE_ACC_RADIUS_PX);
      accGrad.addColorStop(0, "#000000");
      accGrad.addColorStop(0.45, "#ff9e64");
      accGrad.addColorStop(0.75, "#bb9af7");
      accGrad.addColorStop(1, "rgba(13, 14, 21, 0)");
      ctx.fillStyle = accGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, K_BLACK_HOLE_ACC_RADIUS_PX, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.arc(cx, cy, K_BLACK_HOLE_CORE_PX, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f7768e";
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.fillText("Oops! You created a Black Hole (R <= Rs)!", cx, 20);
      ctx.textAlign = "left";
    } else {
      ctx.fillStyle = activeBodyKey === "sun" ? "#e0af68" : activeBodyKey === "mars" ? "#f7768e" : "#7aa2f7";
      ctx.beginPath();
      ctx.arc(cx, cy, visRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = "11px monospace";
    K_RING_SPECS.forEach(({ mult, pct, side, yOff }) => {
      const ringR = ringBasePx * mult;
      ctx.strokeStyle = mult === 1 ? "rgba(125, 207, 255, 0.35)" : "rgba(192, 202, 245, 0.24)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#a9b1d6";
      if (side > 0) {
        ctx.textAlign = "left";
        ctx.fillText(`${mult}${ringSymbol}: ${pct}`, cx + ringR + 8, cy + yOff);
      } else {
        ctx.textAlign = "right";
        ctx.fillText(`${mult}${ringSymbol}: ${pct}`, cx - ringR - 8, cy + yOff);
      }
    });
    ctx.textAlign = "left";
    ctx.restore();

    const barGrad = ctx.createLinearGradient(0, K_BAR_TOP_Y_PX, 0, K_BAR_TOP_Y_PX + K_BAR_H_PX);
    if (scaleBaseG > K_STRONG_FIELD_THRESHOLD_MPS2) {
      barGrad.addColorStop(0, "rgba(255, 158, 100, 0.95)");
      barGrad.addColorStop(0.35, "rgba(187, 154, 247, 0.65)");
      barGrad.addColorStop(0.75, "rgba(122, 162, 247, 0.3)");
      barGrad.addColorStop(1, "rgba(13, 14, 21, 0.95)");
    } else {
      barGrad.addColorStop(0, "rgba(125, 207, 255, 0.95)");
      barGrad.addColorStop(0.4, "rgba(122, 162, 247, 0.55)");
      barGrad.addColorStop(0.75, "rgba(86, 95, 137, 0.25)");
      barGrad.addColorStop(1, "rgba(13, 14, 21, 0.95)");
    }
    ctx.fillStyle = barGrad;
    ctx.fillRect(barX, K_BAR_TOP_Y_PX, K_BAR_W_PX, K_BAR_H_PX);
    ctx.strokeStyle = "#292e42";
    ctx.strokeRect(barX, K_BAR_TOP_Y_PX, K_BAR_W_PX, K_BAR_H_PX);

    const gRefVal = system === "imp" ? scaleBaseG * K_M_TO_FT : scaleBaseG;
    const gVal = system === "imp" ? surfaceG * K_M_TO_FT : surfaceG;
    const gUnit = system === "imp" ? "ft/s²" : "m/s²";
    const logMax = Math.log10(5);
    [1, 2, 3, 4, 5].forEach((mult) => {
      const yTick = K_BAR_TOP_Y_PX + (Math.log10(mult) / logMax) * K_BAR_H_PX;
      const gAtR = gRefVal / (mult * mult);
      ctx.strokeStyle = "#565f89";
      ctx.beginPath();
      ctx.moveTo(barX + K_BAR_W_PX, yTick);
      ctx.lineTo(barX + K_BAR_W_PX + 5, yTick);
      ctx.stroke();

      const distUnit = system === "imp" ? "nmi" : "km";
      const distVal =
        system === "imp"
          ? (scaleRadiusM * mult * K_M_TO_FT) / K_FT_PER_NMI
          : (scaleRadiusM * mult) / K_M_TO_KM;
      ctx.fillStyle = mult === 1 ? "#c0caf5" : "#a9b1d6";
      ctx.fillText(
        `${mult}${ringSymbol} (${formatSci(distVal, format)} ${distUnit}): ${formatNumber(gAtR, 2, format)} ${gUnit}`,
        barX + K_BAR_W_PX + 9,
        yTick + 4,
      );
    });
    ctx.fillStyle = "#565f89";
    ctx.fillText("drag: pan · scroll: zoom · dblclick: reset", 12, 16);
    ctx.fillText(`log scale (at ${ringSymbol})`, barX - 6, K_BAR_TOP_Y_PX - 12);
    ctx.fillText(
      lockRingsToR0
        ? "Fixed-distance field (1/r²): shrinking R only boosts surface g, not outer 1R₀..5R₀"
        : "Body-scaled field (1/r²): dashed 1R..5R rings track current radius R",
      12,
      ch - 10,
    );

    const vEscMps = Math.sqrt((2.0 * K_GRAVITY_CONSTANT_SI * bodyMassKg) / radiusM);
    const vEscText =
      system === "imp"
        ? `${formatNumber(vEscMps * K_MPS_TO_KNOTS, precision, format)} kn`
        : `${formatNumber(vEscMps / K_MPS_TO_KMPS, precision, format)} km/s`;
    const wText =
      system === "imp"
        ? `${formatNumber(weightN * K_N_TO_LBF, precision, format)} lbf`
        : `${formatNumber(weightN, precision, format)} N`;

    if (isBlackHole) {
      readoutEl.innerHTML = `
        <span>Body: <strong>${body.name} (collapsed)</strong></span>
        <span>Your Mass: <strong>${massLbl.textContent}</strong></span>
        <span style="color:#f7768e">Weight: <strong>you are now spaghetti</strong></span>
      `;
    } else {
      readoutEl.innerHTML = `
        <span>Body: <strong>${body.name}</strong></span>
        <span>g: <strong>${formatNumber(gVal, 2, format)} ${gUnit}</strong></span>
        <span>v_esc: <strong>${vEscText}</strong></span>
        <span>Density: <strong>${formatNumber(densityKgM3, 0, format)} kg/m³</strong></span>
        <span>Your Weight: <strong>${wText}</strong></span>
      `;
    }
  };

  presetsEl.addEventListener("click", (ev) => {
    const bodyBtn = ev.target.closest("button[data-body]");
    if (bodyBtn) {
      activeBodyKey = bodyBtn.dataset.body;
      forcedBlackHole = false;
      bmassEl.value = Math.log10(K_PLANET_BODIES[activeBodyKey].massKg).toFixed(4);
      radEl.value = "1.0";
      render();
      return;
    }
    const bhBtn = ev.target.closest("button[data-bh]");
    if (bhBtn) {
      forcedBlackHole = true;
      render();
    }
  });

  massEl.addEventListener("input", render);
  lockRingsEl.addEventListener("change", render);
  bmassEl.addEventListener("input", () => {
    forcedBlackHole = false;
    render();
  });
  radEl.addEventListener("input", () => {
    forcedBlackHole = false;
    render();
  });
  window.addEventListener("resize", render);
  f_host.addEventListener("rbwd:units-changed", render);
  viewport = attachCanvasViewport(canvasEl, render);
  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(render);
    ro.observe(canvasEl);
  }
  render();
}
