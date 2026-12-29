# Tasks: README Recommended Development Process & IDE-Agnostic Guide

- [x] Document the IDE-agnostic design principle in `README.md`.
- [x] Document first-time setup (`docker compose build dev`, `install_hooks.sh`), C++20/Bazel build & test (`bazel build //...`, `bazel test //...`), quality/doc checks (`lint.sh`, `check_docs.py`, `openspec validate --specs`), and local web preview (`serve_web.sh 8080`).
- [x] Validate OpenSpec (`openspec validate`), run `check_docs.py`, `check_governance.py`, archive the change, commit, push, and open a PR.
