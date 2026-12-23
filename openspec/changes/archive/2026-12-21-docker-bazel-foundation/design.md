# Design: Docker + Bazel Multi-Arch Foundation

## Context

RabbitWorld will grow into a modular C++20 physics engine compiled both natively (for fast unit tests and CLI/server runs) and to WebAssembly (for the Neovim-inspired aerospace portfolio). To ensure identical behavior across `x86_64` and `ARM64` workstations, we containerize the toolchain with Docker and standardize builds with Bazel.

## Goals / Non-Goals

**Goals:**
- Single `Dockerfile` supporting `linux/amd64` and `linux/arm64` via `TARGETARCH` / Bazelisk.
- Modern Bazel Bzlmod setup (`MODULE.bazel`, `.bazelrc`, `BUILD.bazel`) with `rules_cc` and `googletest`.
- Clean `engine/core/` directory layout with C++20 enforced globally.
- A minimal `gravity` placeholder header/source & test demonstrating SI units and the Quantum Gravity easter egg.

**Non-Goals:**
- Emscripten / WebAssembly Bazel toolchain (`rules_wasm` / `emsdk`) — deferred to a dedicated WASM change.
- Orbital integrators, 3D math libraries, or aerospace models — deferred to the core physics changes.
- Web frontend / Neovim UI — deferred until the core physics engine is established.

## Decisions

1. **Bazelisk in Docker (`TARGETARCH`)**:
   - Instead of hardcoding an `x86_64` Bazel binary, the `Dockerfile` uses `ARG TARGETARCH` (`amd64` / `arm64`) to install Bazelisk, which automatically downloads the matching Bazel version specified in `.bazelversion`.
   - *Base image:* `ubuntu:24.04` (multi-arch official image with modern `g++` supporting C++20).

2. **Bzlmod (`MODULE.bazel`) over legacy `WORKSPACE`**:
   - Bazel 7/8 defaults to Bzlmod. Using `MODULE.bazel` keeps `rules_cc` and `googletest` declarations concise and future-proof.

3. **Core Engine Layout (`engine/core/`)**:
   - `engine/core/BUILD.bazel`
   - `engine/core/gravity.hpp` / `engine/core/gravity.cpp` (minimal SI constant & placeholder API with a `TODO` easter egg for Quantum Gravity / String Theory / Theory of Everything)
   - `engine/core/gravity_test.cpp` (`googletest` smoke test)

## Risks / Trade-offs

- **First Bazel run inside an ephemeral container** downloads BCR modules and compiles `googletest`, which takes a minute; mounting a Docker volume for `~/.cache/bazel` (or keeping a persistent container) avoids repeated downloads.
- **Cross-arch emulation (`docker buildx` with QEMU)** is slower than native builds, so local testing should run natively on the host's architecture while CI/buildx validates the other.
