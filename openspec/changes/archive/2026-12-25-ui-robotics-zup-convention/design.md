# Design: Robotics Z-Up Basis Mapping in Three.js

- The Three.js desert stage remains Y-up (`+Y_three = sky`), while all 3D aircraft demos mount a `roboticsFrame` group rotated into Robotics Z-Up (`X_rob -> +Z_three`, `Y_rob -> +X_three`, `Z_rob -> +Y_three`, $\det = +1$).
- `f117Nighthawk.js` orients the `.obj` mesh (`Nose = -Z_obj`, `Up = +Y_obj`) inside Robotics Z-Up so its nose points along `+X_rob`, left wing along `+Y_rob`, and dorsal surface along `+Z_rob`.
- `composeEulerMatrix(roll, pitch, yaw, order)` maps `Roll -> rotX`, `Pitch -> rotY`, `Yaw -> rotZ`.
