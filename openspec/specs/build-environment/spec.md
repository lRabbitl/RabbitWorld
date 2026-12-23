# build-environment Specification

## Purpose

Provides a reproducible, multi-architecture (`linux/amd64` and `linux/arm64`) C++20 and Bazel build and unit-test environment for RabbitWorld, along with the initial `engine/core` smoke test skeleton.

## Requirements

### Requirement: Multi-Architecture Containerized Build Environment
The repository SHALL provide a `Dockerfile` (and `.dockerignore`) capable of building a reproducible C++20 and Bazel development image on both `linux/amd64` (`x86_64`) and `linux/arm64` (`aarch64`) hosts.

#### Scenario: Building the container on x86_64 or ARM64
- **WHEN** a developer runs `docker build -t rabbitworld-dev .` on an `x86_64` or `ARM64` host
- **THEN** the image builds without architecture-specific failures and includes a C++20 compiler (`g++` or `clang++`) and `bazel` (via Bazelisk)

### Requirement: Bazel Bzlmod C++20 Workspace
The repository SHALL configure Bazel using Bzlmod (`MODULE.bazel` and `.bazelrc`) with `rules_cc` and `googletest`, enforcing C++20 as the default standard for all C++ compilation targets.

#### Scenario: Enforcing C++20 standard during Bazel build
- **WHEN** Bazel builds any `cc_library` or `cc_test` target in the workspace
- **THEN** `.bazelrc` enforces C++20 (`--cxxopt=-std=c++20`) and resolves dependencies via `MODULE.bazel`

### Requirement: Core Engine Skeleton and Smoke Test
The repository SHALL provide an initial `engine/core` C++20 library and unit test suite that validates basic physical constants (in SI units) and includes a playful placeholder for future Quantum Gravity / String Theory / Theory of Everything unification.

#### Scenario: Running core unit tests inside the container
- **WHEN** a developer runs `bazel test //...` inside the container
- **THEN** all `engine/core` `googletest` targets compile and pass, verifying SI unit constants and the gravity placeholder interface

---
*Copyright (c) 2026 Fontão Coelho (⛲🐇) — MIT*
