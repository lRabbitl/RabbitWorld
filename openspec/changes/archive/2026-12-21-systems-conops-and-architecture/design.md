# Design: ConOps and High-Level System Architecture

## Context

See `proposal.md` for motivation. Currently, `engine/core/` contains the Newtonian gravity foundation (`rbwd::core::earthGravityMagnitude`), and no `wasm/` or `web/` layers exist yet.

## Goals / Non-Goals

**Goals:**
- Document actors, operational modes, and data flows in `docs/architecture/CONOPS.md`.
- Define strict one-way dependency boundaries (`web/` -> `wasm/` -> `engine/`) in `docs/architecture/SYSTEM_ARCHITECTURE.md`.
- Lock in the step-based WASM state-view pattern before writing `physics/` or `software/` code.

**Non-Goals:**
- Writing C++ simulation state structs or Emscripten `BUILD.bazel` rules (handled in dedicated `physics/` and `software/` changes).

## Traceability

- `openspec/specs/systems/conops-and-architecture/spec.md`
  - Documentation deliverables: `docs/architecture/CONOPS.md`, `docs/architecture/SYSTEM_ARCHITECTURE.md`
  - Governance verification: `python3 tools/governance/check_governance.py --root .`

## Decisions

1. **Step-Managed C++ State (`init` / `step(f_dtS)` / `getStateView`)**:
   - *Choice:* C++ owns simulation state memory and advances in fixed/bounded `f_dtS` steps; JS/WASM reads flat contiguous state views per frame.
   - *Alternative:* Passing full JSON/object snapshots across JS/C++ every frame (rejected: GC pressure and serialization overhead at 60 FPS).

2. **Pure C++20 `engine/` Isolation & `mp-units` SI Enforcement**:
   - *Choice:* `engine/` only depends on the C++20 standard library and `mp-units` (`MIT`, permissive rank 2, to be added in the `physics/` units change) plus `googletest` for tests. Unit conversions for European (SI) and US/Aviation (Imperial/Aerospace) users happen strictly at the UI/presentation boundary.
   - *Why:* Guarantees native speed, compile-time dimensional safety (preventing unit-mismatch bugs), and zero WASM/DOM lock-in.

3. **Complexity & Code Health Assessment**:
   - *Algorithmic complexity:* Documentation-only change ($O(1)$ runtime impact); future `getStateView` design targets $O(1)$ zero-copy pointer/span exposure per frame.
   - *Potential code smells / risks:* Over-specifying internal C++ struct layouts before `physics/math-frames` exists; mitigated by keeping `SYSTEM_ARCHITECTURE.md` at the boundary/contract level.
   - *Third-party license / lock-in trade-offs:* Zero dependencies added; 100% client-side execution avoids all cloud/SaaS lock-in.

## Risks / Trade-offs

- **Architecture drift as `physics/` grows** → Update `docs/architecture/SYSTEM_ARCHITECTURE.md` only when layer boundaries change, keeping module-level details in each `openspec/specs/<domain>/` spec.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
