# Spec Delta

## ADDED Requirements

### Requirement: Markdown-Backed Pages and Embedded Fundamentals Demos
`web/` SHALL load each portfolio page from its own Markdown file (`hello-world.md`, `blog/why-cpp-wasm.md`, `physics/fundamentals/gravity-and-forces.md`, `physics/orbital/two-body.md`) and render `{{demo:...}}` placeholders for interactive physics demonstrations.

#### Scenario: Exploring Mass, Weight, Density, Black Hole Collapse, and Mutual Attraction
- **WHEN** a user opens `physics/fundamentals/gravity-and-forces.md`
- **THEN** the page renders the Mass/Weight/Density/Black Hole demo (with fixed-distance `1R₀..5R₀` rings, logarithmic vertical colorbar, `v_esc` readout, and `you are now spaghetti` collapse state) and the Two-Body Mutual Attraction demo

### Requirement: Configurable Number Formatting and Automatic Responsive Layout
The UI SHALL provide a `Fmt:` selector (`space-dot`, `dot-comma`, `none-dot`) applied across all telemetry and demos, and SHALL automatically adapt from side-by-side desktop buffers to a stacked scrollable layout at viewport widths `<= 820px`.

#### Scenario: Switching number format or viewing on a narrow mobile screen
- **WHEN** a user changes `Fmt:` or resizes the viewport to `<= 820px`
- **THEN** all numeric readouts update their thousands/decimal separators immediately and the LazyVim workspace stacks vertically with natural vertical scrolling

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
