#!/usr/bin/env bash
# D3: issue #37 acceptance — INCLUDES constant, mirrors default INCLUDES.join, and
# removal of unsafeWindow.scriptMetas push are required; PR keeps meta/scriptMetas.
set -u
F="$(cd "$(dirname "$0")/../.." && pwd)/rarbg-enhancer.user.js"
fail=0
grep -qE '^(const|var|let) INCLUDES *= *\[' "$F" || { echo "missing module-scope INCLUDES array"; fail=1; }
grep -q 'INCLUDES.join("\\n")' "$F" || { echo "mirrors default does not use INCLUDES.join"; fail=1; }
grep -n 'scriptMetas.push(meta)' "$F" && { echo "unsafeWindow.scriptMetas push still present"; fail=1; }
exit $fail
