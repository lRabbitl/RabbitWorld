#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
# Purpose: Fast Git pre-commit gate running governance, docs, and clang-format checks.
# Usage: Invoked automatically by Git via .git/hooks/pre-commit
set -euo pipefail

ROOT_DIR="$(git rev-parse --show-toplevel)"
cd "${ROOT_DIR}"

python3 tools/governance/src/rbwd/governance/check_governance.py --root .
python3 tools/dev/src/rbwd/dev/check_docs.py --root .

mapfile -t staged_cpp < <(git diff --cached --name-only --diff-filter=ACMR | grep -E '\.(hpp|inl|cpp|h|c)$' || true)
if [[ ${#staged_cpp[@]} -gt 0 ]]; then
    if command -v clang-format >/dev/null 2>&1; then
        clang-format --dry-run --Werror "${staged_cpp[@]}"
    else
        echo "clang-format not found on host; running inside docker compose dev container..."
        docker compose run --rm dev clang-format --dry-run --Werror "${staged_cpp[@]}"
    fi
fi
