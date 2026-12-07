// Unit tests for the seen/ignore-list logic between // @@seen-begin and // @@seen-end.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@seen-begin");
const b = src.indexOf("// @@seen-end");
assert.ok(a > -1 && b > a, "seen markers present");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(
    src.slice(a, b) + "\nthis.api={seenId,seenParse,seenSet,seenState,seenIsIgnored,seenToggle,seenCount};",
    ctx
);
const { seenId, seenParse, seenSet, seenState, seenIsIgnored, seenToggle, seenCount } = ctx.api;
const plain = (v) => JSON.parse(JSON.stringify(v));

test("id is stable across case / whitespace and differs by title or size", () => {
    assert.equal(seenId("Fake.Movie 2026", "1.5 GB"), seenId("  fake.movie   2026 ", "1.5 gb"));
    assert.notEqual(seenId("Fake.Movie 2026", "1.5 GB"), seenId("Fake.Movie 2026", "2.0 GB"));
    assert.notEqual(seenId("Fake.Movie 2026", "1.5 GB"), seenId("Other.Movie 2026", "1.5 GB"));
    assert.match(seenId("x", "y"), /^t[0-9a-f]{8}$/);
});

test("add / remove / isIgnored", () => {
    const m = {};
    const id = seenId("Fake", "1 GB");
    assert.equal(seenIsIgnored(m, id), false);
    seenSet(m, id, "i");
    assert.equal(seenIsIgnored(m, id), true);
    seenSet(m, id, "s");
    assert.equal(seenState(m, id), "s");
    assert.equal(seenIsIgnored(m, id), false, "seen is not ignored");
    seenSet(m, id, "");
    assert.equal(seenState(m, id), "");
    assert.equal(seenIsIgnored(m, "toString"), false, "no prototype leakage");
});

test("toggle clears on repeat, switches on different state; count counts ignored only", () => {
    const m = {};
    seenToggle(m, "a", "i");
    seenToggle(m, "b", "s");
    seenToggle(m, "c", "i");
    assert.equal(seenCount(m), 2);
    seenToggle(m, "a", "i");
    assert.equal(seenState(m, "a"), "");
    seenToggle(m, "b", "i");
    assert.equal(seenState(m, "b"), "i");
});

test("persistence round-trip through a GM-like store; junk is dropped", () => {
    const store = {};
    const m = {};
    seenSet(m, seenId("Fake", "1 GB"), "i");
    seenSet(m, seenId("Fake2", "2 GB"), "s");
    store.rbhl_seen = JSON.parse(JSON.stringify(m)); // GM_setValue serialises
    const back = seenParse(store.rbhl_seen);
    assert.deepEqual(plain(back), plain(m));
    assert.deepEqual(plain(seenParse({ a: "i", b: "x", c: 5 })), { a: "i" });
    assert.deepEqual(plain(seenParse(null)), {});
    assert.deepEqual(plain(seenParse("junk")), {});
});
