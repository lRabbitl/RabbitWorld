# Design: Fundamentals Demos, Number Formatting, and Responsive Layout

## Context

See `proposal.md` for motivation. Extends `ui/lazyvim-portfolio` without adding any external dependencies.

## Goals / Non-Goals

**Goals:**
- Decouple page content into standalone `.md` files (`web/content/`) with a lightweight zero-dependency Markdown renderer (`web/src/markdown.js`).
- Visualize Newton's Shell Theorem faithfully via fixed-distance `1R₀..5R₀` reference rings and a logarithmic vertical colorbar.
- Support automatic mobile responsiveness via CSS `@media (max-width: 820px)` and private local image isolation via `web/private_assets/`.

**Non-Goals:**
- Integrating C++20 WASM state into `fundamentalsDemos.js` (pure JS educational demos; WASM integration targets `orbital` and future `flight`/`mechanisms`).

## Traceability

- `openspec/specs/ui/lazyvim-portfolio/spec.md`
  - Implementation: `web/index.html`, `web/styles/lazyvim.css`, `web/src/markdown.js`, `web/src/units.js`, `web/src/fundamentalsDemos.js`, `web/src/main.js`, `web/content/**`, `.gitignore`, `.dockerignore`
  - Verification: `node --check web/src/*.js`, `python3 tools/governance/src/rbwd/governance/check_governance.py --root .`, `docker compose run --rm dev bazel test //...`

## Decisions

1. **Fixed Reference Rings (`1R₀..5R₀`) & Logarithmic Colorbar**:
   - *Choice:* Anchor reference rings and the vertical colorbar to the uncompressed planet radius `R₀` while shrinking `visRadius` inside `1R₀` when `R` decreases.
   - *Why:* Prevents the misleading impression that shrinking a planet reduces its outer gravitational reach (Newton's Shell Theorem).

2. **Complexity & Code Health Assessment**:
   - *Algorithmic complexity:* $O(1)$ per frame for `mountMassWeightDensity` and `mountAttraction` (fixed 5 rings, 2 bodies); $O(L)$ over $L$ Markdown lines in `renderMarkdown`.
   - *Potential code smells / risks:* `formatInline` regex previously broke `**Weight (`W = m * g`)**` because `[^*]+` stopped at the `*` inside `m * g`; fixed using non-greedy `.+?`.
   - *Third-party license / lock-in trade-offs:* Zero new dependencies.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
