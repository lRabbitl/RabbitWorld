# Delta Spec: ui/lazyvim-portfolio

## ADDED Requirements

### Requirement: C++20 WebAssembly Math Bridge for Rotation Demos
`web/src/physics/rotationPort.js` SHALL load `web/wasm/rbwd_rotation.wasm` compiled from `engine/math` (`rbwd::math`) and delegate rotation matrix, quaternion, and SLERP computations to the compiled C++20 WASM exports once instantiated.

#### Scenario: Executing rotation math via compiled C++20 WASM
- **WHEN** `initRotationWasm()` completes in the browser or Node test suite
- **THEN** `isRotationWasmReady()` returns `true` and rotation/SLERP calls execute against `web/wasm/rbwd_rotation.wasm`

### Requirement: Side-by-Side Euler Lerp vs. Quaternion SLERP F-117A Demo
`web/content/physics/fundamentals/rotations-and-translations.md` SHALL provide `{{demo:rotation-f117-slerp}}` (`mountF117SlerpDemo`) comparing linear Euler angle interpolation against shortest-path Quaternion SLERP across two side-by-side F-117A Nighthawk viewports with a `t ∈ [0, 1]` scrubber, Play/Pause, and Reset.

#### Scenario: Comparing Euler Lerp wobble against smooth Quaternion SLERP
- **WHEN** a user scrubs `t` from `0` to `1` or clicks **Play** in `{{demo:rotation-f117-slerp}}`
- **THEN** the Euler viewport interpolates Roll/Pitch/Yaw linearly while the Quaternion viewport follows the shortest $S^3$ geodesic via `quatSlerp`
