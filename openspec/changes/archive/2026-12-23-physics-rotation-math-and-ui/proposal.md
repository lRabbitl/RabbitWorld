# Proposal: Physics Rotation Math & Fundamentals of Rotation Page

## Why
RabbitWorld currently covers forces, weight, density, and mutual attraction in `physics/fundamentals/gravity-and-forces.md`, but lacks a foundational module explaining **reference frames, 2D/3D translations, Euler rotation matrices, and quaternions**. Adding a rigorous, zero-allocation C++20 rotation library (`rbwd::math::Mat3`, `rbwd::math::Quaternion`, 2D rotation helpers) paired with an interactive LazyVim fundamentals page (`physics/fundamentals/rotation.md`) bridges intuitive everyday examples to 3D aerospace orientation using an F-117 Nighthawk model.

## What Changes
1. **C++20 Zero-Allocation Rotation Core (`engine/math/`):**
   - Add `rbwd::math::Mat3<T>`, 2D rotation helper `rotate2D`, and `rbwd::math::Quaternion<T>` in `engine/math/include/rbwd/math/rotation.hpp` + `rotation.inl` using `std::array`, `std::numbers`, and `<cmath>` (zero heap allocation, `constexpr`-friendly, `k_camelCase` constants, `@param`/`@return` + physical principle docblocks).
   - Add unit & invariant tests in `engine/math/tests/rbwd/math/rotation_test.cpp` (orthogonality $R^T R = I$, $\det(R) = 1$, non-commutativity $R_x R_y \neq R_y R_x$, quaternion unit-norm preservation, gimbal-lock demonstration vs quaternion continuity).
2. **3D Asset Library (`web/assets/models/`):**
   - Create `web/assets/models/` for portfolio 3D assets and place `f117a_nighthawk_1to1.obj` there (with a graceful procedural stealth-jet fallback if the `.obj` asset is missing during tests).
3. **Interactive Fundamentals Page (`web/content/physics/fundamentals/rotation.md` & `web/src/`):**
   - Author the polished `rotation.md` narrative (adapted from the user's draft script below), linked from `web/index.html` and `web/content/pages.json`.
   - Build modular interactive demos behind a clean `RotationPort` boundary (`web/src/rotationPort.js`, `web/src/demoRotationPerspective.js`, `web/src/demoRotation2d.js`, `web/src/demoRotationF117.js`):
     - **Perspective Demo:** rotating object (apple) vs orbiting observer (museum statue).
     - **2D World Mini-Games:** Pokémon-style `[2,2] -> [4,4]` grid translation with live step table, plus 2D Box/Mini-Dino rotation (`30°, 45°, 90°, 180°, 225°`) with the max-spin *"If you use me like this, I prefer to be extinct!"* meteorite easter egg.
     - **3D World F-117 Nighthawk Demos:** F-117 airborne above a procedural low-poly Nevada / Groom Lake desert sky (`flatShading: true`) for both (A) **Euler Angle Matrices** (showing order-dependence $R_y R_x \neq R_x R_y$, live 3×3 matrix, and gimbal lock) and (B) **Quaternions** (free rotation without gimbal lock, live $q = [w, x, y, z]$ and equivalent 3×3 matrix).

## Out of Scope
- Compiling C++ to WebAssembly via Emscripten (`emcc`) in `Dockerfile` (deferred to the follow-up `software-wasm-bridge` change; `RotationPort` mirrors the exact C++20 `rbwd::math` formulas so WASM swap-in is a drop-in replacement).
- Flight dynamics / aerodynamics (`flight/` remains `soon`).

## Third-Party Dependencies & Lock-In
- **None newly added.** Uses C++20 STL (`<array>`, `<cmath>`, `<numbers>`) and `OBJLoader` from the existing `three@0.170.0` (`MIT`) importmap (`three/addons/loaders/OBJLoader.js`). Zero vendor lock-in.

## Narrative Context (Polished Script Reference)
- **1. Perspective & Reference Frames:** Rotating an apple at the supermarket to inspect it (object frame moves) vs. walking around Michelangelo's statue in a museum so security doesn't tackle you (observer frame moves). Nested frames: Sun → Earth (lat/lon/alt) → Airplane → Cabin (`22Z` upgraded to `1A`). Why we need a mathematical framework (linear algebra, trigonometry, imaginary/complex numbers & quaternions) to compute rotations cleanly from a desk.
- **2. The 2D World:**
  - *Translation:* Trainer at `[2, 2]` walking to a shop at `[4, 4]` via discrete step vectors `[1, 0]` (+x right) and `[0, 1]` (+y up) with a live movement table.
  - *Rotation:* Moving and rotating a box / mini-dinosaur around a pivot using a 2×2 rotation matrix (`30°, 45°, 90°, 180°, 225°`), culminating in the max-spin meteorite easter egg.
- **3. The 3D World (F-117 Nighthawk):**
  - *Euler Rotation Matrices:* Composing rotations by **multiplying** matrices in sequence (e.g., `30° pitch` then `40° yaw` vs. `40° yaw` then `30° pitch`) — order matters ($A B \neq B A$) and produces different final matrices.
  - *Quaternions:* The "ultimate boss" — rotating freely without gimbal lock while still converting cleanly to a 3×3 matrix to transform 3D points.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
