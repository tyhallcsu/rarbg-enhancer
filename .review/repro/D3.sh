#!/usr/bin/env bash
# D3: the new anchored @include caps the TLD at [a-z]{2,6}, so rarbg/rargb mirrors on
# longer gTLDs (unblockit.download was a real unblocker domain; .website, .network)
# are dropped. origin/main's `@include https://*rarbg.*` and `.{0,8}rarbg.*\.` matched them.
# Exits non-zero while any such host is dropped.
set -euo pipefail
cd "$(dirname "$0")/../.."
node - <<'JS'
const fs = require("fs");
const src = fs.readFileSync("rarbg-enhancer.user.js", "utf8");
const hdr = src.slice(src.indexOf("// ==UserScript=="), src.indexOf("// ==/UserScript=="));
const matches = [...hdr.matchAll(/^\/\/ @match\s+(\S+)/gm)].map((m) => m[1]);
const includes = [...hdr.matchAll(/^\/\/ @include\s+(\S+)/gm)].map((m) => m[1]);
const globToRe = (g) => new RegExp("^" + g.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$");
const toRe = (p) => (p.startsWith("/") && p.endsWith("/") ? new RegExp(p.slice(1, -1), "i") : globToRe(p));
const rules = [...matches, ...includes].map(toRe);
const urls = [
  "https://rarbg.unblockit.download/torrents.php",
  "https://rarbgproxy.website/torrents.php",
  "https://rargb.unblocked.network/search/?search=x",
];
let bad = 0;
for (const u of urls) {
  const ok = rules.some((r) => r.test(u));
  console.log((ok ? "OK      " : "DROPPED ") + u);
  if (!ok) bad++;
}
process.exit(bad ? 1 : 0);
JS
