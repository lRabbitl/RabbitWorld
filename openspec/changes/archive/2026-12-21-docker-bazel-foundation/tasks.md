# Tasks

## 1. Containerization (Multi-Arch Docker)

- [x] 1.1 Create `.dockerignore` excluding `.git`, `bazel-*`, and temporary editor files
- [x] 1.2 Create `Dockerfile` based on `ubuntu:24.04` with `build-essential`, `git`, `curl`, `python3`, and Bazelisk (`amd64`/`arm64` via `TARGETARCH`)
- [x] 1.3 Add `.bazelversion` pinning a Bazel 8.x LTS release

## 2. Bazel Workspace Configuration

- [x] 2.1 Create `MODULE.bazel` declaring `rabbitworld`, `rules_cc`, and `googletest`
- [x] 2.2 Create `.bazelrc` enforcing `--cxxopt=-std=c++20`, `--host_cxxopt=-std=c++20`, and `--test_output=errors`
- [x] 2.3 Create root `BUILD.bazel`

## 3. Core Engine Skeleton & Smoke Test

- [x] 3.1 Create `engine/core/gravity.hpp` and `engine/core/gravity.cpp` with SI standard Earth gravitational parameter ($\mu_\oplus = 3.986004418 \times 10^{14}\ \text{m}^3/\text{s}^2$) and the Quantum Gravity / String Theory unification easter-egg `TODO`
- [x] 3.2 Create `engine/core/gravity_test.cpp` using `googletest` to verify SI constants and placeholder behavior
- [x] 3.3 Create `engine/core/BUILD.bazel` defining `cc_library` (`gravity`) and `cc_test` (`gravity_test`)

## 4. Verification

- [x] 4.1 Build the Docker image locally (`docker build -t rabbitworld-dev .`)
- [x] 4.2 Run `docker run --rm rabbitworld-dev bazel test //...` and confirm all tests pass
- [x] 4.3 Verify multi-arch build readiness (`docker buildx build --platform linux/amd64,linux/arm64 .` if buildx/QEMU is available, or verify `TARGETARCH` logic)
