#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
node .review/repro/D1.mjs
