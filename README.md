# RabbitWorld

**RabbitWorld** is an open-source portfolio where I develop scientific computing in C++ (`rbwd::`) designed to be demonstrable directly from a web browser.

- **Live Portfolio:** https://lrabbitl.github.io/RabbitWorld/
- **Architecture & ConOps:** [CONOPS.md](docs/architecture/CONOPS.md) · [SYSTEM_ARCHITECTURE.md](docs/architecture/SYSTEM_ARCHITECTURE.md)

> **IDE-Agnostic by Design:** RabbitWorld is intentionally **not coupled to any specific IDE** or editor. There are no required `.vscode/`, `.idea/`, or editor-specific project files—you can use Neovim, VS Code, CLion, Zed, Emacs, or a plain terminal. Everything needed to build, test, and serve the project lives reproducibly in [Dockerfile](Dockerfile), [compose.yaml](compose.yaml), and [MODULE.bazel](MODULE.bazel).

---

## Spec-Driven Development (OpenSpec + LLMs)

RabbitWorld is a **strictly spec-driven repository**. Even when you are not using an LLM, **every change—without exception—must have an OpenSpec specification** explaining *why* the change exists and *what* behavior it guarantees.

LLMs play a central role here as engineering partners—from exploring ideas to writing specs, implementing code, and verifying against acceptance scenarios—and their use is **actively encouraged**.

### OpenSpec Lifecycle

```mermaid
flowchart LR
    A["1. Explore Idea<br/>(/openspec-explore)"] --> B["2. Define Change<br/>(/openspec-propose<br/>or openspec new change)"]
    B --> C["3. Validate Deltas<br/>(openspec validate)"]
    C --> D["4. Implement Tasks<br/>(/openspec-apply-change)"]
    D --> E["5. Verify Gates<br/>(bazel test, check_docs)"]
    E --> F["6. Sync & Archive<br/>(/openspec-archive-change)"]
    F --> G["Main Specs Updated<br/>(openspec/specs/)"]
```

### How a Spec Is Defined

Each change lives under `openspec/changes/<change-name>/` and contains four artifacts:

1. **`proposal.md`** — States **Why** the change is needed and **What Changes** at a high level.
2. **`specs/<domain>/spec.md`** — **Delta Specs** using `## ADDED`, `## MODIFIED`, or `## REMOVED Requirements`. Every requirement must have at least one `#### Scenario:` block written in `WHEN` / `THEN` form.
3. **`design.md`** — Technical architecture, math/API choices, and trade-offs.
4. **`tasks.md`** — Ordered `- [ ]` implementation checklist that guides execution and review.

### Using OpenSpec: LLM Skills & CLI Commands

Whether you drive the workflow through an AI coding assistant or directly from the terminal, the steps are identical:

| Phase | LLM Skill (Slash Command) | OpenSpec CLI Command |
| :--- | :--- | :--- |
| **Explore ideas & trade-offs** | `/openspec-explore` | `openspec list` / `openspec show <spec>` |
| **Create & define a change** | `/openspec-propose` | `openspec new change <name>` |
| **Check & validate specs** | `/openspec-update-change` | `openspec status --change <name>` · `openspec validate <name>` |
| **Implement from spec** | `/openspec-apply-change` | *(LLM or human works through `tasks.md`)* |
| **Sync & archive when done** | `/openspec-archive-change` | `openspec archive <name> -y` · `openspec validate --specs` |

**How an LLM implements a spec here:**
1. Invoke `/openspec-explore` to align on requirements before touching code.
2. Invoke `/openspec-propose` (or `openspec new change <name>`) to generate `proposal.md`, delta `specs/`, `design.md`, and `tasks.md`.
3. Once the spec passes `openspec validate <name>`, invoke `/openspec-apply-change` so the LLM reads the spec + `tasks.md`, implements each task, and runs the test/lint gates.
4. Finish with `/openspec-archive-change` (or `openspec archive <name> -y`) to merge the delta specs into `openspec/specs/` and archive the change history.

---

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
