#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
# Purpose: Bazel sh_test entrypoint for RabbitWorld documentation checker unit tests.
# Usage: bazel test //tools/dev:check_docs_test
set -euo pipefail

export PYTHONPATH="${PWD}/tools/dev/src${PYTHONPATH:+:${PYTHONPATH}}"
python3 tools/dev/tests/rbwd/dev/check_docs_test.py
