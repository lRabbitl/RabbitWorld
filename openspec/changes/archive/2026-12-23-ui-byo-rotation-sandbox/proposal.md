# Proposal: Bring Your Own Matrix or Quaternion F-117A Sandbox

## Why
After exploring Euler rotation matrices and quaternions with sliders and drag-to-rotate controls in `physics/fundamentals/rotations-and-translations.md`, learners benefit from testing **arbitrary user-supplied 3x3 matrices and 4D quaternions** directly on the F-117A Nighthawk to verify what makes a valid rotation ($R^T R = I$, $\det(R) = +1$, $|q| = 1$).

## What Changes
1. **Validation & Conversion Helpers (`web/src/physics/rotationPort.js`):**
   - Add `analyzeMat3(f_mat)` computing determinant $\det(R)$ and max orthogonality error $\max |R^T R - I|$ (zero magic numbers, JSDoc `@param`/`@returns`).
2. **Interactive BYO Rotation Demo (`web/src/demos/rotation/f117EulerAndQuat.js` & `web/src/demos/fundamentalsRegistry.js`):**
   - Add `mountF117ByoDemo(f_host)` (`{{demo:rotation-f117-byo}}`) letting users toggle between **3x3 Matrix input** (9 editable cells) and **Quaternion `[w, x, y, z]` input** (4 editable cells), with preset quick-fills, live orthogonality/determinant/norm diagnostics, and immediate 3D F-117A Nighthawk orientation over the twilight Nevada desert.
3. **Markdown Integration (`web/content/physics/fundamentals/rotations-and-translations.md` & `web/styles/lazyvim.css`):**
   - Add Approach C ("Bring Your Own Matrix or Quaternion") with clear instructions and styling for the 3x3 / 4D input grids.

## Out of Scope
- Modifying C++ `engine/math/` (already tested and verified in `v0.2.0`) or Emscripten WASM compilation.

## Third-Party Dependencies & Lock-In
- **None newly added.**

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
