# Design: Physics Rotation Math & Fundamentals of Rotation

## Architecture & Traceability Mapping

| Spec | Target Files | Bazel / Verification Targets |
| :--- | :--- | :--- |
| `physics/si-units-and-math` | `engine/math/include/rbwd/math/rotation.hpp`, `engine/math/include/rbwd/math/rotation.inl`, `engine/math/tests/rbwd/math/rotation_test.cpp`, `engine/math/BUILD.bazel` | `//engine/math:rotation_test`, `clang-format`, `clang-tidy` |
| `ui/lazyvim-portfolio` | `web/assets/models/f117a_nighthawk_1to1.obj`, `web/content/physics/fundamentals/rotation.md`, `web/content/pages.json`, `web/index.html`, `web/src/rotationPort.js`, `web/src/demoRotationPerspective.js`, `web/src/demoRotation2d.js`, `web/src/demoRotationF117.js`, `web/src/fundamentalsDemos.js`, `web/styles/lazyvim.css` | `node --check`, `check_docs.py`, `check_governance.py`, live browser preview |

## Technical Decisions
1. **Zero-Allocation C++20 (`std::array`):** `Mat3<T>` uses `std::array<std::array<T, 3>, 3>` and `Quaternion<T>` stores four `T` scalars (`w, x, y, z`), avoiding `std::vector` or heap allocations. All core operations are `constexpr` / `noexcept` where `<cmath>` allows.
2. **`RotationPort` Boundary (`web/src/rotationPort.js`):** Frontend demos call `RotationPort` (`composeEulerMatrix`, `eulerToQuaternion`, `quaternionToMat3`, `rotate2dPoint`) which mirrors the exact C++ `rbwd::math` formulas so the upcoming Emscripten WASM bridge can swap in compiled C++ calls without rewriting any UI code.
3. **3D F-117 Asset & Low-Poly Nevada Desert Scene:**
   - Loads `assets/models/f117a_nighthawk_1to1.obj` via Three.js `OBJLoader` (`three/addons/loaders/OBJLoader.js`), normalized/centered to unit scale, with a procedural low-poly stealth-jet fallback if the `.obj` cannot be fetched.
   - Airborne over a procedural low-poly Groom Lake / Nevada desert terrain (`PlaneGeometry` with deterministic height perturbation + `flatShading: true`, distant low-poly mesas, dry lakebed strip, and desert dusk sky/fog).

## Algorithmic Complexity & Risks
- **Complexity:** All 2D/3D matrix and quaternion operations are $O(1)$ fixed-size (`3x3` / `4`-component). Procedural low-poly desert mesh generation runs once at mount in $O(N)$ vertices (~1,200 triangles).
- **Risks & Mitigations:**
  - *Large `.obj` load time or orientation offset:* Normalize bounding box center/scale on load and apply a clean `MeshStandardMaterial` with `flatShading` so faceted stealth geometry reads crisply regardless of `.mtl` presence.
  - *No new third-party lock-in:* Uses only `three@0.170.0` (`MIT`) already present in `web/index.html`.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
