#!/usr/bin/env bash
# D1: issue #12 — with debug off (default), page load still emits routine console output.
# Fails (exit 1) while any of these unconditional page-load calls remain.
set -u
F="$(cd "$(dirname "$0")/../.." && pwd)/rarbg-enhancer.user.js"
fail=0
for pat in 'console.group("Binding keys to categories:")' 'console.log("infinitescroll options:"' 'console.debug("removed redirect element:"'; do
  # a hit is "unguarded" if the line does not start with an if (debug)/dlog guard
  hits=$(grep -nF "$pat" "$F" | grep -v 'if (debug)' || true)
  if [ -n "$hits" ]; then echo "UNGATED page-load log: $hits"; fail=1; fi
done
exit $fail
