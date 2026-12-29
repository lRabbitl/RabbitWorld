# RabbitWorld

**RabbitWorld** is an open-source portfolio where I develop scientific computing in C++ (`rbwd::`) designed to be demonstrable directly from a web browser.

- **Live Portfolio:** https://lrabbitl.github.io/RabbitWorld/
- **Architecture & ConOps:** [CONOPS.md](docs/architecture/CONOPS.md) · [SYSTEM_ARCHITECTURE.md](docs/architecture/SYSTEM_ARCHITECTURE.md)

> **IDE-Agnostic by Design:** RabbitWorld is intentionally **not coupled to any specific IDE** or editor. There are no required `.vscode/`, `.idea/`, or editor-specific project files—you can use Neovim, VS Code, CLion, Zed, Emacs, or a plain terminal. Everything needed to build, test, and serve the project lives reproducibly in [Dockerfile](Dockerfile), [compose.yaml](compose.yaml), and [MODULE.bazel](MODULE.bazel).

## Recommended Development Process

### 1. First-Time Setup

Prerequisites: **Git** and **Docker** (`docker compose`), plus **Python 3** if you run local preview/doc scripts directly on the host.

```bash
# Clone the repository
git clone https://github.com/lRabbitl/RabbitWorld.git
cd RabbitWorld

# Build the reproducible C++20 + Bazel dev container
docker compose build dev

# Install Git quality gates (pre-commit, commit-msg, pre-push)
bash tools/dev/src/rbwd/dev/install_hooks.sh
```

### 2. Building & Testing C++20 (and General Checks)

All C++20 targets (`engine/`) are built out-of-tree with Bazel (`-std=c++20 -Wall -Wextra -Wpedantic -Werror`):

```bash
# Build all C++20 libraries and targets inside the container
docker compose run --rm dev bazel build //...

# Run the full C++20 GoogleTest, docs, and governance test suite
docker compose run --rm dev bazel test //...

# Run clang-tidy static analysis (auto-falls back to Docker if absent on host)
bash tools/dev/src/rbwd/dev/lint.sh

# Run documentation & OpenSpec checks directly
python3 tools/dev/src/rbwd/dev/check_docs.py --root .
openspec validate --specs
```

*(If you have `bazel`, `clang-format`, and `clang-tidy` installed natively on your host, you can run `bazel test //...` directly without `docker compose`.)*

### 3. Serving the Web Portfolio Locally

`web/` is pure static HTML/CSS/ES-modules (no bundler required) and runs in any browser:

```bash
# Start the local HTTP preview server (default port: 8080)
bash tools/dev/src/rbwd/dev/serve_web.sh 8080
```

Then open **http://localhost:8080** in your browser (or `http://<your-host-ip>:8080` from another device on the same LAN). Pushing merged changes to `main` automatically deploys `web/` to **GitHub Pages**.

## License

Licensed under the **MIT License** ([LICENSE](LICENSE)).  
Third-party dependencies are tracked in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
