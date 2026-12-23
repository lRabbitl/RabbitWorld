# Proposal

## Why

Interactive refinements to the LazyVim web portfolio introduced a `physics/fundamentals/` page with embedded physics demos, a configurable number-format selector (`Fmt:`), automatic mobile responsiveness, and `hello-world.md` / `blog/why-cpp-wasm.md` landing/blog structure. Capturing these additions in OpenSpec keeps the `ui/lazyvim-portfolio` specification and traceability 100% synchronized with `web/`.

## What Changes

- Update `ui/lazyvim-portfolio` to specify:
  - Separate Markdown pages (`hello-world.md`, `blog/why-cpp-wasm.md`, `physics/fundamentals/gravity-and-forces.md`, `physics/orbital/two-body.md`) rendered via `web/src/markdown.js` (supporting `{{demo:...}}` embeds and inline `*` inside bold/italic spans).
  - Embedded interactive fundamentals demos (`web/src/fundamentalsDemos.js`):
    - **Mass, Weight, Density & Black Hole Collapse:** `Your Mass`, `Body Radius`, `Body Mass` (`kg`/`lbm` in scientific notation), planet presets, fixed-distance `1R₀..5R₀` rings with logarithmic vertical colorbar (`m/s²` / `ft/s²` and distance in `km`/`nmi`), live `v_esc` readout, and Schwarzschild collapse (`Weight: you are now spaghetti`).
    - **Two-Body Mutual Attraction:** `F = G * m1 * m2 / r^2` with Newton's 3rd Law arrows and live pull simulation.
  - Number format selector (`Fmt:`: `1 234.5`, `1.234,5`, `1234.5`) in `web/src/units.js` and `web/index.html`.
  - Automatic responsive layout (`@media (max-width: 820px)`) in `web/styles/lazyvim.css`.
  - Private local portrait asset isolation (`web/private_assets/` ignored by `.gitignore` and `.dockerignore`).

**Out of Scope:**
- C++20 orbital integrator or Emscripten WASM bindings.

**Third-Party Dependencies & Vendor Lock-in Assessment:**
- *Newly introduced:* None.
- *Vendor lock-in risk:* None.

## Capabilities

### New Capabilities

### Modified Capabilities
- `ui/lazyvim-portfolio`: Add Markdown-backed page architecture (`hello-world.md`, `physics/fundamentals/`), embedded interactive fundamentals demos, number-format selector (`Fmt:`), and automatic responsive mobile layout.

## Impact

- Web content & assets: `web/content/hello-world.md`, `web/content/blog/why-cpp-wasm.md`, `web/content/physics/fundamentals/gravity-and-forces.md`, `web/content/pages.json`.
- Web source & styles: `web/index.html`, `web/styles/lazyvim.css`, `web/src/markdown.js`, `web/src/units.js`, `web/src/fundamentalsDemos.js`, `web/src/main.js`.
- Ignores: `.gitignore`, `.dockerignore` (`web/private_assets/`).

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
