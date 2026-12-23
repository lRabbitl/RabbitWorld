# RabbitWorld Agent Guide

This repository uses **OpenSpec** (`openspec/config.yaml`) and strict C++20/governance conventions.

## Key Rules (Tool-Agnostic)

- **Language:** Write all persisted artifacts, specs, code, comments, and docs in English.
- **Licensing & Attribution:** `MIT` (`SPDX-License-Identifier: MIT`), `Copyright (c) 2026 Fontão Coelho (⛲🐇)` at the top of code/build files and bottom of `.md` files. Prefer permissive dependencies and avoid vendor lock-in.
- **C++20 Naming (`rbwd::`):** `PascalCase` types, `camelCase` functions/locals, `m_camelCase` private members, `f_camelCase` parameters, `k_camelCase` constants. Avoid magic numbers and dynamic heap allocation in `engine/`.
- **Documentation & Physical Reasoning:** Every public class/struct/enum/function in `engine/**/*.hpp` requires `///` doc comments explaining `@param` input reasoning, `@return` output reasoning, and the underlying physical principle where applicable. Every `web/src/*.js` module must be modular, avoid `var` and magic numbers, and document exported functions with JSDoc `@param`/`@returns`.
- **Verification:** Run `python3 tools/governance/src/rbwd/governance/check_governance.py --root .`, `python3 tools/dev/src/rbwd/dev/check_docs.py --root .`, and `docker compose run --rm dev bazel test //...` (or `bazel test //...` in the container).

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
