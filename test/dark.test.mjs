// Dark-mode awareness (#15): dark-scheme users get dark native widgets in the panel,
// while light mode stays unchanged (the panel palette is the same dark one as before).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../rarbg-enhancer.user.js", import.meta.url), "utf8");

test("panel stylesheet declares color-scheme: dark under prefers-color-scheme: dark", () => {
    const start = src.indexOf("@media (prefers-color-scheme: dark)");
    assert.ok(start > 0, "missing prefers-color-scheme: dark block");
    const block = src.slice(start, src.indexOf('"}"', start));
    assert.match(block, /:host \{ color-scheme: dark; \}/);
    assert.ok(!/document\.body|\bbody \{/.test(block), "must not restyle the site page");
});

test("no light-scheme override repaints the panel (light mode remains unchanged)", () => {
    assert.ok(!src.includes("@media (prefers-color-scheme: light)"), "light override changes the modal palette");
});
