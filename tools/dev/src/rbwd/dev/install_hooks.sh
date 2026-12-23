#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
# Purpose: Install RabbitWorld Git hooks (pre-commit, commit-msg, pre-push) into .git/hooks/.
# Usage: bash tools/dev/install_hooks.sh
set -euo pipefail

ROOT_DIR="$(git rev-parse --show-toplevel)"
HOOKS_DIR="${ROOT_DIR}/.git/hooks"

chmod +x \
    "${ROOT_DIR}/tools/dev/src/rbwd/dev/pre-commit.sh" \
    "${ROOT_DIR}/tools/dev/src/rbwd/dev/commit-msg.sh" \
    "${ROOT_DIR}/tools/dev/src/rbwd/dev/pre-push.sh" \
    "${ROOT_DIR}/tools/dev/src/rbwd/dev/lint.sh"

ln -sf "../../tools/dev/src/rbwd/dev/pre-commit.sh" "${HOOKS_DIR}/pre-commit"
ln -sf "../../tools/dev/src/rbwd/dev/commit-msg.sh" "${HOOKS_DIR}/commit-msg"
ln -sf "../../tools/dev/src/rbwd/dev/pre-push.sh" "${HOOKS_DIR}/pre-push"

echo "Installed Git hooks: pre-commit, commit-msg, pre-push."
