# Tasks

## 1. Standards Config & Doc Checker

- [x] 1.1 Update `openspec/config.yaml` and `.clang-tidy` to enforce `k_camelCase` constants (`ConstantPrefix: k_`, `ConstantCase: camelBack`) and `@param`/`@return` reasoning
- [x] 1.2 Extend `tools/dev/src/rbwd/dev/check_docs.py` and `tools/dev/tests/rbwd/dev/check_docs_test.py` to verify `@param`/`@return` doc comments in `engine/**/*.hpp` and JSDoc + JS hygiene (`no var`) in `web/src/*.js`

## 2. Refactor C++ Engine (`engine/`)

- [x] 2.1 Rename constants to `k_camelCase` (`k_earthMu`, `k_earthRadiusM`, `k_earthMassKg`, `k_gravityConstantG`, `k_speedOfLightMps`, `k_quantumGravityEnabled`), remove magic numbers, and add `@param`/`@return` + physical-principle docblocks in `engine/core/`, `engine/math/`, and `engine/orbital/` (including tests)

## 3. Refactor Web Source (`web/src/`)

- [x] 3.1 Split `web/src/fundamentalsDemos.js` into `canvasHiDpi.js`, `demoMassWeightDensity.js`, and `demoMutualAttraction.js`, extract named constants, and add JSDoc `@param`/`@returns` reasoning across all `web/src/*.js` modules

## 4. Verification

- [x] 4.1 Run `docker compose run --rm dev bazel test //...`, `docker compose run --rm dev tools/dev/src/rbwd/dev/lint.sh`, `python3 tools/governance/src/rbwd/governance/check_governance.py --root .`, `python3 tools/dev/src/rbwd/dev/check_docs.py --root .`, and `for f in web/src/*.js; do node --check "$f"; done`

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
