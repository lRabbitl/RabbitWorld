# Delta Spec: ui/lazyvim-portfolio

## ADDED Requirements

### Requirement: Bring Your Own 3x3 Matrix or Quaternion F-117A Sandbox
`web/content/physics/fundamentals/rotations-and-translations.md` SHALL provide an interactive `{{demo:rotation-f117-byo}}` sandbox (`mountF117ByoDemo`) allowing users to enter custom 3x3 rotation matrices or 4-component quaternions `[w, x, y, z]`, inspect live mathematical validity ($\det(R)$, orthogonality error $\max |R^T R - I|$, quaternion norm $|q|$), and apply the resulting rotation to the 3D F-117A Nighthawk.

#### Scenario: Applying custom 3x3 matrix and quaternion inputs to the F-117A Nighthawk
- **WHEN** a user enters a valid or non-orthogonal 3x3 matrix or a custom quaternion `[w, x, y, z]` and clicks **Apply to F-117A**
- **THEN** the demo displays live $\det(R)$, orthogonality error, or normalized quaternion $|q|$ diagnostics and updates the 3D F-117A Nighthawk orientation immediately

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
