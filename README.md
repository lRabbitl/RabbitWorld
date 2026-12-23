# RabbitWorld

**RabbitWorld** is an open-source portfolio where I develop scientific computing in C++ (`rbwd::`) designed to be demonstrable directly from a web browser.

- **Live Portfolio:** https://lrabbitl.github.io/RabbitWorld/
- **Architecture & ConOps:** [CONOPS.md](docs/architecture/CONOPS.md) · [SYSTEM_ARCHITECTURE.md](docs/architecture/SYSTEM_ARCHITECTURE.md)

## Quick Start (Docker + Bazel)

```bash
# Build and run all unit & governance tests inside the container
docker compose run --rm dev bazel test //...

# Install Git quality gates (pre-commit, commit-msg, pre-push)
bash tools/dev/src/rbwd/dev/install_hooks.sh
```

## License

Licensed under the **MIT License** ([LICENSE](LICENSE)).  
Third-party dependencies are tracked in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
