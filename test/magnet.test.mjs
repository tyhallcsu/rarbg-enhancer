// Unit tests for the magnet copy helpers between // @@magnet-begin and // @@magnet-end.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@magnet-begin");
const b = src.indexOf("// @@magnet-end");
assert.ok(a > -1 && b > a, "magnet markers present");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src.slice(a, b) + "\nthis.api={magnetUriOf,joinMagnets};", ctx);
const { magnetUriOf, joinMagnets } = ctx.api;

const M1 = "magnet:?xt=urn:btih:AAAA&dn=Fake.One";
const M2 = "magnet:?xt=urn:btih:BBBB&dn=Fake.Two";

test("magnetUriOf keeps real magnets, rejects placeholders and junk", () => {
    assert.equal(magnetUriOf(M1), M1);
    assert.equal(magnetUriOf("  " + M1 + " "), M1);
    assert.equal(magnetUriOf("javascript:void(0);"), "");
    assert.equal(magnetUriOf("https://example.invalid/torrent/1"), "");
    assert.equal(magnetUriOf(undefined), "");
    assert.equal(magnetUriOf(null), "");
});

test("joinMagnets: one per line, drops invalid, dedupes, keeps order", () => {
    assert.equal(joinMagnets([M1, "javascript:void(0);", M2, M1, ""]), M1 + "\n" + M2);
    assert.equal(joinMagnets([]), "");
    assert.equal(joinMagnets(undefined), "");
    assert.equal(joinMagnets(["", "nope"]), "");
});
