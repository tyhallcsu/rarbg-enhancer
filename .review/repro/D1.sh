#!/usr/bin/env bash
# D1 repro: needs `npm ci` (playwright + chromium 1208). Exits non-zero while the defect exists.
set -euo pipefail
cd "$(dirname "$0")/../.."
node .review/repro/D1.mjs
