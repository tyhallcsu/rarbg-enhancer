#!/usr/bin/env bash
# D1: issue #4 acceptance criterion "Seeder column lookup is cached and
# invalidated when the table/header changes" is not implemented:
# findSeederColumnIndex() re-queries the header DOM on every pass.
# Loads the RBHighlighter IIFE with a stub DOM, runs 5 passes over an
# unchanged table, and counts header lookups. Exits non-zero while >1.
set -euo pipefail
cd "$(dirname "$0")/../.."
node - <<'JS'
const fs = require("fs");
const src = fs.readFileSync("rarbg-enhancer.user.js", "utf8");
const start = src.indexOf("(function RBHighlighter() {");
const end = src.indexOf("})();", start) + 5;
const iife = src.slice(start, end);

let seederLookups = 0;
function td(text, prev) { return { tagName: "TD", textContent: text, previousElementSibling: prev, parentElement: null }; }
const h0 = td("Cat"), h1 = td("File", h0), h2 = td("S.", h1);
const link = { parentElement: h2 };
function row(seeds) {
  const attrs = {};
  const c0 = td("x"), c1 = td("y", c0), c2 = td(String(seeds), c1);
  return { cells: [c0, c1, c2], setAttribute(k, v) { attrs[k] = v; }, removeAttribute(k) { delete attrs[k]; },
           hasAttribute(k) { return k in attrs; }, getAttribute(k) { return attrs[k] ?? null; } };
}
const rows = [row(500), row(5), row(200)];
const styleEl = { id: "rbhl-style", textContent: "" };
const document = {
  readyState: "complete",
  head: { appendChild() {} }, documentElement: { clientHeight: 800, scrollHeight: 5000 }, body: {},
  getElementById() { return styleEl; },
  createElement() { return styleEl; },
  querySelector(sel) {
    if (sel.includes('a[href*="seeders"]')) { seederLookups++; return link; }
    if (sel.includes("tr.lista2")) return rows[0];
    return null;
  },
  querySelectorAll(sel) {
    if (sel === ".lista2t > tbody > tr.lista2") { const a = rows.slice(); return a; }
    return [];
  },
  addEventListener() {},
};
const window = { addEventListener() {}, requestAnimationFrame() {}, innerHeight: 800, scrollY: 0 };
const unsafeWindow = {};
const store = {};
const GM_getValue = (k, d) => (k in store ? store[k] : d);
const GM_setValue = (k, v) => { store[k] = v; };
class MutationObserver { constructor() {} observe() {} }
new Function("document", "window", "unsafeWindow", "GM_getValue", "GM_setValue", "MutationObserver", "location", "setTimeout",
  iife)(document, window, unsafeWindow, GM_getValue, GM_setValue, MutationObserver, { href: "x" }, () => {});
// bootstrap already ran one pass; run 4 more with no table/header change
for (let i = 0; i < 4; i++) unsafeWindow.__rbhl.reHighlight();
console.log("seeder header lookups over 5 passes on an unchanged table:", seederLookups);
process.exit(seederLookups > 1 ? 1 : 0);
JS
