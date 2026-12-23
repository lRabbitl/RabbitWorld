// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

/**
 * Renders a reusable Console 2000 handheld bezel with LCD canvas, D-Pad, and action buttons.
 * @param {{shellClass: string, banner: string, canvasId: string, canvasW: number, canvasH: number, dpadAttrX: string, dpadAttrY: string, dpadSteps: {up: number[], down: number[], left: number[], right: number[]}, abHtml: string}} f_cfg Console configuration.
 * @returns {string} HTML markup for the Console 2000 handheld container.
 */
export function buildConsole2000Html(f_cfg) {
  const { shellClass, banner, canvasId, canvasW, canvasH, dpadAttrX, dpadAttrY, dpadSteps, abHtml } = f_cfg;
  return `
    <div class="gbc-shell ${shellClass}">
      <div class="gbc-bezel">
        <div class="gbc-banner"><span class="gbc-led"></span> ${banner}</div>
        <canvas id="${canvasId}" width="${canvasW}" height="${canvasH}"></canvas>
      </div>
      <div class="gbc-controls">
        <div class="gbc-dpad" aria-label="Console 2000 D-Pad">
          <button class="dpad-btn dpad-up" ${dpadAttrX}="${dpadSteps.up[0]}" ${dpadAttrY}="${dpadSteps.up[1]}" title="Up">▲</button>
          <button class="dpad-btn dpad-left" ${dpadAttrX}="${dpadSteps.left[0]}" ${dpadAttrY}="${dpadSteps.left[1]}" title="Left">◀</button>
          <div class="dpad-center"></div>
          <button class="dpad-btn dpad-right" ${dpadAttrX}="${dpadSteps.right[0]}" ${dpadAttrY}="${dpadSteps.right[1]}" title="Right">▶</button>
          <button class="dpad-btn dpad-down" ${dpadAttrX}="${dpadSteps.down[0]}" ${dpadAttrY}="${dpadSteps.down[1]}" title="Down">▼</button>
        </div>
        <div class="gbc-ab">${abHtml}</div>
      </div>
    </div>
  `;
}
