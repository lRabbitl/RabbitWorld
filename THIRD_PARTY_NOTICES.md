# Third-Party Notices

RabbitWorld prefers permissive open-source dependencies in strict preference order:
`CC0-1.0` / `Unlicense` > `MIT` > `BSD-2-Clause` / `BSD-3-Clause` > `ISC` > `Zlib` > `BSL-1.0` > `Apache-2.0`.

Every external dependency declared in `MODULE.bazel` must be documented below. Any dependency requiring notice or introducing vendor lock-in triggers a governance alert.

| Dependency | Version | License | Permissive Rank | Vendor Lock-in Risk | Notice Requirement |
|---|---|---|---|---|---|
| `rules_cc` | `0.0.17` | `Apache-2.0` | 7 (`Apache-2.0`) | None (Bazel build rules) | Preserve Apache-2.0 attribution |
| `googletest` | `1.15.2` | `BSD-3-Clause` | 3 (`BSD-3-Clause`) | None (test-only framework) | Preserve BSD-3-Clause copyright notice |
| `mp-units` | `2.5.0.bcr.0` | `MIT` | 2 (`MIT`) | None (open-source C++20 units library) | Preserve MIT copyright notice |
| `three` | `0.170.0` | `MIT` | 2 (`MIT`) | None (client-side 3D WebGL library) | Preserve MIT copyright notice |
| `katex` | `0.16.11` | `MIT` | 2 (`MIT`) | None (client-side LaTeX math renderer) | Preserve MIT copyright notice |

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — [MIT](LICENSE)*
