#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
# Purpose: Git commit-msg hook enforcing Conventional Commits formatting.
# Usage: tools/dev/commit-msg.sh <commit-msg-file>
set -euo pipefail

MSG_FILE="${1:?Missing commit message file path}"
FIRST_LINE="$(head -n 1 "${MSG_FILE}")"

PATTERN='^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|spec|revert)(\([a-z0-9._-]+\))?!?: .+'
if ! [[ "${FIRST_LINE}" =~ ${PATTERN} ]]; then
    echo "[COMMIT-MSG ERROR] Commit message must follow Conventional Commits (e.g. 'feat(orbital): add two-body propagator')." >&2
    echo "Got: '${FIRST_LINE}'" >&2
    exit 1
fi
