#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
# Purpose: Git pre-push gate running full Bazel test suite and clang-tidy analysis.
# Usage: Invoked automatically by Git via .git/hooks/pre-push
set -euo pipefail

ROOT_DIR="$(git rev-parse --show-toplevel)"
cd "${ROOT_DIR}"

if command -v bazel >/dev/null 2>&1; then
    bazel test //...
else
    echo "bazel not found on host; running tests inside docker compose dev container..."
    docker compose run --rm dev bazel test //...
fi

tools/dev/src/rbwd/dev/lint.sh
