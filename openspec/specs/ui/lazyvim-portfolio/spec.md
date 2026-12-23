# lazyvim-portfolio Specification

## Purpose

Defines RabbitWorld's LazyVim-inspired web portfolio shell (`hello-world.md`, `blog/`, `physics/`), interactive 3D Three.js planetary/orbital viewport, and presentation-boundary unit and precision selector.

## Requirements

### Requirement: LazyVim-Style Navigation and Buffer Shell
`web/` SHALL provide a LazyVim-inspired interface with a left `neo-tree` explorer (`hello-world.md`, `blog/`, `physics/orbital/two-body`, and `soon` placeholders for `flight/` and `mechanisms/`), top `bufferline` tabs, and bottom `lualine` statusline with keyboard navigation (`:`, `Space`, `r`, `u`).

#### Scenario: Opening the portfolio, switching buffers, and preserving URL routes
- **WHEN** a user opens `web/index.html`, switches pages, or refreshes the browser on a route such as `#/physics/fundamentals/rotations-and-translations`
- **THEN** the URL hash updates to a shareable route per buffer, refreshing preserves the active page, and browser Back/Forward navigation switches buffers cleanly

### Requirement: 3D Planetary and Orbital Viewport
The `physics/orbital/two-body` view SHALL render an interactive 3D Earth and elliptical orbit trajectory using Three.js (`OrbitControls`, position/velocity vectors, live telemetry) behind a clean `SimulationPort` boundary compatible with future WASM `step(f_dtS)` state.

#### Scenario: Adjusting orbital parameters in 3D view
- **WHEN** a user adjusts perigee altitude or eccentricity or toggles play/pause/reset
- **THEN** the 3D orbit, satellite position, and live telemetry (period, specific energy, speed, altitude) update in real time

### Requirement: Presentation-Boundary Unit and Precision Selector
The UI SHALL provide a global unit selector (`SI / Metric` vs `Imperial / Aerospace`) and numerical precision selector (`1`–`6` decimal places) that converts displayed telemetry without altering internal SI calculations.

#### Scenario: Switching between SI and Imperial/Aerospace units
- **WHEN** a user toggles the unit selector from `SI` to `Imperial/Aero` or changes precision
- **THEN** altitude, radius, and speed telemetry convert immediately (e.g., `km` to `nmi`/`ft`, `km/s` to `kn`) at the requested precision

### Requirement: Markdown-Backed Pages and Embedded Fundamentals Demos
`web/` SHALL load each portfolio page from its own Markdown file (`hello-world.md`, `blog/why-cpp-wasm.md`, `physics/fundamentals/gravity-and-forces.md`, `physics/orbital/two-body.md`) and render `{{demo:...}}` placeholders for interactive physics demonstrations.

#### Scenario: Exploring Mass, Weight, Density, Black Hole Collapse, and Mutual Attraction
- **WHEN** a user opens `physics/fundamentals/gravity-and-forces.md`
- **THEN** the page renders the Mass/Weight/Density/Black Hole demo (with a checkbox to lock dashed rings to `1R₀..5R₀` or unlock them so `1R..5R` scale with the current body radius `R`, logarithmic vertical colorbar, `v_esc` readout, and `you are now spaghetti` collapse state) and the Two-Body Mutual Attraction demo

### Requirement: Configurable Number Formatting and Automatic Responsive Layout
The UI SHALL provide a `Fmt:` selector (`space-dot`, `dot-comma`, `none-dot`) applied across all telemetry and demos, and SHALL automatically adapt from side-by-side desktop buffers to a stacked scrollable layout at viewport widths `<= 820px`.

#### Scenario: Switching number format or viewing on a narrow mobile screen
- **WHEN** a user changes `Fmt:` or resizes the viewport to `<= 820px`
- **THEN** all numeric readouts update their thousands/decimal separators immediately and the LazyVim workspace stacks vertically with natural vertical scrolling

### Requirement: LaTeX Equation Rendering and HiDPI Analytical Plots
`web/` SHALL render inline (`$...$`) and block (`$$...$$`) LaTeX equations via KaTeX (`MIT`), render 2D physics canvases at native `devicePixelRatio` (`clientWidth`-matched) with interactive pan/zoom/reset viewport controls, and display `R₁`/`R₂` sliders, `CoM`, `t_coll`, a graduated `a₁(t)`/`a₂(t)` acceleration plot, and a live auto-scrolling step telemetry table (`t0, t1, ...` up to collision) in `gravity-and-forces.md`.

#### Scenario: Viewing LaTeX equations and HiDPI physics plots
- **WHEN** a user opens `physics/fundamentals/gravity-and-forces.md` or `physics/orbital/two-body.orb`
- **THEN** equations render crisply with KaTeX and the 2D canvases render at native HiDPI resolution without blurry stretching

### Requirement: Fundamentals of Rotation Page, 3D Asset Directory, and Interactive Demos
`web/` SHALL include `web/assets/models/` for 3D portfolio assets (`f117a_nighthawk_1to1.obj`) and `web/content/physics/fundamentals/rotations-and-translations.md` linked in the LazyVim explorer and tabs, with modular interactive demos behind a `RotationPort` boundary (`web/src/physics/rotationPort.js`).

#### Scenario: Exploring Perspective, 2D Grid/Dino Rotation, and 3D F-117 Nighthawk Demos
- **WHEN** a user opens `physics/fundamentals/rotations-and-translations.md`
- **THEN** the page renders (1) an interactive 3D Apple vs. Museum Statue perspective demo, (2) a 2D Pokémon-style `[2,2] -> [4,4]` translation mini-game with a live step table, (3) a 2D Box/Mini-Dino rotation demo (`30°, 45°, 90°, 180°, 225°`) with the max-spin extinction/meteorite easter egg, and (4) two 3D F-117 Nighthawk viewports airborne over a procedural low-poly Nevada desert landscape comparing Euler rotation matrix order-dependence/gimbal lock against singularity-free quaternions

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
