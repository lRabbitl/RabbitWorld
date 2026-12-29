# Proposal: README Recommended Development Process & IDE-Agnostic Guide

## Why
New contributors or visitors cloning RabbitWorld currently only see a minimal two-command snippet in `README.md`. They need a complete, accessible, end-to-end guide covering first-time setup, C++20/Bazel compilation and testing, linting/documentation checks, local web preview serving, and the repository's intentional **IDE-agnostic** design (no coupling to any specific editor or IDE).

## What Changes
- Expand `README.md` with:
  1. **IDE-Agnostic Philosophy**: explicit note that RabbitWorld is not tied to any specific IDE and relies solely on reproducible container/CLI tooling (`Docker`, `Bazel`, `Git` hooks).
  2. **First-Time Setup**: cloning, building the `dev` container (`docker compose build dev`), and installing Git quality hooks (`tools/dev/src/rbwd/dev/install_hooks.sh`).
  3. **Building & Testing C++20 (and General Checks)**: `bazel build //...`, `bazel test //...`, `tools/dev/src/rbwd/dev/lint.sh`, `check_docs.py`, and `openspec validate --specs`.
  4. **Running the Web Portfolio Locally**: `bash tools/dev/src/rbwd/dev/serve_web.sh 8080` and GitHub Pages deployment overview.
