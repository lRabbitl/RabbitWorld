# Tasks: C++20 WebAssembly Math Bridge & SLERP vs. Euler Demo

- [x] Add `Quaternion<T>::slerp` to `engine/math` (`rotation.hpp`, `rotation.inl`) and unit tests in `rotation_test.cpp`.
- [x] Add `engine/wasm/src/rotation_wasm.cpp` C-ABI wrapper and `emscripten` + `build_wasm.sh` to compile `web/wasm/rbwd_rotation.wasm`.
- [x] Wire `web/wasm/rbwd_rotation.wasm` into `web/src/physics/rotationPort.js` and add `quatSlerp`.
- [x] Implement `mountF117SlerpDemo` (`{{demo:rotation-f117-slerp}}`) in `f117EulerAndQuat.js`, `fundamentalsRegistry.js`, and `rotations-and-translations.md`.
- [x] Add JS tests for WASM loading and SLERP, run `bazel test //...`, `node --test`, `check_docs.py`, and `openspec validate`, then archive.
