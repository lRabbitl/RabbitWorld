# Spec Delta

## ADDED Requirements

### Requirement: Constant Naming, No Magic Numbers, and Parameter/Return Reasoning
All C++20 constants SHALL use `k_camelCase` (`ConstantPrefix: k_`, `ConstantCase: camelBack` in `.clang-tidy`), non-trivial numeric literals SHALL be extracted into named constants, and public functions in `engine/**/*.hpp` and exported functions in `web/src/*.js` SHALL document `@param` (input reasoning), `@return`/`@returns` (output reasoning), and the underlying physical principle where applicable.

#### Scenario: Auditing naming, JS hygiene, and parameter/return documentation
- **WHEN** `clang-tidy` and `tools/dev/src/rbwd/dev/check_docs.py` inspect `engine/` and `web/src/`
- **THEN** constants conform to `k_camelCase`, JS modules avoid `var` and follow modular ES best practices, and public functions document `@param` and `@return`/`@returns` reasoning

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
