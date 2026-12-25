# Proposal: Rotation Tutorial Review Polish & Demo B Initial Alignment

## Why
Technical review of `rotations-and-translations.md` identified three high-value refinements to bring the tutorial from 9/10 to 10/10:
1. Clarify the 3D scene's Y-up / Z-forward axis convention vs. the aerospace NED/FRD convention (`X` nose, `Y` right wing, `Z` down).
2. Close the active vs. passive rotation arc (apple vs. museum statue) by explicitly noting that rotating the observer/camera applies the inverse rotation ($R^T$ or $q^{-1}$).
3. Initialize **3D Demo B (Quaternions)** at the exact `Pitch = 30°`, `Yaw = 40°` orientation worked out in the text (`q = [0.908, 0.243i, 0.330j, -0.089k]`) instead of Identity `[1, 0, 0, 0]` so readers can verify every digit immediately on load.

## What Changes
- Update `web/content/physics/fundamentals/rotations-and-translations.md` with the 1-line axis-convention note and the inverse-rotation closing sentence.
- Update `mountF117QuaternionDemo` in `web/src/demos/rotation/f117EulerAndQuat.js` to initialize at `Pitch = 30°`, `Yaw = 40°` (`q_y(40°) * q_x(30°)`), matching Demo A and the step-by-step calculation.
