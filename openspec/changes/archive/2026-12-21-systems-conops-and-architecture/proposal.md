# Proposal

## Why

Before implementing core math, orbital mechanics, or WebAssembly bindings, RabbitWorld needs a clear Concept of Operations (ConOps) and high-level system architecture. Defining the operational modes, the C++20-to-WASM-to-UI boundary, and the flagship end-to-end validation scenario ensures every physics and software module aligns around a single coherent design.

## What Changes

- Define the `systems/conops-and-architecture` capability specification covering:
  - Dual operational modes: native C++20 CLI/verification runs and 100% client-side browser WASM exploration (zero backend/cloud lock-in).
  - High-level component architecture (`engine/` pure C++20 core <-> `wasm/` thin step-based bridge <-> `web/` Neovim-inspired portfolio UI).
  - Type-safe SI units inside `engine/` (planned via `mp-units`, `MIT` license) paired with a UI unit-system (SI/Metric vs Imperial/Aerospace) and display-precision selector at the presentation boundary.
  - The flagship end-to-end validation scenario: a two-body elliptical orbit around Earth (`rbwd::core` gravity + future orbital/integrator modules) verified against analytical Keplerian invariants.
- Create `docs/architecture/CONOPS.md` and `docs/architecture/SYSTEM_ARCHITECTURE.md` with ASCII/Mermaid diagrams and interface contracts.

**Out of Scope:**
- Implementing `Vec3`, numerical integrators, or orbital propagators (deferred to `physics/*` changes).
- Emscripten toolchain setup or frontend web code (deferred to `software/*` and `ui/*` changes).

**Third-Party Dependencies & Vendor Lock-in Assessment:**
- *Newly introduced:* None (pure Markdown documentation and OpenSpec artifacts).
- *Vendor lock-in risk:* None.

## Capabilities

### New Capabilities
- `systems/conops-and-architecture`: Concept of Operations, high-level C++20/WASM/UI component boundaries, and flagship end-to-end orbital validation contract.

### Modified Capabilities

## Impact

- Documentation: `docs/architecture/CONOPS.md`, `docs/architecture/SYSTEM_ARCHITECTURE.md`.
- Future module boundaries: `engine/`, `wasm/`, and `web/`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
