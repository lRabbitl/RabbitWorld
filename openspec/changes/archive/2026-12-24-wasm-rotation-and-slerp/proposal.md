# Proposal: C++20 WebAssembly Math Bridge & SLERP vs. Euler Demo

## Why
1. RabbitWorld's core promise is scientific C++20 (`rbwd::math`) running directly in the browser via WebAssembly. Currently `web/src/physics/rotationPort.js` mirrors C++ math in pure JavaScript without executing the compiled `rbwd::math` WASM binary.
2. Learners comparing Euler angles vs. Quaternions need to see **SLERP** (Spherical Linear Interpolation on $S^3$) side-by-side with Euler linear interpolation (`lerp`) on the F-117A Nighthawk to appreciate smooth shortest-path orientation interpolation.

## What Changes
1. Add `Quaternion<T>::slerp(f_a, f_b, f_t)` (shortest-path spherical linear interpolation with antipodal dot-product flip and linear fallback for near-identical quaternions) to `engine/math` with GoogleTest coverage.
2. Add a freestanding C-ABI WASM module `engine/wasm/src/rotation_wasm.cpp` compiled via Emscripten (`STANDALONE_WASM=1`) inside the `dev` container (`docker/apt-packages.txt` + `tools/dev/src/rbwd/dev/build_wasm.sh`) to `web/wasm/rbwd_rotation.wasm`.
3. Update `web/src/physics/rotationPort.js` to load `web/wasm/rbwd_rotation.wasm` and delegate rotation/SLERP math to the compiled C++20 WASM exports (with synchronous fallback prior to async instantiation).
4. Add `{{demo:rotation-f117-slerp}}` (`mountF117SlerpDemo`) to `rotations-and-translations.md` comparing **Euler Lerp** vs. **Quaternion SLERP** side-by-side on two F-117A Nighthawk viewports with a live `t ∈ [0, 1]` slider, Play/Pause/Reset, and a WASM engine status indicator.
