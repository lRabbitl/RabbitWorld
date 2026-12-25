# Proposal: Robotics Z-Up Coordinate Convention & Axis Legend

## Why
Using a Y-up / Z-forward graphics convention while discussing aerospace/robotics rotations (`Roll, Pitch, Yaw`) is counter-intuitive for robotics and engineering readers. Adopting the standard **Robotics Z-Up (ROS REP-103)** right-handed convention (`+X` Forward/Nose, `+Y` Left Wing, `+Z` Up/Sky) unifies the tutorial, 3D demos, and future robotic-arm kinematics.

## What Changes
- Standardize `rotationPort.js`, `f117Nighthawk.js`, `f117EulerAndQuat.js`, and `rotations-and-translations.md` on **Robotics Z-Up**:
  - `+X` (Red): Nose forward — **Roll**
  - `+Y` (Green): Left wing — **Pitch**
  - `+Z` (Blue): Sky up — **Yaw**
- Display a color-coded axis legend directly in the 3D rotation demos.
- Update the worked numerical examples in `rotations-and-translations.md` and Demo B's default `Pitch = 30°, Yaw = 40°` quaternion to match Robotics Z-Up.
