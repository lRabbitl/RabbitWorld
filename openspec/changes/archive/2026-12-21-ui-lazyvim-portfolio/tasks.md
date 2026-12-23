# Tasks

## 1. Governance & Local Preview Script

- [x] 1.1 Register `three` (`0.170.0`, `MIT`) in `THIRD_PARTY_NOTICES.md`
- [x] 1.2 Create `tools/dev/src/rbwd/dev/serve_web.sh` (with SPDX + `# Purpose:`/`# Usage:` headers) to serve `web/` on `http://localhost:8080`

## 2. LazyVim Portfolio Shell & Content (`web/`)

- [x] 2.1 Create `web/index.html` and `web/styles/lazyvim.css` implementing the TokyoNight LazyVim layout (`neo-tree` sidebar, `bufferline` tabs, `lualine` statusline, `:` command bar, unit & precision controls)
- [x] 2.2 Create `web/src/units.js`, `web/src/markdown.js`, `web/content/pages.json`, and separate Markdown pages (`web/content/about.md`, `web/content/blog/hello-world.md`, `web/content/physics/orbital/two-body.md`)

## 3. 3D Three.js Orbital Viewport & App Wiring

- [x] 3.1 Create `web/src/orbit3d.js` rendering 3D Earth, starfield, elliptical orbit trail, satellite mesh, and `OrbitControls`
- [x] 3.2 Create `web/src/main.js` wiring buffer navigation, Vim shortcuts, `:` commands, unit/precision switching, and live orbital controls

## 4. Verification

- [x] 4.1 Run `python3 tools/governance/src/rbwd/governance/check_governance.py --root .`, `python3 tools/dev/src/rbwd/dev/check_docs.py --root .`, `docker compose run --rm dev bazel test //...`, and `openspec validate "ui-lazyvim-portfolio"`

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
