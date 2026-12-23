# Proposal

## Why

Before building the full C++20 orbital propagator and Emscripten WASM bridge, RabbitWorld needs its LazyVim-inspired web portfolio shell (`web/`) and 3D planetary viewport (`Three.js`, `MIT`) so we can validate the user experience, page layout (`about.md`, `blog/`, `physics/orbital/`), and unit/precision switcher interactively in a browser.

## What Changes

- Create the `web/` LazyVim-inspired portfolio shell:
  - Left `neo-tree` explorer (`about.md`, `blog/`, `physics/orbital/two-body`, `physics/flight/` [soon], `physics/mechanisms/` [soon]).
  - Top `bufferline` tabs with global **Unit System (`SI` / `Imperial-Aero`)** and **Precision (`1`–`6` decimals)** selectors.
  - Bottom `lualine` statusline, `:` command palette (`:about`, `:blog`, `:orbital`, `:units si|imp`, `:help`), and Vim-style keyboard shortcuts.
  - Landing page (`about.md`) introducing Fontão Coelho (`⛲🐇`) and RabbitWorld's philosophy, a starter `blog/` post, and `physics/orbital/two-body` pairing orbital physics explanations (Kepler's laws, vis-viva, specific energy) with an interactive **3D Three.js Earth & elliptical orbit viewport** (using a clean `SimulationPort` interface ready to swap in C++20 WASM `step(f_dtS)`).
- Document `three` (`MIT` license) in `THIRD_PARTY_NOTICES.md`.
- Add `tools/dev/src/rbwd/dev/serve_web.sh` to preview `web/` locally with `python3 -m http.server`.

**Out of Scope:**
- Emscripten WASM compilation and C++20 orbital integrator (handled in `physics/orbital-integrator` and `software/wasm-bridge`).
- `.glb` models for planes, helicopters, and mechanical engines (deferred to `flight/` and `mechanisms/`).

**Third-Party Dependencies & Vendor Lock-in Assessment:**
- *Newly introduced:* `three` (`0.170.0`, `MIT` license, permissive rank 2) loaded via standard ES module importmap.
- *Vendor lock-in risk:* None (standard WebGL/Three.js `MIT` library, zero backend or framework lock-in).

## Capabilities

### New Capabilities
- `ui/lazyvim-portfolio`: LazyVim-inspired client-side web shell (`about`, `blog/`, `physics/`), 3D Three.js orbital viewport, and SI/Imperial unit & precision switcher.

### Modified Capabilities

## Impact

- Web frontend: `web/index.html`, `web/styles/lazyvim.css`, `web/src/main.js`, `web/src/orbit3d.js`, `web/src/units.js`, `web/src/content.js`.
- Governance & Dev tooling: `THIRD_PARTY_NOTICES.md`, `tools/dev/src/rbwd/dev/serve_web.sh`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
