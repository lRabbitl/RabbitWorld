# Tasks

## 1. Register `mp-units` Dependency

- [x] 1.1 Add `bazel_dep(name = "mp-units", version = "2.5.0.bcr.0")` to `MODULE.bazel` and document it in `THIRD_PARTY_NOTICES.md`
- [x] 1.2 Run `python3 tools/governance/check_governance.py --root .` and verify `mp-units` is recognized with its governance alert

## 2. 3D Vector Math (`engine/math`)

- [x] 2.1 Implement `engine/math/vec3.hpp` (`rbwd::math::Vec3<T>`, `dot`, `cross`, `normSquared`, `norm`, `normalized`) with `SPDX` header, `///` docs, and `rbwd` naming conventions
- [x] 2.2 Create `engine/math/BUILD.bazel` (`cc_library` `vec3` + `cc_test` `vec3_test`) and `engine/math/vec3_test.cpp` (referencing `// Spec: openspec/specs/physics/si-units-and-math/spec.md`) verifying vector algebra invariants and `mp-units` integration

## 3. 3D ECI Gravity Vector (`engine/core`)

- [x] 3.1 Update `engine/core/gravity.hpp`, `engine/core/gravity.cpp`, and `engine/core/BUILD.bazel` to add SI-typed `earthGravityAcceleration` in the ECI frame using `mp-units` and `Vec3`
- [x] 3.2 Update `engine/core/gravity_test.cpp` to verify radial direction, inverse-square scaling, and zero-vector edge cases

## 4. Full Verification

- [x] 4.1 Run `docker run --rm rabbitworld-dev bazel test //...` (or rebuild image if `MODULE.bazel` changed), `python3 tools/governance/check_governance.py --root .`, `python3 tools/dev/check_docs.py --root .`, and `tools/dev/lint.sh` and confirm all checks pass

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
