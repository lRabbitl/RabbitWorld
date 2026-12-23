# Tasks

## 1. Concept of Operations (ConOps)

- [x] 1.1 Create `docs/architecture/CONOPS.md` (with copyright footer) defining actors, operational modes (native C++20 CLI/tests vs 100% client-side WASM browser), and the flagship two-body elliptical orbit scenario
- [x] 1.2 Verify `docs/architecture/CONOPS.md` passes `python3 tools/governance/check_governance.py --root .`

## 2. High-Level System Architecture

- [x] 2.1 Create `docs/architecture/SYSTEM_ARCHITECTURE.md` (with copyright footer) documenting the `web/` -> `wasm/` -> `engine/` dependency boundary, step-based `init`/`step(f_dtS)`/`getStateView` contract, and Mermaid/ASCII component diagram
- [x] 2.2 Verify `docs/architecture/SYSTEM_ARCHITECTURE.md` passes `python3 tools/governance/check_governance.py --root .` and `openspec validate "systems-conops-and-architecture"` succeeds

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
