// D6: issue #37 / regression — GM_config "mirrors" default switched from the header's
// @match list (origin/main: meta.match.map(m => m.replace(/\/\*$/, "/"))) to a stale
// INCLUDES array that is not in sync with the header. The mirror dropdown (built from
// new URL(mirror).hostname per line) therefore: (a) loses @match hosts such as rargb.to,
// rarbgproxy.to, rarbggo.to; (b) gains a bogus "*rarbg.*" option whose navigation target
// is https://*rarbg.*/... Exits 1 while the default diverges from the @match hosts.
const fs = require("fs");
const vm = require("vm");
const path = require("path");
const src = fs.readFileSync(path.join(__dirname, "../../rarbg-enhancer.user.js"), "utf8");
const hdr = src.slice(src.indexOf("// ==UserScript=="), src.indexOf("// ==/UserScript=="));
const matchHosts = [...hdr.matchAll(/^\/\/ @match\s+(\S+)/gm)].map((m) => new URL(m[1].replace(/\/\*$/, "/")).hostname);
const m = src.match(/default:\s*([A-Z_]+)\.join\("\\n"\)/);
if (!m) { console.log("mirrors default no longer an array.join; inspect manually"); process.exit(0); }
const start = src.indexOf("const " + m[1] + " = [");
const end = src.indexOf("];", start);
const arr = vm.runInNewContext(src.slice(start + ("const " + m[1] + " = ").length, end + 1));
const dropdown = [];
for (const mirror of arr) { try { dropdown.push(new URL(mirror).hostname); } catch (e) {} }
const missing = matchHosts.filter((h) => !dropdown.includes(h));
const bogus = dropdown.filter((h) => h.includes("*"));
console.log("missing @match hosts in mirrors default:", missing.join(", ") || "none");
console.log("bogus wildcard dropdown hosts:", bogus.join(", ") || "none");
process.exit(missing.length || bogus.length ? 1 : 0);
