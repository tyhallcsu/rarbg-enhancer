import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@thumb-begin");
const b = src.indexOf("// @@thumb-end");
assert.ok(a > -1 && b > a, "thumb markers present");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(
    src.slice(a, b) + "\nthis.api={thumbTorrentId,thumbPickCandidate,thumbSizes,thumbCacheGet,thumbCacheSet};",
    ctx
);
const { thumbTorrentId, thumbPickCandidate, thumbSizes, thumbCacheGet, thumbCacheSet } = ctx.api;

test("torrent id is the digits before .html", () => {
    assert.equal(thumbTorrentId("https://rargb.to/torrent/some-movie-2023-1080p-5678901.html"), "5678901");
    assert.equal(thumbTorrentId("/torrent/x264-720p-42.html?x=1"), "42");
    assert.equal(thumbTorrentId("/torrent/no-id-here/"), "");
    assert.equal(thumbTorrentId(""), "");
});

test("candidate picking prefers tmdb / thetvdb, else the first valid url", () => {
    const shot = "https://lookmyimg.com/images/2026/12/06/a.th.png";
    const tmdb = "https://image.tmdb.org/t/p/w500/abc.jpg";
    const tvdb = "https://artworks.thetvdb.com/banners/posters/1.jpg";
    assert.equal(thumbPickCandidate([shot, "https://i.ibb.co/x/y.jpg", tmdb]), tmdb);
    assert.equal(thumbPickCandidate([shot, tvdb]), tvdb);
    assert.equal(thumbPickCandidate([shot, "https://i.ibb.co/x/y.jpg"]), shot);
    assert.equal(thumbPickCandidate(["data:image/png;base64,xx", "javascript:alert(1)", "", null]), "");
    assert.equal(thumbPickCandidate([]), "");
    assert.equal(thumbPickCandidate(undefined), "");
    // host match is anchored, not a substring
    assert.equal(thumbPickCandidate([shot, "https://evil.example/image.tmdb.org/x.jpg"]), shot);
});

test("tmdb size rewrite: w185 small, w500 big", () => {
    const s = thumbSizes("https://image.tmdb.org/t/p/w500/abc.jpg");
    assert.equal(s.small, "https://image.tmdb.org/t/p/w185/abc.jpg");
    assert.equal(s.big, "https://image.tmdb.org/t/p/w500/abc.jpg");
    const o = thumbSizes("https://image.tmdb.org/t/p/original/abc.jpg");
    assert.equal(o.small, "https://image.tmdb.org/t/p/w185/abc.jpg");
    assert.equal(o.big, "https://image.tmdb.org/t/p/w500/abc.jpg");
});

test("other hosts: small is as-is, .th. stripped for big", () => {
    const s = thumbSizes("https://orangepix.is/img/a.th.jpg");
    assert.equal(s.small, "https://orangepix.is/img/a.th.jpg");
    assert.equal(s.big, "https://orangepix.is/img/a.jpg");
    const t = thumbSizes("https://artworks.thetvdb.com/banners/posters/1.jpg");
    assert.equal(t.small, t.big);
    assert.deepEqual({ ...thumbSizes("") }, { small: "", big: "" });
});

test("cache get distinguishes miss-cached from unknown", () => {
    const c = {};
    thumbCacheSet(c, "1", "", 10, 5);
    thumbCacheSet(c, "2", "https://x/y.jpg", 11, 5);
    assert.equal(thumbCacheGet(c, "1"), "");
    assert.equal(thumbCacheGet(c, "2"), "https://x/y.jpg");
    assert.equal(thumbCacheGet(c, "3"), undefined);
    assert.equal(thumbCacheGet({ bad: "str" }, "bad"), undefined);
});

test("cache evicts the oldest entries beyond cap", () => {
    const c = {};
    for (let i = 0; i < 10; i++) thumbCacheSet(c, String(i), "u" + i, 100 + i, 5);
    assert.deepEqual(Object.keys(c).sort(), ["5", "6", "7", "8", "9"]);
    // refreshing an old key bumps its timestamp so it survives the next eviction
    thumbCacheSet(c, "5", "u5", 1000, 5);
    thumbCacheSet(c, "10", "u10", 1001, 5);
    assert.deepEqual(Object.keys(c).sort(), ["10", "5", "7", "8", "9"]);
});

test("default cap is 2000", () => {
    const c = {};
    for (let i = 0; i < 2005; i++) thumbCacheSet(c, String(i), "", i);
    assert.equal(Object.keys(c).length, 2000);
    assert.equal(thumbCacheGet(c, "0"), undefined);
    assert.equal(thumbCacheGet(c, "2004"), "");
});

test("cache stores [urls[], ts]; get returns the first url and still reads v6.3 [url, ts] entries", () => {
    const c = {};
    thumbCacheSet(c, "1", ["https://a/1.jpg", "https://a/2.jpg"], 5, 10);
    thumbCacheSet(c, "2", "https://a/single.jpg", 6, 10);
    thumbCacheSet(c, "3", [], 7, 10);
    assert.deepEqual(JSON.parse(JSON.stringify(c["1"])), [["https://a/1.jpg", "https://a/2.jpg"], 5]);
    assert.deepEqual(JSON.parse(JSON.stringify(c["2"])), [["https://a/single.jpg"], 6]);
    assert.equal(thumbCacheGet(c, "1"), "https://a/1.jpg");
    assert.equal(thumbCacheGet(c, "3"), "");
    assert.equal(thumbCacheGet({ old: ["https://a/old.jpg", 1] }, "old"), "https://a/old.jpg");
});
