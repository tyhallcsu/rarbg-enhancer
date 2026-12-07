// Unit tests for the search-term highlight helpers between // @@qhl-begin and // @@qhl-end.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@qhl-begin");
const b = src.indexOf("// @@qhl-end");
assert.ok(a > -1 && b > a, "qhl markers present");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src.slice(a, b) + "\nthis.api={qhlTerms,qhlSegments};", ctx);
const { qhlTerms, qhlSegments } = ctx.api;
const plain = (v) => JSON.parse(JSON.stringify(v));

test("terms: positive only, deduped, longest first", () => {
    assert.deepEqual(plain(qhlTerms("ubuntu -arm Ubuntu 22.04 x")), ["ubuntu", "22", "04", "x"]);
    assert.deepEqual(plain(qhlTerms("-only -negative")), []);
    assert.deepEqual(plain(qhlTerms("")), []);
    assert.deepEqual(plain(qhlTerms(null)), []);
});

test("segments: case-insensitive, original casing kept", () => {
    assert.deepEqual(plain(qhlSegments("The Matrix Reloaded", ["matrix"])), [
        { text: "The ", hit: false },
        { text: "Matrix", hit: true },
        { text: " Reloaded", hit: false },
    ]);
});

test("segments: regex-special characters are literal and never throw", () => {
    for (const t of ["(", "[a", "a+", "\\", "*", "a|b", "$^"]) {
        assert.doesNotThrow(() => qhlSegments("x (a+b) [a] \\ * a|b $^", [t]));
    }
    const segs = plain(qhlSegments("a+b aab", ["a+b"]));
    assert.deepEqual(segs, [
        { text: "a+b", hit: true },
        { text: " aab", hit: false },
    ]);
});

test("segments: HTML stays inert text; repeated runs are stable; no match returns one segment", () => {
    const evil = '<img src=x onerror=alert(1)> script';
    const segs = qhlSegments(evil, ["script"]);
    assert.equal(segs.map((g) => g.text).join(""), evil);
    assert.deepEqual(plain(qhlSegments("abc", [])), [{ text: "abc", hit: false }]);
    assert.deepEqual(plain(qhlSegments("abc", ["zzz"])), [{ text: "abc", hit: false }]);
    assert.deepEqual(plain(qhlSegments("", ["a"])), [{ text: "", hit: false }]);
    // overlapping alternatives never nest or duplicate: longest term wins
    assert.deepEqual(
        plain(qhlSegments("matrix", qhlTerms("mat matrix"))),
        [{ text: "matrix", hit: true }]
    );
});
