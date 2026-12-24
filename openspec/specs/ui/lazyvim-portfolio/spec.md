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

### Requirement: Bring Your Own 3x3 Matrix, Quaternion, or Permutable Euler F-117A Sandbox
`web/content/physics/fundamentals/rotations-and-translations.md` SHALL provide `{{demo:rotation-f117-byo}}` (`mountF117ByoDemo`) supporting `3x3 Matrix`, `Quaternion [w, x, y, z]`, and `Euler Angles (X, Y, Z)` with Up/Down axis-order buttons, cross-mode state persistence, a single `Reset` button matching default `0°` Euler values, live validity diagnostics, and a centered 3D F-117A Nighthawk with graduated axes.

#### Scenario: Applying custom 3x3 matrix, quaternion, or Euler permutation and exporting code
- **WHEN** a user enters a 3x3 matrix, quaternion `[w, x, y, z]`, or reordered `X, Y, Z` Euler angles and clicks **Apply to F-117A** or selects a snippet language
- **THEN** the demo displays live diagnostics, updates the centered F-117A Nighthawk against graduated 3D axes, and generates a copyable `C++20`, `Python`, or `JavaScript` rotation snippet for a 3D box of points

#### Scenario: Switching modes and resetting BYO state
- **WHEN** a user switches between `3x3 Matrix`, `Quaternion`, and `Euler Angles` or clicks **Reset**
- **THEN** the demo persists the active orientation into the newly selected mode's inputs and **Reset** restores `0°` Euler angles and Identity orientation

### Requirement: Mode-Specific Rotation Code Snippet Export
`web/src/demos/rotation/codeSnippet.js` SHALL generate a copyable, documented `C++20`, `Python`, or `JavaScript` snippet with a `main()` caller whose `rotatePoints`/`rotate_points` signature and implementation match the active BYO representation (`3x3 Matrix`, `Quaternion`, or `Euler Angles` + axis order).

#### Scenario: Exporting C++20, Python, or JavaScript snippets per rotation mode
- **WHEN** a user selects `C++20`, `Python`, or `JavaScript` while in `3x3 Matrix`, `Quaternion`, or `Euler Angles` mode
- **THEN** the snippet defines the corresponding matrix, quaternion, or Euler angles/order in `main()` and passes it to a documented `rotatePoints`/`rotate_points` function

### Requirement: Pure-Logic JavaScript Unit Test Suite
`web/tests/` SHALL provide automated `node --test` unit tests covering `rotationPort.js`, `codeSnippet.js`, `units.js`, `markdown.js`, `console2000.js`, and `constants.js` without external npm dependencies.

#### Scenario: Running the JavaScript unit test suite
- **WHEN** a developer runs `node --test web/tests/*.test.mjs`
- **THEN** all mathematical, formatting, markdown, and snippet-generation assertions pass cleanly

### Requirement: C++20 WebAssembly Math Bridge for Rotation Demos
`web/src/physics/rotationPort.js` SHALL load `web/wasm/rbwd_rotation.wasm` compiled from `engine/math` (`rbwd::math`) and delegate rotation matrix, quaternion, and SLERP computations to the compiled C++20 WASM exports once instantiated.

#### Scenario: Executing rotation math via compiled C++20 WASM
- **WHEN** `initRotationWasm()` completes in the browser or Node test suite
- **THEN** `isRotationWasmReady()` returns `true` and rotation/SLERP calls execute against `web/wasm/rbwd_rotation.wasm`

### Requirement: Unit-Sphere SLERP vs. Euler & Matrix Interpolation Demo
`web/content/physics/fundamentals/rotations-and-translations.md` SHALL provide `{{demo:rotation-sphere-slerp}}` (`mountSphereSlerpDemo`) comparing Quaternion SLERP (shortest great-circle arc), Euler angle Lerp (off-geodesic drift), and 3x3 Matrix Lerp (chord cutting inside the unit sphere with `det(R) < 1`) on a 3D unit sphere with a `t ∈ [0, 1]` scrubber, Play/Pause, and Reset.

#### Scenario: Comparing SLERP, Euler Lerp, and Matrix Lerp paths on a 3D sphere
- **WHEN** a user scrubs `t` from `0` to `1` or clicks **Play** in `{{demo:rotation-sphere-slerp}}`
- **THEN** the sphere displays the cyan SLERP geodesic (`|v|=1`), the amber Euler Lerp curve (with angular deviation), and the violet Matrix Lerp chord (`|v|<1`, `det(R)<1`)

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
