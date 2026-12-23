#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Fontão Coelho (⛲🐇)
# Purpose: Serve the RabbitWorld LazyVim web portfolio locally via Python HTTP server.
# Usage: bash tools/dev/src/rbwd/dev/serve_web.sh [port]
set -euo pipefail

ROOT_DIR="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
PORT="${1:-8080}"

echo "Serving RabbitWorld UI at http://localhost:${PORT} (Ctrl+C to stop)..."
python3 -m http.server "${PORT}" --directory "${ROOT_DIR}/web"
