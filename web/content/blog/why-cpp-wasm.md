# blog/why-cpp-wasm.md

*2026-12-21 · Fontão Coelho (⛲🐇)*

This blog buffer is where engineering notes, derivations, and experiments live alongside interactive simulations.

## Why C++20 + WebAssembly + LazyVim?

Writing the physics core in pure C++20 with `constexpr` and zero heap allocation keeps simulation math deterministic and testable natively via Bazel. Compiling to WebAssembly lets anyone explore those exact invariants in their browser without servers or cloud lock-in.

## Coming up next

- Symplectic Velocity Verlet vs RK4 energy conservation in elliptical orbits.
- 3D attitude dynamics with quaternions and `.glb` aircraft, helicopter, and engine models.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
