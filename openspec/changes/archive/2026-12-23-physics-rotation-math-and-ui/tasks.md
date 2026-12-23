# Tasks: Physics Rotation Math & Fundamentals of Rotation

- [x] **1. C++20 Zero-Allocation Rotation Math (`engine/math/`)**
  - Create `engine/math/include/rbwd/math/rotation.hpp` and `rotation.inl` with `Mat3<T>`, `Quaternion<T>`, and `rotate2D` (`std::array`, zero heap alloc, `k_camelCase` constants, `@param`/`@return` + physical principle docblocks, SPDX MIT header).
  - Add `engine/math/tests/rbwd/math/rotation_test.cpp` and register `//engine/math:rotation_test` in `engine/math/BUILD.bazel` verifying orthogonality, non-commutativity, quaternion unit norm, matrix equivalence, and gimbal-lock immunity.
- [x] **2. 3D Asset Setup (`web/assets/models/`)**
  - Create `web/assets/models/` directory (with procedural low-poly stealth-jet fallback ready until `f117a_nighthawk_1to1.obj` is placed in `web/assets/models/`).
- [x] **3. Polished `rotation.md` & LazyVim Navigation Integration**
  - Write `web/content/physics/fundamentals/rotation.md` (refined narrative from `script`, KaTeX equations, `{{demo:...}}` placeholders).
  - Register `rotation` in `web/content/pages.json`, `web/index.html` (bufferline tab + `neo-tree` under `physics/fundamentals/`), and `web/src/main.js` (`:rotation` command).
- [x] **4. Modular Interactive Demos (`web/src/` & `web/styles/lazyvim.css`)**
  - Create `web/src/rotationPort.js` (`const`/`let`, no magic numbers, JSDoc `@param`/`@returns`) mirroring `rbwd::math` rotation & quaternion ops.
  - Create `web/src/demoRotationPerspective.js` (3D Apple vs. Museum Statue perspective demo).
  - Create `web/src/demoRotation2d.js` (Pokémon `[2,2] -> [4,4]` grid + live step table, and Box/Mini-Dino rotation `30°, 45°, 90°, 180°, 225°` + max-spin meteorite easter egg).
  - Create `web/src/demoRotationF117.js` (F-117 Nighthawk airborne over low-poly Nevada desert for both Euler Matrix order-dependence/gimbal lock and Quaternion rotation with live matrix/quaternion readouts).
  - Wire demos in `web/src/fundamentalsDemos.js` and style in `web/styles/lazyvim.css`.
- [x] **5. Quality Gates & Verification**
  - Run `python3 tools/governance/src/rbwd/governance/check_governance.py --root .`, `python3 tools/dev/src/rbwd/dev/check_docs.py --root .`, and `node --check web/src/*.js`.
  - Run `docker compose run --rm dev bazel test //...` and `clang-format --dry-run --Werror`.
  - Sync delta specs to `openspec/specs/` and run `openspec validate --specs`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
