# Proposal

## Why

The codebase currently mixes `kPascalCase` constants (`kEarthMu`) with `m_camelCase` / `f_camelCase` prefixes, leaves several numeric literals as magic numbers in `web/src/` and `engine/`, and omits explicit parameter/return reasoning (`@param` / `@return`) in many function docblocks. Additionally, the recent KaTeX LaTeX rendering and HiDPI/acceleration-plot UI polish should be synced into `ui/lazyvim-portfolio`.

## What Changes

- Standardize constant naming across `engine/` and `.clang-tidy` to `k_camelCase` (e.g., `k_earthMu`, `k_earthRadiusM`, `k_gravityConstantG`, `k_speedOfLightMps`, `k_quantumGravityEnabled`).
- Eliminate magic numbers in `engine/` and `web/src/` by extracting named, documented constants (conversion factors, canvas layout dimensions, simulation time-warp).
- Add explicit `@param` (input reasoning) and `@return` / `@returns` (output reasoning) docblocks—plus the underlying physical principle where applicable—to all public functions in `engine/**/*.hpp` and `web/src/*.js`, and update `tools/dev/src/rbwd/dev/check_docs.py` to verify C++ and JS parameter/return documentation.
- Refactor `web/src/fundamentalsDemos.js` into focused, single-responsibility ES modules (`canvasHiDpi.js`, `demoMassWeightDensity.js`, `demoMutualAttraction.js`) following modern JS best practices (`const`/`let` only, no `var`, zero magic numbers).
- Sync `ui/lazyvim-portfolio` with KaTeX LaTeX equation rendering, `R₁`/`R₂` radius sliders, `CoM` / `t_coll` / graduated acceleration plot (`15x speed`), and HiDPI canvas scaling.

**Out of Scope:**
- Emscripten WASM compilation (`software/wasm-bridge`).
- New physics models beyond existing `engine/core`, `engine/math`, and `engine/orbital`.

**Third-Party Dependencies & Vendor Lock-in Assessment:**
- *Newly introduced:* `katex` (`0.16.11`, `MIT` license, permissive rank 2 — already documented in `THIRD_PARTY_NOTICES.md`).
- *Vendor lock-in risk:* None.

## Capabilities

### New Capabilities

### Modified Capabilities
- `dev-env/container-and-hooks`: Enforce `k_camelCase` constant naming, zero magic numbers, and explicit `@param`/`@return` reasoning in documentation checks.
- `ui/lazyvim-portfolio`: Sync KaTeX LaTeX math rendering, `R₁`/`R₂` sliders, barycenter/`t_coll`/graduated acceleration plot, and HiDPI canvas rendering.

## Impact

- Standards & Config: `.clang-tidy`, `openspec/config.yaml`, `tools/dev/src/rbwd/dev/check_docs.py`.
- C++ Engine: `engine/core/`, `engine/math/`, `engine/orbital/`.
- Web UI: `web/src/fundamentalsDemos.js`, `web/src/orbit3d.js`, `web/src/units.js`, `web/src/markdown.js`, `web/src/main.js`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
