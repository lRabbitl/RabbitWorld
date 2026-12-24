#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
# Purpose: Run clang-tidy static analysis and rbwd naming checks on engine/ sources.
# Usage: tools/dev/lint.sh (auto-falls back to docker compose if clang-tidy is absent)
set -euo pipefail

ROOT_DIR="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "${ROOT_DIR}"

run_clang_tidy() {
    mapfile -t cpp_files < <(find engine -type f -name '*.cpp' ! -name '*_test.cpp' | sort)
    if [[ ${#cpp_files[@]} -eq 0 ]]; then
        echo "No non-test C++ source files found under engine/."
        return 0
    fi
    clang-tidy "${cpp_files[@]}" -- -std=c++20 -I. -Iengine/core/include -Iengine/math/include -Iengine/orbital/include
}

if command -v clang-tidy >/dev/null 2>&1; then
    run_clang_tidy
else
    echo "clang-tidy not found on host; running inside docker compose dev container..."
    docker compose run --rm dev bash -lc 'tools/dev/src/rbwd/dev/lint.sh'
fi
