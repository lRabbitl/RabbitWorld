# Delta Spec: ui/lazyvim-portfolio

## MODIFIED Requirements

### Requirement: Fundamentals of Rotation Page, 3D Asset Directory, and Interactive Demos
`web/` SHALL include `web/assets/models/` for 3D portfolio assets (`f117a_nighthawk_1to1.obj`) and `web/content/physics/fundamentals/rotations-and-translations.md` linked in the LazyVim explorer and tabs, with modular interactive demos behind a `RotationPort` boundary (`web/src/physics/rotationPort.js`), clarifying Y-up vs. aerospace NED/FRD axes, active vs. passive inverse transforms ($R^T$, $q^{-1}$), and initializing Demo B at `Pitch = 30°, Yaw = 40°` to match the worked example.

#### Scenario: Exploring Perspective, 2D Grid/Dino Rotation, and 3D F-117 Nighthawk Demos
- **WHEN** a user opens `physics/fundamentals/rotations-and-translations.md`
- **THEN** the page renders (1) an interactive 3D Apple vs. Museum Statue perspective demo, (2) a 2D Pokémon-style `[2,2] -> [4,4]` translation mini-game with a live step table, (3) a 2D Box/Mini-Dino rotation demo (`30°, 45°, 90°, 180°, 225°`) with the max-spin extinction/meteorite easter egg, and (4) two 3D F-117 Nighthawk viewports airborne over a procedural low-poly Nevada desert landscape both initialized at `Pitch = 30°, Yaw = 40°` comparing Euler rotation matrix order-dependence/gimbal lock against singularity-free quaternions
