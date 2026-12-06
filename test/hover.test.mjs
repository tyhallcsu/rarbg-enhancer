// Unit tests for the hover-gallery helpers between // @@hover-begin and // @@hover-end
// in rarbg-enhancer.user.js (index-from-x, full-res URL derivation, cache schema, placement).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@hover-begin");
const b = src.indexOf("// @@hover-end");
assert.ok(a > -1 && b > a, "hover markers present");
const ctx = { URL };
vm.createContext(ctx);
vm.runInContext(
    src.slice(a, b) + "\nthis.api={hoverOrderUrls,hoverCacheList,hoverIndexFromX,hoverFullResChain,hoverPlace};",
    ctx
);
const { hoverOrderUrls, hoverCacheList, hoverIndexFromX, hoverFullResChain, hoverPlace } = ctx.api;
const plain = (v) => JSON.parse(JSON.stringify(v));

test("index from x: equal bands across the width, clamped (old calculateImageIndex math)", () => {
    // 4 images over 200px starting at x=100: bands of 50px
    assert.equal(hoverIndexFromX(100, 100, 200, 4), 0);
    assert.equal(hoverIndexFromX(149.9, 100, 200, 4), 0);
    assert.equal(hoverIndexFromX(150, 100, 200, 4), 1);
    assert.equal(hoverIndexFromX(299, 100, 200, 4), 3);
    assert.equal(hoverIndexFromX(300, 100, 200, 4), 3, "right edge stays on the last image");
    assert.equal(hoverIndexFromX(50, 100, 200, 4), 0, "left of the element clamps to 0");
    assert.equal(hoverIndexFromX(999, 100, 200, 4), 3, "right of the element clamps to n-1");
    // 10% / 90% land on the first / last image
    assert.equal(hoverIndexFromX(100 + 20, 100, 200, 4), 0);
    assert.equal(hoverIndexFromX(100 + 180, 100, 200, 4), 3);
});

test("index from x: degenerate inputs give 0", () => {
    assert.equal(hoverIndexFromX(150, 100, 200, 1), 0);
    assert.equal(hoverIndexFromX(150, 100, 200, 0), 0);
    assert.equal(hoverIndexFromX(150, 100, 0, 4), 0);
    assert.equal(hoverIndexFromX(NaN, 100, 200, 4), 0);
});

test("gallery order: tmdb / thetvdb first, then screenshots in page order, deduped, http(s) only", () => {
    const shot1 = "https://lookmyimg.com/images/2026/12/04/a.th.png";
    const shot2 = "https://i.ibb.co/x/y.jpg";
    const tvdb = "https://artworks.thetvdb.com/banners/v4/series/1/banners/b.jpg";
    const tmdb = "https://image.tmdb.org/t/p/w500/abc.jpg";
    assert.deepEqual(plain(hoverOrderUrls([shot1, tvdb, shot2, shot1, tmdb])), [tvdb, tmdb, shot1, shot2]);
    assert.deepEqual(plain(hoverOrderUrls(["data:image/png;base64,xx", "javascript:x", "", null, shot2])), [shot2]);
    assert.deepEqual(plain(hoverOrderUrls(undefined)), []);
    // host match is anchored
    assert.deepEqual(plain(hoverOrderUrls([shot1, "https://evil.example/image.tmdb.org/x.jpg"])), [
        shot1,
        "https://evil.example/image.tmdb.org/x.jpg",
    ]);
});

test("cache schema: v6.4 [urls[], ts] reads as a list; v6.3 [url, ts] hits re-resolve", () => {
    const cache = {
        new: [["https://a/1.jpg", "https://a/2.jpg"], 5],
        newEmpty: [[], 6],
        old: ["https://a/old.jpg", 3],
        oldMiss: ["", 4],
        junk: "str",
        junk2: [42, 1],
    };
    assert.deepEqual(plain(hoverCacheList(cache, "new")), ["https://a/1.jpg", "https://a/2.jpg"]);
    assert.deepEqual(plain(hoverCacheList(cache, "newEmpty")), []);
    // a v6.3 hit kept one url of the gallery: unknown, so the detail page is fetched again
    assert.equal(hoverCacheList(cache, "old"), undefined);
    assert.deepEqual(plain(hoverCacheList(cache, "oldMiss")), [], "old known-miss stays a known miss");
    assert.equal(hoverCacheList(cache, "missing"), undefined);
    assert.equal(hoverCacheList(cache, "junk"), undefined);
    assert.equal(hoverCacheList(cache, "junk2"), undefined);
    assert.equal(hoverCacheList(null, "new"), undefined);
});

test("full-res: tmdb -> original, then w780, then w500", () => {
    assert.deepEqual(plain(hoverFullResChain("https://image.tmdb.org/t/p/w185/abc.jpg")), [
        "https://image.tmdb.org/t/p/original/abc.jpg",
        "https://image.tmdb.org/t/p/w780/abc.jpg",
        "https://image.tmdb.org/t/p/w500/abc.jpg",
    ]);
});

test("full-res: thetvdb and plain direct images are unchanged", () => {
    const tvdb = "https://artworks.thetvdb.com/banners/v4/series/452595/banners/683c7716ad945.jpg";
    assert.deepEqual(plain(hoverFullResChain(tvdb)), [tvdb]);
    const ibb = "https://i.ibb.co/abc/shot.png";
    assert.deepEqual(plain(hoverFullResChain(ibb)), [ibb]);
    const postimg = "https://i.postimg.cc/abc/shot.jpg";
    assert.deepEqual(plain(hoverFullResChain(postimg)), [postimg]);
});

test("full-res: .th. / .md. thumb suffixes (lookmyimg, orangepix) are stripped, small kept as fallback", () => {
    const lmi = "https://lookmyimg.com/images/2026/12/04/21ac9903f16e4d9fc3d20c9b042999e9.th.png";
    assert.deepEqual(plain(hoverFullResChain(lmi)), [
        "https://lookmyimg.com/images/2026/12/04/21ac9903f16e4d9fc3d20c9b042999e9.png",
        lmi,
    ]);
    assert.equal(hoverFullResChain("https://orangepix.is/img/a.th.jpg")[0], "https://orangepix.is/img/a.jpg");
    assert.equal(hoverFullResChain("https://lookmyimg.com/images/a.md.jpeg?x=1")[0], "https://lookmyimg.com/images/a.jpeg?x=1");
});

test("full-res: imgbox _t thumbs -> imagesN _o originals", () => {
    assert.equal(
        hoverFullResChain("https://thumbs2.imgbox.com/ab/cd/XyZ123_t.png")[0],
        "https://images2.imgbox.com/ab/cd/XyZ123_o.png"
    );
    assert.equal(
        hoverFullResChain("https://images4.imgbox.com/ab/cd/XyZ123_t.png")[0],
        "https://images4.imgbox.com/ab/cd/XyZ123_o.png"
    );
    // an imgbox original is left alone
    const o = "https://images4.imgbox.com/ab/cd/XyZ123_o.png";
    assert.deepEqual(plain(hoverFullResChain(o)), [o]);
});

test("full-res: thumbsnap /t/ -> /i/ and the ported replaceAllImageHosts rules", () => {
    assert.equal(hoverFullResChain("https://thumbsnap.com/t/beDAwkEc.jpg")[0], "https://thumbsnap.com/i/beDAwkEc.jpg");
    assert.equal(hoverFullResChain("https://imgtaxi.com/images/small/2020/x.jpg")[0], "https://imgtaxi.com/images/big/2020/x.jpg");
    assert.equal(hoverFullResChain("https://x.example/upload/small/1.jpg")[0], "https://x.example/upload/big/1.jpg");
    assert.equal(hoverFullResChain("https://imgsto.com/i-1/a.jpg")[0], "https://imgsto.com/1/a.jpg");
    assert.equal(hoverFullResChain("https://trueimg.xyz/s/a.jpg")[0], "https://trueimg.xyz/b/a.jpg");
    assert.equal(hoverFullResChain("https://imagecurl.com/images/a_thumb.jpg")[0], "https://imagecurl.com/images/a.jpg");
    // the /s/ rule is host-scoped: another host's /s/ path is untouched
    assert.deepEqual(plain(hoverFullResChain("https://i.ibb.co/s/a.jpg")), ["https://i.ibb.co/s/a.jpg"]);
});

test("full-res: bad input", () => {
    assert.deepEqual(plain(hoverFullResChain("")), []);
    assert.deepEqual(plain(hoverFullResChain(null)), []);
    assert.deepEqual(plain(hoverFullResChain("not a url")), ["not a url"]);
});

test("placement: right/below the cursor, flipped near edges, always inside the viewport", () => {
    const vw = 1280;
    const vh = 800;
    assert.deepEqual({ ...hoverPlace(100, 100, 400, 300, vw, vh) }, { left: 116, top: 116 });
    // near the right edge -> to the left of the cursor
    assert.deepEqual({ ...hoverPlace(1200, 100, 400, 300, vw, vh) }, { left: 784, top: 116 });
    // near the bottom -> above the cursor
    assert.deepEqual({ ...hoverPlace(100, 700, 400, 300, vw, vh) }, { left: 116, top: 384 });
    // box bigger than the free space on both sides -> clamped to the viewport
    const p = hoverPlace(640, 400, 768, 560, vw, vh);
    assert.ok(p.left >= 0 && p.left + 768 <= vw, JSON.stringify(p));
    assert.ok(p.top >= 0 && p.top + 560 <= vh, JSON.stringify(p));
    for (const [x, y] of [
        [0, 0],
        [1279, 799],
        [5, 795],
        [1275, 3],
    ]) {
        const q = hoverPlace(x, y, 500, 400, vw, vh);
        assert.ok(q.left >= 0 && q.left + 500 <= vw && q.top >= 0 && q.top + 400 <= vh, `${x},${y}: ${JSON.stringify(q)}`);
    }
});
