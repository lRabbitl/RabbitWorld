# Tasks: BYO Rotation Refinements & JS Test Suite

- [x] Persist active orientation across `3x3 Matrix`, `Quaternion`, and `Euler Angles` mode switches in `f117EulerAndQuat.js`.
- [x] Align default Euler input values (`0, 0, 0`) with `Reset` and remove redundant `#byo-equiv` matrix readout.
- [x] Generate mode-specific (`mat`, `quat`, `euler`) documented `C++20`, `Python`, and `JavaScript` snippets with `main()` in `codeSnippet.js`.
- [x] Restrict 3D Apple drag rotation to horizontal Y-axis spinning in `perspective3d.js`.
- [x] Add `node --test` unit tests under `web/tests/` for all pure-logic JS modules (`rotationPort.js`, `codeSnippet.js`, `units.js`, `markdown.js`, `console2000.js`, `constants.js`).
- [x] Validate OpenSpec (`openspec validate`), `check_docs.py`, `node --test web/tests/*.test.mjs`, and archive the change.
