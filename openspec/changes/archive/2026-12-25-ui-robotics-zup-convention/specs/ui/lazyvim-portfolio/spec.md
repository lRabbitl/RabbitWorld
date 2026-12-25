# Delta Spec: ui/lazyvim-portfolio

## MODIFIED Requirements

### Requirement: Fundamentals of Rotation Page, 3D Asset Directory, and Interactive Demos
`web/` SHALL include `web/assets/models/` for 3D portfolio assets (`f117a_nighthawk_1to1.obj`) and `web/content/physics/fundamentals/rotations-and-translations.md` linked in the LazyVim explorer and tabs, using the **Robotics Z-Up** convention (`+X` Red Nose/Roll, `+Y` Green Left Wing/Pitch, `+Z` Blue Sky/Yaw) with explicit color-coded axis legends, active vs. passive inverse transforms ($R^T$, $q^{-1}$), and Demo B initialized at `Pitch = 30°, Yaw = 40°`.

#### Scenario: Exploring Perspective, 2D Grid/Dino Rotation, and 3D F-117 Nighthawk Demos
- **WHEN** a user opens `physics/fundamentals/rotations-and-translations.md`
- **THEN** the page renders all 2D and 3D demos in Robotics Z-Up with explicit `+X/+Y/+Z` axis legends and both Demo A and Demo B initialized at `Pitch = 30°, Yaw = 40°`
