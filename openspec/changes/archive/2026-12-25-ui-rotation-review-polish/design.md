# Design: Rotation Tutorial Review Polish

## Prose Refinements (`rotations-and-translations.md`)
- Section 3 intro: add a concise 1-line note distinguishing Three.js Y-up (`+Y` up, `+Z` nose-to-tail, `+X` wing-to-wing) from aerospace NED/FRD (`+X` nose, `+Y` right wing, `+Z` down).
- Section 3 (Approach A / B): connect back to the museum statue vs. apple analogy by noting that rotating the observer/camera around a static object is the inverse transform ($R^T = R^{-1}$ or $q^{-1}$).

## Demo B Initial State (`mountF117QuaternionDemo`)
- Initialize `q` using `quatMultiply(quatFromAxisAngle(0, 1, 0, 40), quatFromAxisAngle(1, 0, 0, 30))`, producing `q ≈ [0.908, 0.243i, 0.330j, -0.089k]` and matching Demo A's default matrix on first render.
- Keep `Reset` restoring Identity `[1, 0, 0, 0]` as before (or let Reset restore Identity cleanly).
