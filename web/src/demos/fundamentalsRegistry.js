// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

import { mountMassWeightDensityDemo } from "./gravity/massWeightDensity.js?v=53";
import { mountMutualAttractionDemo } from "./gravity/mutualAttraction.js?v=53";
import {
  mountF117AxesDemo,
  mountF117ByoDemo,
  mountF117EulerDemo,
  mountF117QuaternionDemo,
  mountSphereSlerpDemo,
} from "./rotation/f117EulerAndQuat.js?v=77";
import { mountRotation2dDinoDemo, mountRotation2dTranslateDemo } from "./rotation/gridAndDino2d.js?v=58";
import { mountRotationPerspectiveDemo } from "./rotation/perspective3d.js?v=72";

/**
 * Mounts interactive fundamentals demos inside `[data-demo]` placeholders within `f_root`.
 * @param {HTMLElement} f_root Active Markdown pane container.
 * @param {() => {system: 'si'|'imp', precision: number, format: string}} f_getUnits Callback returning active UI unit settings.
 * @returns {void}
 */
export function mountFundamentalsDemos(f_root, f_getUnits) {
  const massWeightHost = f_root.querySelector('[data-demo="mass-weight-density"]');
  if (massWeightHost) mountMassWeightDensityDemo(massWeightHost, f_getUnits);

  const attractionHost = f_root.querySelector('[data-demo="gravity-attraction"]');
  if (attractionHost) mountMutualAttractionDemo(attractionHost, f_getUnits);

  const perspHost = f_root.querySelector('[data-demo="rotation-perspective"]');
  if (perspHost) mountRotationPerspectiveDemo(perspHost);

  const pkmHost = f_root.querySelector('[data-demo="rotation-2d-translate"]');
  if (pkmHost) mountRotation2dTranslateDemo(pkmHost);

  const dinoHost = f_root.querySelector('[data-demo="rotation-2d-dino"]');
  if (dinoHost) mountRotation2dDinoDemo(dinoHost);

  const f117AxesHost = f_root.querySelector('[data-demo="rotation-f117-axes"]');
  if (f117AxesHost) mountF117AxesDemo(f117AxesHost);

  const f117EulerHost = f_root.querySelector('[data-demo="rotation-f117-euler"]');
  if (f117EulerHost) mountF117EulerDemo(f117EulerHost);

  const f117QuatHost = f_root.querySelector('[data-demo="rotation-f117-quat"]');
  if (f117QuatHost) mountF117QuaternionDemo(f117QuatHost);

  const sphereSlerpHost = f_root.querySelector('[data-demo="rotation-sphere-slerp"]');
  if (sphereSlerpHost) mountSphereSlerpDemo(sphereSlerpHost);

  const f117ByoHost = f_root.querySelector('[data-demo="rotation-f117-byo"]');
  if (f117ByoHost) mountF117ByoDemo(f117ByoHost);
}
