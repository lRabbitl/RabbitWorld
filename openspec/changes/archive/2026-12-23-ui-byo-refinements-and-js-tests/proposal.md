# Proposal: BYO Rotation Refinements & JavaScript Test Suite

## Context
Following the initial `ui-byo-rotation-sandbox` change, several usability and correctness refinements were implemented for `rotations-and-translations.md`, along with a need to formalize JavaScript module structure and unit test coverage before introducing Part 4 (Robotic Arms / Forward Kinematics) in a separate OpenSpec change.

## Scope
1. **BYO Sandbox Refinements (`mountF117ByoDemo` & `codeSnippet.js`)**:
   - Persist active rotation state across mode switches (`3x3 Matrix`, `Quaternion`, `Euler Angles`).
   - Replace preset buttons with a single `Reset` button matching default `0°` Euler inputs and Identity matrix/quaternion.
   - Remove redundant `#byo-equiv` matrix readout.
   - Generate mode-specific (`mat`, `quat`, `euler`) documented `C++20`, `Python`, and `JavaScript` snippets with `main()` and `⛲🐇` header.
2. **Perspective Demo Refinement (`perspective3d.js`)**:
   - Restrict the 3D Apple drag interaction to horizontal Y-axis spinning.
3. **JavaScript Test Suite (`web/tests/`)**:
   - Add zero-dependency Node (`node --test`) unit tests covering `rotationPort.js`, `codeSnippet.js`, `units.js`, `markdown.js`, `console2000.js`, and `constants.js`.
