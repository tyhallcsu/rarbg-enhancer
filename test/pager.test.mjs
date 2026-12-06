import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@pager-begin");
const b = src.indexOf("// @@pager-end");
assert.ok(a > -1 && b > a, "pager markers present");
const ctx = { URL };
vm.createContext(ctx);
vm.runInContext(src.slice(a, b) + "\nthis.api={rewriteTorrentsPhpPagerUrl};", ctx);
const rw = ctx.api.rewriteTorrentsPhpPagerUrl;

test("rewrites /torrents.php/N/ to /torrents/N/", () => {
    assert.equal(rw("https://rargb.to/torrents.php/2/"), "https://rargb.to/torrents/2/");
    assert.equal(rw("https://rargb.to/torrents.php/100"), "https://rargb.to/torrents/100/");
});

test("keeps search params", () => {
    assert.equal(rw("https://rargb.to/torrents.php/3/?search=x"), "https://rargb.to/torrents/3/?search=x");
});

test("leaves other URLs untouched", () => {
    for (const u of [
        "https://rargb.to/movies/2/",
        "https://rargb.to/search/2/?search=a",
        "https://rargb.to/torrents.php?page=2",
        "https://rargb.to/torrents.php",
        "https://rargb.to/torrents/2/",
    ]) {
        assert.equal(rw(u), u);
    }
});

test("bad input is returned as-is", () => {
    assert.equal(rw("not a url"), "not a url");
});
