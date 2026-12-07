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
vm.runInContext(src.slice(a, b) + "\nthis.api={getHighlightColor,seederTier,tierLegendEntries};", ctx);
const { getHighlightColor, seederTier, tierLegendEntries } = ctx.api;

for (const palette of ["default", "colorblind"]) {
    test(`legend matches tier definitions (${palette})`, () => {
        const [thr, max] = [10, 10000];
        const entries = tierLegendEntries(thr, max, "#c0edc8", palette);
        assert.ok(entries.length >= 2);
        for (const e of entries) {
            const hi = e.max === null ? max : e.max;
            for (const n of [e.min, hi]) {
                const c = getHighlightColor(n, thr, max, "#c0edc8", palette);
                assert.equal(c.tier, e.tier, `n=${n}`);
                assert.equal(c.bg, e.bg);
            }
            assert.equal(seederTier(e.min - 1, thr, max) < e.tier || e.min === thr, true);
        }
    });
}

test("single palette gives one entry in the configured colour", () => {
    const e = tierLegendEntries(100, 5000, "#c0edc8", "single");
    assert.equal(e.length, 1);
    assert.equal(e[0].bg, "#c0edc8");
    assert.equal(e[0].min, 100);
});

test("degenerate range does not throw or duplicate", () => {
    const e = tierLegendEntries(50, 50, "#c0edc8", "default");
    assert.equal(e.length, 1);
});

test("modal has an accessible legend toggle", () => {
    assert.match(src, /data-action="legend"[^>]*aria-expanded="false"[^>]*aria-label=/);
    assert.match(src, /id="rbhl-legend"[^>]*hidden/);
});
