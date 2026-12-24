#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
# Purpose: Compile rbwd::math C++20 rotation wrapper into standalone WebAssembly.
# Usage: tools/dev/src/rbwd/dev/build_wasm.sh
set -euo pipefail

ROOT_DIR="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "${ROOT_DIR}"

mkdir -p web/wasm

compile_wasm() {
    em++ -std=c++20 -O3 -fno-exceptions -fno-rtti \
        -Iengine/math/include \
        -s STANDALONE_WASM=1 \
        -s EXPORTED_FUNCTIONS='["_rbwd_compose_euler_xyz","_rbwd_compose_euler_zyx","_rbwd_quat_to_mat3","_rbwd_quat_slerp","_rbwd_mat3_det"]' \
        --no-entry \
        engine/wasm/src/rotation_wasm.cpp \
        -o web/wasm/rbwd_rotation.wasm
    ls -lh web/wasm/rbwd_rotation.wasm
}

if command -v em++ >/dev/null 2>&1; then
    compile_wasm
else
    echo "em++ not found on host; running inside docker compose dev container..."
    docker compose run --rm dev bash -lc 'tools/dev/src/rbwd/dev/build_wasm.sh'
fi
