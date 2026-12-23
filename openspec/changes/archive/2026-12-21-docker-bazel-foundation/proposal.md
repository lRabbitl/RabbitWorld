# Proposal

## Why

RabbitWorld aims to deliver an aerospace and computation physics engine compiled to WebAssembly for a Neovim-inspired interactive portfolio. Before implementing orbital mechanics, aerodynamics, or WASM bindings, we need a reproducible, multi-architecture (`x86_64` and `ARM64`) C++20 build and test foundation so development and CI behave identically across any host machine.

## What Changes

- Add a multi-architecture `Dockerfile` (supporting `linux/amd64` and `linux/arm64`) preconfigured with a C++20 toolchain and Bazel.
- Initialize the Bazel workspace (`MODULE.bazel`, `.bazelrc`, root `BUILD.bazel`) using Bzlmod with `rules_cc` and `googletest`.
- Create the initial `engine/core` C++20 library skeleton and a smoke unit test (`bazel test //...`), including a foundational placeholder for the future gravity module (with a playful TODO to integrate Quantum Gravity / String Theory once humanity figures it out).

**Out of Scope:**
- Orbital/aerospace physics equations, numerical integrators, and SI simulation state.
- WebAssembly (Emscripten) compilation targets and JS/TS bindings.
- The Neovim-style web portfolio frontend and interactive visualizations.

## Capabilities

### New Capabilities
- `build-environment`: Reproducible containerized C++20 Bazel build and unit-test execution across `x86_64` and `ARM64` architectures.

### Modified Capabilities

## Impact

- Root build & container files: `Dockerfile`, `.dockerignore`, `MODULE.bazel`, `.bazelrc`, `BUILD.bazel`.
- Core engine skeleton: `engine/core/` (`BUILD.bazel`, minimal header/source, and `googletest` smoke test).
