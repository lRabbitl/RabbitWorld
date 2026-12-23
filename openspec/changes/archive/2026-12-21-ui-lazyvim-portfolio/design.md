# Design: LazyVim Portfolio Shell & 3D Three.js Viewport

## Context

See `proposal.md` for motivation and `docs/architecture/CONOPS.md` / `SYSTEM_ARCHITECTURE.md` for layer boundaries.

## Goals / Non-Goals

**Goals:**
- Build a zero-framework, zero-bundler static HTML/CSS/ES-Module frontend (`web/`) that runs immediately via `python3 -m http.server`.
- Match LazyVim's TokyoNight dark aesthetic (`neo-tree`, `bufferline`, `lualine`, `:` command bar).
- Render a smooth 3D Earth + elliptical orbit in Three.js (`MIT`) behind a `SimulationPort` abstraction so the upcoming C++20 WASM bridge drops in cleanly.

**Non-Goals:**
- Loading external `.glb` aircraft/helicopter models yet (deferred until `flight/` and `mechanisms/`).
- Compiling C++ to WASM in this change.

## Traceability

- `openspec/specs/ui/lazyvim-portfolio/spec.md`
  - Implementation: `web/index.html`, `web/styles/lazyvim.css`, `web/src/main.js`, `web/src/orbit3d.js`, `web/src/units.js`, `web/src/content.js`, `tools/dev/src/rbwd/dev/serve_web.sh`
  - Verification: `python3 tools/governance/src/rbwd/governance/check_governance.py --root .`, `python3 tools/dev/src/rbwd/dev/check_docs.py --root .`, `docker compose run --rm dev bazel test //...`, and live local HTTP preview.

## Decisions

1. **Zero-Bundler ES Modules + Importmap for Three.js**:
   - *Choice:* Use native browser ES Modules and `<script type="importmap">` in `web/index.html` pointing to `three@0.170.0`.
   - *Why:* Zero `node_modules` bloat, instant serve with `python3 -m http.server`, easy to swap to a local vendored/bundled `three.module.min.js` later for offline builds.

2. **Complexity & Code Health Assessment**:
   - *Algorithmic complexity:* Keplerian 3D preview & orbit curve sampling run in $O(S)$ ($S = 256$ orbit segments on parameter change) and $O(1)$ per animation frame.
   - *Potential code smells / risks:* `check_governance.py` scans `.js` files for top SPDX/copyright headers; all `web/src/*.js` files must carry the standard header.
   - *Third-party license / lock-in trade-offs:* `three` is `MIT` (permissive rank 2); zero backend/framework lock-in.

## Risks / Trade-offs

- **Importmap requires network access on first browser load** → Acceptable for initial UI prototype; can vendor `three.module.min.js` locally in a later offline-packaging step.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
