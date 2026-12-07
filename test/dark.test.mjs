// Dark-mode awareness: the settings panel stylesheet must define prefers-color-scheme rules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../rarbg-enhancer.user.js", import.meta.url), "utf8");

test("panel stylesheet declares color-scheme and a prefers-color-scheme light override", () => {
    assert.match(src, /:host \{ color-scheme: dark; \}/);
    assert.match(src, /@media \(prefers-color-scheme: light\) \{/);
});

test("light override covers panel, inputs, buttons and focus styling", () => {
    const start = src.indexOf("@media (prefers-color-scheme: light)");
    const block = src.slice(start, src.indexOf("prefers-reduced-motion", start));
    for (const sel of [".panel", ".header", "input[type=number]", ".switch .slider", ".btn", ".footer", ".hint"]) {
        assert.ok(block.includes(sel), "missing light rule for " + sel);
    }
    assert.ok(!/document\.body|\bbody \{/.test(block), "must not restyle the site page");
});
