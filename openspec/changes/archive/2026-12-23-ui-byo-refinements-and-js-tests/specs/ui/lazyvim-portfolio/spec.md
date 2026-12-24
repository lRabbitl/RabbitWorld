# Delta Spec: ui/lazyvim-portfolio

## MODIFIED Requirements

### Requirement: Bring Your Own 3x3 Matrix, Quaternion, or Permutable Euler F-117A Sandbox
`web/content/physics/fundamentals/rotations-and-translations.md` SHALL provide `{{demo:rotation-f117-byo}}` (`mountF117ByoDemo`) supporting `3x3 Matrix`, `Quaternion [w, x, y, z]`, and `Euler Angles (X, Y, Z)` with Up/Down axis-order buttons, cross-mode state persistence, a single `Reset` button matching default `0°` Euler values, live validity diagnostics, and a centered 3D F-117A Nighthawk with graduated axes.

#### Scenario: Applying custom 3x3 matrix, quaternion, or Euler permutation and exporting code
- **WHEN** a user enters a 3x3 matrix, quaternion `[w, x, y, z]`, or reordered `X, Y, Z` Euler angles and clicks **Apply to F-117A** or selects a snippet language
- **THEN** the demo displays live diagnostics, updates the centered F-117A Nighthawk against graduated 3D axes, and generates a copyable `C++20`, `Python`, or `JavaScript` rotation snippet for a 3D box of points

#### Scenario: Switching modes and resetting BYO state
- **WHEN** a user switches between `3x3 Matrix`, `Quaternion`, and `Euler Angles` or clicks **Reset**
- **THEN** the demo persists the active orientation into the newly selected mode's inputs and **Reset** restores `0°` Euler angles and Identity orientation

## ADDED Requirements

### Requirement: Mode-Specific Rotation Code Snippet Export
`web/src/demos/rotation/codeSnippet.js` SHALL generate a copyable, documented `C++20`, `Python`, or `JavaScript` snippet with a `main()` caller whose `rotatePoints`/`rotate_points` signature and implementation match the active BYO representation (`3x3 Matrix`, `Quaternion`, or `Euler Angles` + axis order).

#### Scenario: Exporting C++20, Python, or JavaScript snippets per rotation mode
- **WHEN** a user selects `C++20`, `Python`, or `JavaScript` while in `3x3 Matrix`, `Quaternion`, or `Euler Angles` mode
- **THEN** the snippet defines the corresponding matrix, quaternion, or Euler angles/order in `main()` and passes it to a documented `rotatePoints`/`rotate_points` function

### Requirement: Pure-Logic JavaScript Unit Test Suite
`web/tests/` SHALL provide automated `node --test` unit tests covering `rotationPort.js`, `codeSnippet.js`, `units.js`, `markdown.js`, `console2000.js`, and `constants.js` without external npm dependencies.

#### Scenario: Running the JavaScript unit test suite
- **WHEN** a developer runs `node --test web/tests/*.test.mjs`
- **THEN** all mathematical, formatting, markdown, and snippet-generation assertions pass cleanly
