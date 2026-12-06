#!/usr/bin/env bash
# D2: issue #12 — the new "Toggle debug logging" (rbhl_debug) does not reach the
# RBHighlighter highlight-pass logs: RBHighlighter keeps a hardcoded `var DEBUG = false;`.
set -u
F="$(cd "$(dirname "$0")/../.." && pwd)/rarbg-enhancer.user.js"
if grep -nE '^\s*var DEBUG = false;' "$F"; then
  echo "RBHighlighter DEBUG is hardcoded false; toggle cannot enable highlight-pass logs"; exit 1
fi
exit 0
