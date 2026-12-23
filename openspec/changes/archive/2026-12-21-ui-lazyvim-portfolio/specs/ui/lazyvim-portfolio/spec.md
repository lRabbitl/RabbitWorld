# Spec Delta

## Purpose

Defines RabbitWorld's LazyVim-inspired web portfolio shell (`about`, `blog/`, `physics/`), interactive 3D Three.js planetary/orbital viewport, and presentation-boundary unit and precision selector.

## ADDED Requirements

### Requirement: LazyVim-Style Navigation and Buffer Shell
`web/` SHALL provide a LazyVim-inspired interface with a left `neo-tree` explorer (`hello-world.md`, `blog/`, `physics/orbital/two-body`, and `soon` placeholders for `flight/` and `mechanisms/`), top `bufferline` tabs, and bottom `lualine` statusline with keyboard navigation (`:`, `Space`, `r`, `u`).

#### Scenario: Opening the portfolio and switching buffers
- **WHEN** a user opens `web/index.html` in a browser
- **THEN** `hello-world.md` opens by default and clicking sidebar items or using `:` commands switches between `hello-world.md`, `blog/`, and `physics/orbital/two-body`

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

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
