# Design: Bring Your Own Matrix or Quaternion F-117A Sandbox

## Architecture & Traceability Mapping

| Spec | Target Files | Verification Targets |
| :--- | :--- | :--- |
| `ui/lazyvim-portfolio` | `web/src/physics/rotationPort.js`, `web/src/demos/rotation/f117EulerAndQuat.js`, `web/src/demos/fundamentalsRegistry.js`, `web/content/physics/fundamentals/rotations-and-translations.md`, `web/styles/lazyvim.css`, `web/src/main.js`, `web/index.html` | `node --check`, `check_docs.py`, `check_governance.py`, `openspec validate --specs` |

## Technical Decisions
- **Reuse `createNighthawkDesertStage` & `quaternionToMat3`:** The BYO demo reuses the existing Three.js Nevada desert stage and `quaternionToMat3` in `rotationPort.js` with zero duplicated 3D setup.
- **Matrix Diagnostics (`analyzeMat3`):** Computes $R^T R - I$ max absolute error ($O(1)$ fixed 3x3 loop) and Sarrus determinant $\det(R)$ ($O(1)$) so users see immediately whether their custom matrix is a pure SO(3) rotation ($\det = +1$, error $< 10^{-3}$), a reflection ($\det < 0$), or sheared/scaled.
- **Non-orthogonal Matrix Handling:** When `Apply to F-117A` is clicked in Matrix mode, `THREE.Matrix4.set(...)` applies the user's 3x3 matrix directly via `pivot.matrixAutoUpdate = true` / `setRotationFromMatrix` (or `Matrix4` upper-left 3x3) and reports a clear warning if non-orthogonal.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
