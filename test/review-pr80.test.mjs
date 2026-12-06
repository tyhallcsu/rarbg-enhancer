// Reviewer proofs for PR #80 (issues #5, #13). Each test fails while the defect exists.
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
vm.runInContext(src.slice(a, b) + "\nthis.api={getHighlightColor,hexToRgb,rgbToHsl};", ctx);
const { getHighlightColor, hexToRgb, rgbToHsl } = ctx.api;

// D1: issue #13 AC "Tiered mode falls back to single-color mode when disabled" and
// issue #5 AC "Default highlight color remains #c0edc8". The modal offers only
// palette=default|colorblind, both tiered; no option yields the single configured colour.
test("D1: some modal palette option yields single-colour (untiered) highlighting", () => {
    const m = src.match(/<select id="rbhl-palette"[^>]*>(.*?)<\/select>/);
    assert.ok(m, "palette select present");
    const opts = [...m[1].matchAll(/value="([^"]+)"/g)].map((x) => x[1]);
    const untiered = opts.filter((p) =>
        [100, 1000, 10000].every((n) => getHighlightColor(n, 100, 10000, "#c0edc8", p).bg === "#c0edc8"),
    );
    assert.ok(untiered.length > 0, `no single-colour mode among options ${JSON.stringify(opts)}`);
});

// D2: default palette is documented as "same hue family" as the user colour, but an
// achromatic pick (grey/white) has hue 0 and the top tier comes out saturated red.
test("D2: achromatic base colour does not turn into a red gradient", () => {
    for (const base of ["#cccccc", "#ffffff"]) {
        const top = getHighlightColor(10000, 100, 10000, base, "default").bg;
        const [h, s] = rgbToHsl(...hexToRgb(top));
        assert.ok(s < 0.15, `${base} top tier ${top} has hue ${h.toFixed(0)} sat ${s.toFixed(2)}`);
    }
});
