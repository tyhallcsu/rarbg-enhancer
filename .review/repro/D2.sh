#!/usr/bin/env bash
# D2: proxy/unblocker hosts where rarbg/rargb is a subdomain label not directly
# followed by the TLD (e.g. rarbg.unblockit.kim, rargb.unblocked.lol) were matched on
# origin/main by `@include https://*rarbg.*` and `/https?:\/\/.{0,8}rarbg.*\.\/*/`,
# but are matched by neither the new @match list nor the new anchored @include regex.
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
  "https://rarbg.unblockit.kim/torrents.php",
  "https://rargb.unblocked.lol/search/?search=x",
  "https://rarbg.proxyninja.org/torrents.php",
];
let bad = 0;
for (const u of urls) {
  const ok = rules.some((r) => r.test(u));
  console.log((ok ? "OK      " : "DROPPED ") + u);
  if (!ok) bad++;
}
process.exit(bad ? 1 : 0);
JS
