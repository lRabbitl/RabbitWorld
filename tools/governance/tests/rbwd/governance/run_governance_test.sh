#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
# Purpose: Bazel sh_test entrypoint for RabbitWorld governance unit tests.
# Usage: bazel test //tools/governance:check_governance_test
set -euo pipefail

export PYTHONPATH="${PWD}/tools/governance/src${PYTHONPATH:+:${PYTHONPATH}}"
python3 tools/governance/tests/rbwd/governance/check_governance_test.py
