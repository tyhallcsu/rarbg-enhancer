import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@color-begin");
const b = src.indexOf("// @@color-end");
assert.ok(a > -1 && b > a, "color markers present");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src.slice(a, b) + "\nthis.api={getHighlightColor,seederTier,textColorFor,contrastRatio,relLuminance,hexToRgb,rgbToHsl};", ctx);
const { getHighlightColor, seederTier, textColorFor, contrastRatio, hexToRgb, rgbToHsl } = ctx.api;

test("tier boundaries on log scale (threshold 10, max 10000)", () => {
    assert.equal(seederTier(10, 10, 10000), 0);
    assert.equal(seederTier(9, 10, 10000), 0);
    assert.equal(seederTier(10000, 10, 10000), 4);
    // log10 span = 3; tier width = 0.6 decades -> boundary at 10^(1+0.6)=~39.8
    assert.equal(seederTier(39, 10, 10000), 0);
    assert.equal(seederTier(40, 10, 10000), 1);
    assert.equal(seederTier(5000, 10, 10000), 4);
});

test("degenerate ranges give tier 0 without NaN", () => {
    assert.equal(seederTier(50, 50, 50), 0);
    assert.equal(seederTier(5, 0, 100) >= 0, true);
});

test("tiers are monotonic and produce distinct default colours", () => {
    const seen = new Set();
    for (const n of [100, 300, 1000, 3000, 10000]) seen.add(getHighlightColor(n, 100, 10000, "#c0edc8", "default").bg);
    assert.equal(seen.size, 5);
});

test("text colour has WCAG contrast >= 4.5 on every tier, both palettes", () => {
    for (const pal of ["default", "colorblind"]) {
        for (let n = 100; n <= 10000; n *= 1.5) {
            const c = getHighlightColor(Math.round(n), 100, 10000, "#c0edc8", pal);
            assert.ok(contrastRatio(c.bg, c.fg) >= 4.5, `${pal} ${n} ${c.bg}/${c.fg}`);
        }
    }
});

test("contrast picks", () => {
    assert.equal(textColorFor("#ffffff"), "#000000");
    assert.equal(textColorFor("#000000"), "#ffffff");
    assert.equal(textColorFor("#440154"), "#ffffff");
    assert.equal(textColorFor("#fde725"), "#000000");
});

test("colorblind palette is viridis endpoints", () => {
    assert.equal(getHighlightColor(100, 100, 10000, "#c0edc8", "colorblind").bg, "#440154");
    assert.equal(getHighlightColor(10000, 100, 10000, "#c0edc8", "colorblind").bg, "#fde725");
});

test("a palette option gives single-colour (untiered) highlighting", () => {
    const m = src.match(/<select id="rbhl-palette"[^>]*>(.*?)<\/select>/);
    assert.ok(m, "palette select present");
    const opts = [...m[1].matchAll(/value="([^"]+)"/g)].map((x) => x[1]);
    const untiered = opts.filter((p) =>
        [100, 1000, 10000].every((n) => getHighlightColor(n, 100, 10000, "#c0edc8", p).bg === "#c0edc8"),
    );
    assert.ok(untiered.length > 0, `no single-colour mode among options ${JSON.stringify(opts)}`);
});

test("achromatic base colour stays achromatic in the default palette", () => {
    for (const base of ["#cccccc", "#ffffff"]) {
        const top = getHighlightColor(10000, 100, 10000, base, "default").bg;
        const [h, s] = rgbToHsl(...hexToRgb(top));
        assert.ok(s < 0.15, `${base} top tier ${top} has hue ${h.toFixed(0)} sat ${s.toFixed(2)}`);
    }
});

test("out-of-box settings keep #c0edc8 on every row", () => {
    const m = src.match(/var DEFAULTS = \{([\s\S]*?)\};/);
    assert.ok(m, "DEFAULTS present");
    const defaults = vm.runInNewContext("({" + m[1] + "})");
    assert.equal(defaults.color, "#c0edc8");
    const bad = [100, 400, 1000, 10000]
        .map((n) => [n, getHighlightColor(n, 100, 10000, defaults.color, defaults.palette).bg])
        .filter(([, bg]) => bg !== "#c0edc8");
    assert.deepEqual(bad, [], `default palette "${defaults.palette}" changes the default colour`);
});
