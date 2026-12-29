# RabbitWorld

**RabbitWorld** is my open-source portfolio where I build scientific computing in C++ (`rbwd::`) designed to run and be demonstrable directly from a web browser.

- **Live Portfolio:** https://lrabbitl.github.io/RabbitWorld/
- **Architecture & ConOps:** [CONOPS.md](docs/architecture/CONOPS.md) · [SYSTEM_ARCHITECTURE.md](docs/architecture/SYSTEM_ARCHITECTURE.md)

> **IDE-Agnostic by Design:** I intentionally keep RabbitWorld **free from any specific IDE**. There are no `.vscode/`, `.idea/`, or editor-specific config files here. Whether I am in Neovim, a plain terminal, VS Code, or CLion, everything I need to build, test, and serve my code lives reproducibly in [Dockerfile](Dockerfile), [compose.yaml](compose.yaml), and [MODULE.bazel](MODULE.bazel).

---

## My Spec-Driven Workflow (OpenSpec + LLMs)

RabbitWorld is **strictly spec-driven**. Even when I'm not using an LLM, **every single change I make must have an OpenSpec specification** explaining *why* it exists and *what* behavior it guarantees.

LLMs are my go-to engineering partners here, from exploring ideas to drafting specs, writing code, and verifying scenarios, and I actively lean on them across the whole lifecycle.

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

### How I Define a Spec

Every change lives under `openspec/changes/<change-name>/` with four artifacts:

1. **`proposal.md`**: states **Why** I am making the change and **What Changes** at a high level.
2. **`specs/<domain>/spec.md`**: **Delta Specs** using `## ADDED`, `## MODIFIED`, or `## REMOVED Requirements`. Each requirement has at least one `#### Scenario:` block written in `WHEN` / `THEN` form.
3. **`design.md`**: my technical architecture, math/API choices, and trade-offs.
4. **`tasks.md`**: an ordered `- [ ]` checklist that drives implementation and review.

### How I Use OpenSpec (LLM Skills & CLI)

Whether I drive the flow with an AI coding agent or straight from my terminal, the steps are the same:

| Phase | LLM Skill (Slash Command) | OpenSpec CLI Command |
| :--- | :--- | :--- |
| **Explore ideas & trade-offs** | `/openspec-explore` | `openspec list` / `openspec show <spec>` |
| **Create & define a change** | `/openspec-propose` | `openspec new change <name>` |
| **Check & validate specs** | `/openspec-update-change` | `openspec status --change <name>` · `openspec validate <name>` |
| **Implement from spec** | `/openspec-apply-change` | *(I or the LLM work through `tasks.md`)* |
| **Sync & archive when done** | `/openspec-archive-change` | `openspec archive <name> -y` · `openspec validate --specs` |

**How an LLM implements a spec for me:**
1. I run `/openspec-explore` to stress-test my idea before touching any code.
2. I run `/openspec-propose` (or `openspec new change <name>`) to generate `proposal.md`, delta `specs/`, `design.md`, and `tasks.md`.
3. Once `openspec validate <name>` passes, I invoke `/openspec-apply-change` so the LLM reads the spec + `tasks.md`, writes the implementation, and runs all test and lint gates.
4. I finish with `/openspec-archive-change` (or `openspec archive <name> -y`) to merge the deltas into `openspec/specs/` and archive the change.

---

## My Development Setup & Build Process

### 1. First-Time Setup

What I need on a fresh machine: **Git**, **Docker** (`docker compose`), and **Python 3** for local preview and doc checks.

```bash
# Clone my repository
git clone https://github.com/lRabbitl/RabbitWorld.git
cd RabbitWorld

# Build my reproducible C++20 + Bazel dev container
docker compose build dev

# Install my Git quality gates (pre-commit, commit-msg, pre-push)
bash tools/dev/src/rbwd/dev/install_hooks.sh
```

### 2. Building & Testing C++20 (and General Checks)

All my C++20 targets (`engine/`) compile out-of-tree with Bazel (`-std=c++20 -Wall -Wextra -Wpedantic -Werror`):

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

### 3. Serving My Portfolio Locally

`web/` is pure static HTML/CSS/ES-modules (zero bundler overhead) and runs in any browser:

```bash
# Start my local HTTP preview server (default port: 8080)
bash tools/dev/src/rbwd/dev/serve_web.sh 8080
```

Then I open **http://localhost:8080** in my browser (or `http://<host-ip>:8080` from my laptop on the same network). Whenever I merge to `main`, GitHub Pages deploys `web/` live automatically.

## License

Licensed under the **MIT License** ([LICENSE](LICENSE)).  
Third-party dependencies are tracked in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
