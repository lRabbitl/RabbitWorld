# Tasks: Rotation Tutorial Review Polish

- [x] Add 1-line Y-up vs. aerospace NED/FRD axis convention note in `rotations-and-translations.md`.
- [x] Add active vs. passive inverse-rotation ($R^T$ / $q^{-1}$) note closing the apple vs. statue arc in `rotations-and-translations.md`.
- [x] Initialize `mountF117QuaternionDemo` (Demo B) at `Pitch = 30°, Yaw = 40°` (`q_y(40°) * q_x(30°)`) in `f117EulerAndQuat.js`.
- [x] Validate OpenSpec (`openspec validate`), run `node --test web/tests/*.test.mjs`, `check_docs.py`, archive, and show `git diff`.
