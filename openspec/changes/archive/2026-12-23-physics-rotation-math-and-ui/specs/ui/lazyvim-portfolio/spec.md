# Delta Spec: ui/lazyvim-portfolio

## ADDED Requirements

### Requirement: Fundamentals of Rotation Page, 3D Asset Directory, and Interactive Demos
`web/` SHALL include `web/assets/models/` for 3D portfolio assets (`f117a_nighthawk_1to1.obj`) and `web/content/physics/fundamentals/rotation.md` linked in the LazyVim explorer and tabs, with modular interactive demos behind a `RotationPort` boundary (`web/src/rotationPort.js`).

#### Scenario: Exploring Perspective, 2D Grid/Dino Rotation, and 3D F-117 Nighthawk Demos
- **WHEN** a user opens `physics/fundamentals/rotation.md`
- **THEN** the page renders (1) an interactive 3D Apple vs. Museum Statue perspective demo, (2) a 2D Pokémon-style `[2,2] -> [4,4]` translation mini-game with a live step table, (3) a 2D Box/Mini-Dino rotation demo (`30°, 45°, 90°, 180°, 225°`) with the max-spin extinction/meteorite easter egg, and (4) two 3D F-117 Nighthawk viewports airborne over a procedural low-poly Nevada desert landscape comparing Euler rotation matrix order-dependence/gimbal lock against singularity-free quaternions

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
