# RabbitWorld

**RabbitWorld** is an open-source C++20 engineering and physics exploration lab (`rbwd::`) built with Bazel, strict SI units (`mp-units`), conserved physical invariants, and zero vendor lock-in — paired with a LazyVim-inspired interactive web portfolio.

## What's Inside

- **`engine/`** — Pure C++20, zero-heap-allocation physics & math core (`rbwd::math`, `rbwd::core`, `rbwd::orbital`) with header/inline separation (`.hpp` + `.inl`), `k_camelCase` constants, and GoogleTest unit/invariant suites.
- **`web/`** — LazyVim-inspired portfolio UI (`hello-world.md`, `blog/`, `physics/`) featuring KaTeX equations, HiDPI interactive gravity/attraction demos with pan/zoom and live telemetry tables, and a Three.js 3D orbital viewport.
- **`openspec/`** — Spec-driven design artifacts (`openspec/specs/`) capturing architecture, physics invariants, UI behavior, and code standards.
- **`tools/`** — Automated governance (`check_governance.py`), documentation/JSDoc verification (`check_docs.py`), `clang-tidy` linting, and Git hooks.

## License & Attribution (`⛲🐇`)

This project is licensed under the **MIT License** ([LICENSE](LICENSE)).

- **Copyright:** `Copyright (c) 2026 Fontão Coelho (⛲🐇)`
- **Why `⛲🐇`?** *Fontão* (fountain ⛲) + *Coelho* (rabbit 🐇) is the author's personal mark. No formal citation is needed — leaving a `⛲🐇` or mentioning **Fontão Coelho** is always appreciated (see [NOTICE](NOTICE)).
- **Third-Party Dependencies:** All external dependencies and permissive-first rules are tracked in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Quick Start (Non-Root Docker + Bazel)

```bash
# Build and run all unit & governance tests inside the non-root container
docker compose run --rm dev bazel test //...

# Install Git quality gates (pre-commit, commit-msg, pre-push)
bash tools/dev/src/rbwd/dev/install_hooks.sh
```

See [docs/architecture/CONOPS.md](docs/architecture/CONOPS.md) and [docs/architecture/SYSTEM_ARCHITECTURE.md](docs/architecture/SYSTEM_ARCHITECTURE.md) for the Concept of Operations and system boundaries.

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
