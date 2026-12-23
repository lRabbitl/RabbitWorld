// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import { drawCartesianGrid, getHiDpiContext, observeResize } from "../../core/canvas2d.js?v=53";
import { rotate2dPoint } from "../../physics/rotationPort.js?v=53";
import { buildConsole2000Html } from "./console2000.js?v=53";

const K_GRID_SIZE = 6;
const K_START_POS = { x: 2, y: 2 };
const K_SHOP_POS = { x: 4, y: 4 };
const K_GBC_SCREEN_W = 280;
const K_GBC_SCREEN_H = 220;
const K_DINO_SCREEN_W = 340;
const K_DINO_SCREEN_H = 240;
const K_DINO_STEP_ROT_DEG = 45;
const K_DINO_STEP_TX = 16;
const K_DINO_STEP_TY = 12;
const K_DINO_MAX_TX = 96;
const K_DINO_MAX_TY = 48;
const K_DINO_MIN_TY = -36;
const K_EXTINCT_SPIN_THRESHOLD_DEG = 355;
const K_METEOR_STEP_Y = 6;
const K_METEOR_START_Y = -20;
const K_MAX_STEP_ROWS = 200;

/**
 * Renders the retro pixel-art prehistoric desert sky, clouds, volcano, and ground.
 * @param {CanvasRenderingContext2D} f_ctx Scaled 2D rendering context.
 * @param {number} f_cw Logical canvas width (px).
 * @param {number} f_ch Logical canvas height (px).
 * @returns {void}
 */
function drawPrehistoricBackground(f_ctx, f_cw, f_ch) {
  const sky = f_ctx.createLinearGradient(0, 0, 0, f_ch * 0.72);
  sky.addColorStop(0, "#1c2541");
  sky.addColorStop(1, "#5c4d7d");
  f_ctx.fillStyle = sky;
  f_ctx.fillRect(0, 0, f_cw, f_ch);

  f_ctx.fillStyle = "rgba(255, 224, 178, 0.25)";
  f_ctx.fillRect(28, 22, 42, 10);
  f_ctx.fillRect(36, 16, 24, 6);
  f_ctx.fillRect(f_cw - 88, 30, 50, 10);
  f_ctx.fillRect(f_cw - 76, 24, 28, 6);

  f_ctx.fillStyle = "#2d2638";
  f_ctx.beginPath();
  f_ctx.moveTo(f_cw * 0.65, f_ch * 0.74);
  f_ctx.lineTo(f_cw * 0.78, f_ch * 0.34);
  f_ctx.lineTo(f_cw * 0.84, f_ch * 0.34);
  f_ctx.lineTo(f_cw * 0.96, f_ch * 0.74);
  f_ctx.closePath();
  f_ctx.fill();
  f_ctx.fillStyle = "#ff9e64";
  f_ctx.fillRect(f_cw * 0.78, f_ch * 0.34, f_cw * 0.06, 4);

  f_ctx.fillStyle = "#5a4632";
  f_ctx.fillRect(0, f_ch * 0.74, f_cw, f_ch * 0.26);
  f_ctx.fillStyle = "#7a5e41";
  f_ctx.fillRect(0, f_ch * 0.74, f_cw, 4);
}

/**
 * Draws the pixel-art dinosaur centered at its pivot inside the Console 2000 viewport.
 * @param {CanvasRenderingContext2D} f_ctx Scaled 2D rendering context.
 * @param {boolean} f_extinct Whether the meteorite has already struck (switches palette to fossil gray).
 * @returns {void}
 */
function drawDetailedPixelDino(f_ctx, f_extinct) {
  const skin = f_extinct ? "#7a8296" : "#73c95b";
  const belly = f_extinct ? "#565f73" : "#b8e994";
  const spike = f_extinct ? "#414858" : "#e0af68";

  f_ctx.strokeStyle = "rgba(125, 207, 255, 0.55)";
  f_ctx.setLineDash([4, 3]);
  f_ctx.strokeRect(-36, -34, 72, 68);
  f_ctx.setLineDash([]);

  f_ctx.fillStyle = spike;
  f_ctx.fillRect(-14, -14, 5, 5);
  f_ctx.fillRect(-6, -16, 5, 5);

  f_ctx.fillStyle = skin;
  f_ctx.fillRect(-30, 0, 14, 8);
  f_ctx.fillRect(-34, -4, 6, 6);

  f_ctx.fillRect(-16, -9, 26, 20);
  f_ctx.fillStyle = belly;
  f_ctx.fillRect(-4, -5, 12, 14);

  f_ctx.fillStyle = skin;
  f_ctx.fillRect(4, -26, 22, 16);
  f_ctx.fillRect(10, -10, 14, 5);
  f_ctx.fillStyle = "#0d0e15";
  f_ctx.fillRect(18, -22, 4, 4);

  f_ctx.fillStyle = skin;
  f_ctx.fillRect(10, -2, 7, 4);
  f_ctx.fillRect(-12, 11, 7, 13);
  f_ctx.fillRect(2, 11, 7, 13);

  f_ctx.fillStyle = "#ff9e64";
  f_ctx.beginPath();
  f_ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
  f_ctx.fill();
}

/**
 * Mounts the Console 2000 2D Pokémon-style translation mini-game with a live step table.
 * @param {HTMLElement} f_host Container element where the demo card will be rendered.
 * @returns {void}
 */
export function mountRotation2dTranslateDemo(f_host) {
  const consoleHtml = buildConsole2000Html({
    shellClass: "gbc-teal",
    banner: "CONSOLE 2000 · 2D GRID",
    canvasId: "pkm-canvas",
    canvasW: K_GBC_SCREEN_W,
    canvasH: K_GBC_SCREEN_H,
    dpadAttrX: "data-dx",
    dpadAttrY: "data-dy",
    dpadSteps: { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] },
    abHtml: `<button class="ab-btn" id="pkm-reset" title="Reset">B<small>RST</small></button><div class="gbc-readout" id="pkm-readout"></div>`,
  });

  f_host.innerHTML = `
    <div class="demo-card">
      <div class="demo-title">Interactive Mini-Game: 2D Translation ([2, 2] to Poké Mart [4, 4])</div>
      <div class="demo-split">
        ${consoleHtml}
        <div class="demo-table-wrap" id="pkm-table-wrap">
          <table class="demo-step-table">
            <thead><tr><th>Step</th><th>Move Δp</th><th>Pos [x, y]</th></tr></thead>
            <tbody id="pkm-table-body"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const canvasEl = f_host.querySelector("#pkm-canvas");
  const tableWrapEl = f_host.querySelector("#pkm-table-wrap");
  const tableBodyEl = f_host.querySelector("#pkm-table-body");
  const readoutEl = f_host.querySelector("#pkm-readout");

  let pos = { ...K_START_POS };
  let steps = [];

  const renderGrid = () => {
    const { ctx, width: cw, height: ch } = getHiDpiContext(canvasEl, K_GBC_SCREEN_W, K_GBC_SCREEN_H);
    ctx.fillStyle = "#9bbc0f";
    ctx.fillRect(0, 0, cw, ch);

    const pad = 20;
    const cell = Math.min((cw - pad * 2) / K_GRID_SIZE, (ch - pad * 2) / K_GRID_SIZE);
    const ox = (cw - cell * K_GRID_SIZE) * 0.5;
    const oy = (ch - cell * K_GRID_SIZE) * 0.5;

    ctx.strokeStyle = "#8bac0f";
    ctx.lineWidth = 1;
    ctx.font = "bold 10px monospace";
    for (let i = 0; i <= K_GRID_SIZE; i += 1) {
      const gx = ox + i * cell;
      const gy = oy + i * cell;
      ctx.beginPath();
      ctx.moveTo(gx, oy);
      ctx.lineTo(gx, oy + cell * K_GRID_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ox, gy);
      ctx.lineTo(ox + cell * K_GRID_SIZE, gy);
      ctx.stroke();

      if (i < K_GRID_SIZE) {
        ctx.fillStyle = "#306230";
        ctx.textAlign = "center";
        ctx.fillText(String(i), ox + (i + 0.5) * cell, oy + cell * K_GRID_SIZE + 12);
        ctx.textAlign = "right";
        ctx.fillText(String(i), ox - 5, oy + (K_GRID_SIZE - 0.5 - i) * cell + 4);
      }
    }

    const toPx = (f_pt) => ({
      x: ox + (f_pt.x + 0.5) * cell,
      y: oy + (K_GRID_SIZE - 0.5 - f_pt.y) * cell,
    });

    const shopPx = toPx(K_SHOP_POS);
    ctx.fillStyle = "#306230";
    ctx.fillRect(shopPx.x - cell * 0.38, shopPx.y - cell * 0.38, cell * 0.76, cell * 0.76);
    ctx.fillStyle = "#9bbc0f";
    ctx.textAlign = "center";
    ctx.fillText("MART", shopPx.x, shopPx.y + 3);

    if (steps.length > 1) {
      ctx.strokeStyle = "#0f380f";
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 2]);
      ctx.beginPath();
      steps.forEach((st, idx) => {
        const p = toPx(st.pos);
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    const tp = toPx(pos);
    ctx.fillStyle = "#0f380f";
    ctx.fillRect(tp.x - 6, tp.y - 8, 12, 5);
    ctx.fillRect(tp.x - 5, tp.y - 3, 10, 9);
    ctx.fillStyle = "#d94f4f";
    ctx.fillRect(tp.x - 6, tp.y - 9, 12, 3);
    ctx.textAlign = "left";

    const reached = pos.x === K_SHOP_POS.x && pos.y === K_SHOP_POS.y;
    readoutEl.innerHTML = reached
      ? `<span style="color:#9ece6a">Poké Mart! (${steps.length - 1} steps)</span>`
      : `[${pos.x}, ${pos.y}] -> [${K_SHOP_POS.x}, ${K_SHOP_POS.y}]`;
  };

  const renderTable = () => {
    tableBodyEl.innerHTML = steps
      .map(
        (st, idx) => `
          <tr class="${st.pos.x === K_SHOP_POS.x && st.pos.y === K_SHOP_POS.y ? "is-collision" : ""}">
            <td>t${idx}</td>
            <td>[${st.dx >= 0 ? `+${st.dx}` : st.dx}, ${st.dy >= 0 ? `+${st.dy}` : st.dy}]</td>
            <td>[${st.pos.x}, ${st.pos.y}]</td>
          </tr>
        `,
      )
      .join("");
    tableWrapEl.scrollTop = tableWrapEl.scrollHeight;
  };

  const reset = () => {
    pos = { ...K_START_POS };
    steps = [{ dx: 0, dy: 0, pos: { ...pos } }];
    renderTable();
    renderGrid();
  };

  f_host.querySelectorAll("button[data-dx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dx = Number(btn.dataset.dx);
      const dy = Number(btn.dataset.dy);
      pos = {
        x: Math.min(K_GRID_SIZE - 1, Math.max(0, pos.x + dx)),
        y: Math.min(K_GRID_SIZE - 1, Math.max(0, pos.y + dy)),
      };
      steps.push({ dx, dy, pos: { ...pos } });
      renderTable();
      renderGrid();
    });
  });
  f_host.querySelector("#pkm-reset").addEventListener("click", reset);
  observeResize(canvasEl, renderGrid);
  reset();
}

/**
 * Mounts the Console 2000 2D Dino translation & rotation mini-game with live step table and meteorite easter egg.
 * @param {HTMLElement} f_host Container element where the demo card will be rendered.
 * @returns {void}
 */
export function mountRotation2dDinoDemo(f_host) {
  const consoleHtml = buildConsole2000Html({
    shellClass: "gbc-purple",
    banner: "CONSOLE 2000 · ROTATE 2D",
    canvasId: "dino-canvas",
    canvasW: K_DINO_SCREEN_W,
    canvasH: K_DINO_SCREEN_H,
    dpadAttrX: "data-dtx",
    dpadAttrY: "data-dty",
    dpadSteps: {
      up: [0, K_DINO_STEP_TY],
      down: [0, -K_DINO_STEP_TY],
      left: [-K_DINO_STEP_TX, 0],
      right: [K_DINO_STEP_TX, 0],
    },
    abHtml: `<button class="ab-btn" id="dino-rot-fwd" title="Rotate Forward +45°">A<small>+45°</small></button><button class="ab-btn" id="dino-rot-back" title="Rotate Backward -45°">B<small>-45°</small></button><button class="nv-btn" id="dino-rst">Reset</button>`,
  });

  f_host.innerHTML = `
    <div class="demo-card">
      <div class="demo-title">Interactive Mini-Game: Console 2000 2D Dino Translation &amp; Rotation</div>
      <div class="demo-split">
        ${consoleHtml}
        <div class="rot-matrix-panel">
          <div class="rot-panel-title">2D Equation &amp; Step Table · θ = <strong id="dino-ang-lbl">0°</strong></div>
          <pre id="dino-mat"></pre>
          <div class="demo-table-wrap dino-table-wrap" id="dino-table-wrap">
            <table class="demo-step-table">
              <thead><tr><th>Step</th><th>Action</th><th>Pos [x, y]</th><th>θ</th></tr></thead>
              <tbody id="dino-table-body"></tbody>
            </table>
          </div>
          <div class="demo-readout" id="dino-readout"></div>
        </div>
      </div>
    </div>
  `;

  const canvasEl = f_host.querySelector("#dino-canvas");
  const angLbl = f_host.querySelector("#dino-ang-lbl");
  const matEl = f_host.querySelector("#dino-mat");
  const tableWrapEl = f_host.querySelector("#dino-table-wrap");
  const tableBodyEl = f_host.querySelector("#dino-table-body");
  const readoutEl = f_host.querySelector("#dino-readout");

  let tx = 0;
  let ty = 0;
  let angleDeg = 0;
  let meteorActive = false;
  let meteorY = K_METEOR_START_Y;
  let meteorImpact = false;
  let dinoSteps = [];

  const renderDinoTable = () => {
    tableBodyEl.innerHTML = dinoSteps
      .map(
        (st, idx) => `
          <tr class="${st.deg >= K_EXTINCT_SPIN_THRESHOLD_DEG ? "is-collision" : ""}">
            <td>t${idx}</td>
            <td>${st.action}</td>
            <td>[${st.tx}, ${st.ty}]</td>
            <td>${st.deg}°</td>
          </tr>
        `,
      )
      .join("");
    tableWrapEl.scrollTop = tableWrapEl.scrollHeight;
  };

  const pushDinoStep = (f_action) => {
    dinoSteps.push({ action: f_action, tx, ty, deg: angleDeg });
    if (dinoSteps.length > K_MAX_STEP_ROWS) dinoSteps.shift();
    renderDinoTable();
  };

  const render = () => {
    const { ctx, width: cw, height: ch } = getHiDpiContext(canvasEl, K_DINO_SCREEN_W, K_DINO_SCREEN_H);
    const deg = angleDeg;
    angLbl.textContent = `${deg}°`;

    drawPrehistoricBackground(ctx, cw, ch);
    drawCartesianGrid(ctx, cw, ch, 40, "rgba(255, 255, 255, 0.04)");

    const px = cw * 0.45 + tx;
    const py = ch * 0.62 - ty;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate((-deg * Math.PI) / 180.0);
    drawDetailedPixelDino(ctx, meteorImpact);
    ctx.restore();

    if (deg >= K_EXTINCT_SPIN_THRESHOLD_DEG) {
      meteorActive = true;
      const bx = Math.min(cw - 266, Math.max(8, px - 90));
      const by = Math.max(10, py - 86);
      ctx.fillStyle = "#16161e";
      ctx.strokeStyle = "#f7768e";
      ctx.lineWidth = 1.5;
      ctx.fillRect(bx, by, 258, 28);
      ctx.strokeRect(bx, by, 258, 28);
      ctx.fillStyle = "#f7768e";
      ctx.font = "bold 9.5px monospace";
      ctx.fillText("If you use me like this, I prefer to be extinct!", bx + 6, by + 18);
    } else {
      meteorActive = false;
      meteorY = K_METEOR_START_Y;
      meteorImpact = false;
    }

    if (meteorActive) {
      if (!meteorImpact) {
        meteorY += K_METEOR_STEP_Y;
        if (meteorY >= py - 10) meteorImpact = true;
      }
      ctx.fillStyle = "#ff9e64";
      ctx.beginPath();
      ctx.arc(px, Math.min(meteorY, py), meteorImpact ? 26 : 12, 0, Math.PI * 2);
      ctx.fill();
    }

    const s = rotate2dPoint(1, 0, deg);
    const tex = `\\begin{bmatrix} x' \\\\ y' \\end{bmatrix} = \\begin{bmatrix} ${s.cos.toFixed(3)} & ${(-s.sin).toFixed(3)} \\\\ ${s.sin.toFixed(3)} & ${s.cos.toFixed(3)} \\end{bmatrix} \\begin{bmatrix} x_0 \\\\ y_0 \\end{bmatrix} + \\begin{bmatrix} ${tx} \\\\ ${ty} \\end{bmatrix}`;
    if (window.katex) {
      matEl.innerHTML = window.katex.renderToString(tex, { displayMode: true, throwOnError: false });
    } else {
      matEl.textContent = `[x', y']^T = R(${deg}°)·[x₀, y₀]^T + [${tx}, ${ty}]^T`;
    }
    readoutEl.innerHTML = `<span>Pivot t = <strong>[${tx}, ${ty}]</strong> · A (+45°) / B (-45°)</span>`;
  };

  const loop = () => {
    if (!document.body.contains(canvasEl)) return;
    if (meteorActive && !meteorImpact) render();
    requestAnimationFrame(loop);
  };

  f_host.querySelectorAll("button[data-dtx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dtx = Number(btn.dataset.dtx);
      const dty = Number(btn.dataset.dty);
      tx = Math.min(K_DINO_MAX_TX, Math.max(-K_DINO_MAX_TX, tx + dtx));
      ty = Math.min(K_DINO_MAX_TY, Math.max(K_DINO_MIN_TY, ty + dty));
      pushDinoStep(`T[${dtx >= 0 ? `+${dtx}` : dtx},${dty >= 0 ? `+${dty}` : dty}]`);
      render();
    });
  });

  f_host.querySelector("#dino-rot-fwd").addEventListener("click", () => {
    angleDeg = angleDeg >= 360 ? K_DINO_STEP_ROT_DEG : Math.min(360, angleDeg + K_DINO_STEP_ROT_DEG);
    meteorY = K_METEOR_START_Y;
    meteorImpact = false;
    pushDinoStep(`R(+${K_DINO_STEP_ROT_DEG}°)`);
    render();
  });

  f_host.querySelector("#dino-rot-back").addEventListener("click", () => {
    angleDeg = angleDeg <= 0 ? 360 - K_DINO_STEP_ROT_DEG : Math.max(0, angleDeg - K_DINO_STEP_ROT_DEG);
    if (angleDeg < K_EXTINCT_SPIN_THRESHOLD_DEG) {
      meteorY = K_METEOR_START_Y;
      meteorImpact = false;
    }
    pushDinoStep(`R(-${K_DINO_STEP_ROT_DEG}°)`);
    render();
  });

  f_host.querySelector("#dino-rst").addEventListener("click", () => {
    tx = 0;
    ty = 0;
    angleDeg = 0;
    meteorY = K_METEOR_START_Y;
    meteorImpact = false;
    dinoSteps = [{ action: "init", tx: 0, ty: 0, deg: 0 }];
    renderDinoTable();
    render();
  });

  observeResize(canvasEl, render);
  dinoSteps = [{ action: "init", tx: 0, ty: 0, deg: 0 }];
  renderDinoTable();
  render();
  requestAnimationFrame(loop);
}
