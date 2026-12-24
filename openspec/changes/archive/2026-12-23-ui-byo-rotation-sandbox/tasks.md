# Tasks: Bring Your Own Matrix or Quaternion F-117A Sandbox

- [x] **1. Matrix Analysis Helper (`web/src/physics/rotationPort.js`)**
  - Add `analyzeMat3(f_mat)` computing `det` and `orthoError` ($\max |R^T R - I|$) with JSDoc `@param`/`@returns` and named constants.
- [x] **2. Interactive BYO F-117A Demo (`web/src/demos/rotation/f117EulerAndQuat.js` & `fundamentalsRegistry.js`)**
  - Implement `mountF117ByoDemo(f_host)` with 3x3 matrix / 4D quaternion mode switch, editable numeric inputs, preset buttons, live diagnostics, and 3D F-117A Nighthawk orientation.
  - Register `rotation-f117-byo` in `web/src/demos/fundamentalsRegistry.js` and style input grids in `web/styles/lazyvim.css`.
- [x] **3. Page Content (`web/content/physics/fundamentals/rotations-and-translations.md`)**
  - Add Approach C ("Bring Your Own Matrix or Quaternion") section with `{{demo:rotation-f117-byo}}` (no em-dashes).
- [x] **4. Quality Gates & OpenSpec Sync**
  - Run `check_governance.py`, `check_docs.py`, `node --check`, and `docker compose run --rm dev bazel test //...`.
  - Sync delta spec to `openspec/specs/ui/lazyvim-portfolio/spec.md`, run `openspec validate --specs`, and archive change.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
