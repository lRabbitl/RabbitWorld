# Tasks

## 1. Markdown Pages & Renderer Fixes

- [x] 1.1 Split pages into `web/content/hello-world.md`, `web/content/blog/why-cpp-wasm.md`, `web/content/physics/fundamentals/gravity-and-forces.md`, `web/content/physics/orbital/two-body.md`, and `web/content/pages.json`
- [x] 1.2 Fix `web/src/markdown.js` `formatInline` non-greedy `**...**` / `*...*` matching (fixing `**Weight (`W = m * g`)**`) and add `{{demo:...}}` support

## 2. Interactive Fundamentals Demos, Number Formatting, & Responsive CSS

- [x] 2.1 Implement `web/src/fundamentalsDemos.js` (`mass-weight-density` with fixed `1R₀..5R₀` rings, logarithmic vertical colorbar, scientific-notation `Body Mass (M)`, `v_esc` readout, and `you are now spaghetti` Black Hole collapse; plus `gravity-attraction` two-body pull)
- [x] 2.2 Add `Fmt:` number-format selector to `web/index.html`, `web/src/units.js`, and `web/src/main.js`
- [x] 2.3 Add automatic responsive `@media (max-width: 820px)` rules to `web/styles/lazyvim.css` and isolate `web/private_assets/` in `.gitignore` and `.dockerignore`

## 3. Verification

- [x] 3.1 Run `openspec validate "ui-fundamentals-and-responsive-polish"`, `node --check web/src/*.js`, `python3 tools/governance/src/rbwd/governance/check_governance.py --root .`, and `docker compose run --rm dev bazel test //...`

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
