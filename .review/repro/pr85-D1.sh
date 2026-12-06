#!/usr/bin/env bash
# D1: CI (.github/workflows/ci.yml) only installs a Chromium when devDependencies has
# "playwright" or "@playwright/test". This PR adds "playwright-core" and a "test" script
# that launches Chromium, so on a clean CI runner the "Install Playwright chromium" step
# is skipped and `npm run test` fails at chromium.launch().
# Exits non-zero while the defect exists.
set -u
cd "$(dirname "$0")/../.."
# 1. Run the workflow's exact detection expression.
if node -e 'const p=require("./package.json");process.exit((p.devDependencies||{}).playwright||(p.devDependencies||{})["@playwright/test"]?0:1)'; then
  needed=true; else needed=false; fi
echo "workflow Detect Playwright -> needed=$needed"
# 2. Does `npm run test` need a browser? Launch the harness with an empty browser cache (= clean runner).
uses_browser=false
if node -e 'const p=require("./package.json");process.exit(p.scripts&&p.scripts.test?0:1)'; then
  empty="${TMPDIR:-/tmp}/d1-empty-pw-$$"; mkdir -p "$empty"
  if ! PLAYWRIGHT_BROWSERS_PATH="$empty" node -e 'import("./test/harness/loader.mjs").then(m=>m.launchBrowser()).then(b=>b.close()).catch(e=>{console.error(String(e).split("\n")[0]);process.exit(1)})'; then
    uses_browser=true
  fi
  rmdir "$empty" 2>/dev/null
fi
echo "npm test needs a downloaded browser -> $uses_browser"
if [ "$uses_browser" = true ] && [ "$needed" = false ]; then
  echo "FAIL: CI skips the browser install but npm test needs one; CI test step will fail"; exit 1
fi
echo OK
