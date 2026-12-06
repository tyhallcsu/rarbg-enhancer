// Reviewer proof (r1) for PR #80. Fails while the defect exists.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@color-begin");
const b = src.indexOf("// @@color-end");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src.slice(a, b) + "\nthis.api={getHighlightColor};", ctx);
const { getHighlightColor } = ctx.api;

// D3: issue #5 AC "Default highlight color remains #c0edc8 unless changed by the user";
// issue #13 AC "Users can enable tiered coloring" / "falls back to single-color mode
// when disabled" => tiering is opt-in. DEFAULTS.palette is "default", which is tiered,
// so on a fresh install any row above the first tier is painted a different green.
test("D3: out-of-box settings paint every highlighted row #c0edc8", () => {
    const m = src.match(/var DEFAULTS = \{([\s\S]*?)\};/);
    assert.ok(m, "DEFAULTS present");
    const defaults = vm.runInNewContext("({" + m[1] + "})");
    assert.equal(defaults.color, "#c0edc8");
    const bad = [100, 400, 1000, 10000]
        .map((n) => [n, getHighlightColor(n, 100, 10000, defaults.color, defaults.palette).bg])
        .filter(([, bg]) => bg !== "#c0edc8");
    assert.deepEqual(bad, [], `default palette "${defaults.palette}" changes the default colour`);
});
