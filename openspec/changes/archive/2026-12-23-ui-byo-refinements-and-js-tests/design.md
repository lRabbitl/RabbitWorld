# Design: BYO Rotation Refinements & JS Test Architecture

## BYO Mode Persistence & Snippet Generation
- `mountF117ByoDemo` stores `lastAppliedMat` and `lastAppliedQuat`. Switching to `mat` populates the 3x3 inputs via `setMatInputs(lastAppliedMat)`; switching to `quat` converts `lastAppliedMat` via `mat3ToQuaternion` and populates the `[w, x, y, z]` inputs.
- `generateRotationSnippet(f_lang, f_mode, f_state)` dispatches to `buildCppSnippet`, `buildPythonSnippet`, and `buildJsSnippet` so each language generates a `rotatePoints`/`rotate_points` function matching the active representation (`Mat3`/3x3 matrix, `Quaternion`/conjugation, or Euler angles + axis order) called from `main()`.

## JavaScript Test Suite (`web/tests/*.test.mjs`)
- Uses Node.js built-in `node:test` and `node:assert/strict` (zero external npm dependencies, compatible with `node --test web/tests/*.test.mjs`).
- Separates pure math, formatting, markdown, and snippet generation logic from DOM/Three.js rendering modules so all pure logic is 100% unit-tested.
