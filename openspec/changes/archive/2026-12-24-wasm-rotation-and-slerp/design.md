# Design: C++20 WASM Bridge & SLERP vs. Euler Demo

## C++20 `Quaternion::slerp`
- Given unit quaternions `a = f_a.normalized()` and `b = f_b.normalized()`, compute `dot = a.w*b.w + a.x*b.x + a.y*b.y + a.z*b.z`.
- If `dot < 0`, negate `b` and `dot` so SLERP always follows the shortest arc on $S^3$.
- If `dot > 0.9995`, linearly interpolate and normalize to avoid `sin(theta) -> 0` division instability.
- Otherwise compute `theta0 = acos(dot)`, `theta = theta0 * t`, and blend `(sin(theta0 - theta) * a + sin(theta) * b) / sin(theta0)`.

## Standalone WASM ABI (`engine/wasm/src/rotation_wasm.cpp`)
- Exports flat C-ABI functions operating on a small static linear-memory scratch buffer (`double outMat[9]`, `double outQuat[4]`):
  - `rbwd_compose_euler_xyz(rxDeg, ryDeg, rzDeg, outPtr)`
  - `rbwd_compose_euler_zyx(rxDeg, ryDeg, rzDeg, outPtr)`
  - `rbwd_quat_to_mat3(w, x, y, z, outPtr)`
  - `rbwd_quat_slerp(aw, ax, ay, az, bw, bx, by, bz, t, outPtr)`
  - `rbwd_mat3_det(m0..m8)`
- Compiled with `em++ -std=c++20 -O3 -s STANDALONE_WASM=1 --no-entry` to `web/wasm/rbwd_rotation.wasm` (~10–25 KB, zero Emscripten JS glue required, loadable in both browser `WebAssembly.instantiateStreaming` and Node `WebAssembly.instantiate`).

## `rotationPort.js` & `mountF117SlerpDemo`
- `initRotationWasm(f_wasmBytesOrUrl)` loads `web/wasm/rbwd_rotation.wasm` and exposes `isRotationWasmReady()` + `quatSlerp(f_a, f_b, f_t)`.
- `mountF117SlerpDemo` renders two side-by-side F-117A viewports interpolating from Start Attitude `A` to End Attitude `B` (including a gimbal-crossing preset where Euler Lerp wobbles while Quaternion SLERP takes the shortest geodesic).
