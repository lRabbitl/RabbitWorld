# Delta Spec: dev-env/container-and-hooks

## ADDED Requirements

### Requirement: IDE-Agnostic Recommended Development Guide in README
`README.md` SHALL document the complete recommended development workflow—first-time setup, C++20/Bazel build and test commands, linting/documentation checks, and local web serving (`serve_web.sh`)—and SHALL state explicitly that the repository is intentionally not coupled to any specific IDE.

#### Scenario: Following README to set up, build C++20, and serve the portfolio
- **WHEN** a contributor reads `README.md`
- **THEN** they find copy-pasteable commands for Docker/Bazel setup, C++20 compilation (`bazel build //...` / `bazel test //...`), quality gates (`install_hooks.sh`, `lint.sh`, `check_docs.py`), and local web hosting (`serve_web.sh 8080`), plus a clear note that any editor or terminal may be used
