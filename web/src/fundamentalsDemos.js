// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import { mountMassWeightDensityDemo } from "./demoMassWeightDensity.js?v=44";
import { mountMutualAttractionDemo } from "./demoMutualAttraction.js?v=43";

/**
 * Mounts interactive fundamentals demos inside `[data-demo]` placeholders within `f_root`.
 * @param {HTMLElement} f_root Active Markdown pane container.
 * @param {() => {system: 'si'|'imp', precision: number, format: string}} f_getUnits Callback returning active UI unit settings.
 * @returns {void}
 */
export function mountFundamentalsDemos(f_root, f_getUnits) {
  const massWeightHost = f_root.querySelector('[data-demo="mass-weight-density"]');
  if (massWeightHost) {
    mountMassWeightDensityDemo(massWeightHost, f_getUnits);
  }
  const attractionHost = f_root.querySelector('[data-demo="gravity-attraction"]');
  if (attractionHost) {
    mountMutualAttractionDemo(attractionHost, f_getUnits);
  }
}
