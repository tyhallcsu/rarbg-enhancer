// Unit tests for the hover-gallery helpers between // @@hover-begin and // @@hover-end
// in rarbg-enhancer.user.js (index-from-x, full-res URL derivation, cache schema, placement).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { before, after } from "node:test";
import { startServer } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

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
    assert.equal(
        hoverFullResChain("https://lookmyimg.com/images/a.md.jpeg?x=1")[0],
        "https://lookmyimg.com/images/a.jpeg?x=1"
    );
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

test("full-res: thumbsnap /t/ID.jpg -> /i/ID.png, /i/ID.jpg, /s/ID.jpg, then the thumb itself", () => {
    assert.deepEqual(plain(hoverFullResChain("https://thumbsnap.com/t/beDAwkEc.jpg")), [
        "https://thumbsnap.com/i/beDAwkEc.png",
        "https://thumbsnap.com/i/beDAwkEc.jpg",
        "https://thumbsnap.com/s/beDAwkEc.jpg",
        "https://thumbsnap.com/t/beDAwkEc.jpg",
    ]);
    // a .png thumb dedupes the /i/ .png entry
    assert.deepEqual(plain(hoverFullResChain("https://thumbsnap.com/t/AbC123.png")), [
        "https://thumbsnap.com/i/AbC123.png",
        "https://thumbsnap.com/s/AbC123.png",
        "https://thumbsnap.com/t/AbC123.png",
    ]);
});

test("full-res: already-full-size hosts keep a single-entry chain", () => {
    for (const u of [
        "https://i.ibb.co/abc/pic.jpg",
        "https://i.postimg.cc/abc/pic.jpg",
        "https://artworks.thetvdb.com/banners/v4/series/1/posters/a.jpg",
    ])
        assert.deepEqual(plain(hoverFullResChain(u)), [u]);
});

test("full-res: the ported replaceAllImageHosts rules", () => {
    assert.equal(
        hoverFullResChain("https://imgtaxi.com/images/small/2020/x.jpg")[0],
        "https://imgtaxi.com/images/big/2020/x.jpg"
    );
    assert.equal(hoverFullResChain("https://x.example/upload/small/1.jpg")[0], "https://x.example/upload/big/1.jpg");
    assert.equal(hoverFullResChain("https://imgsto.com/i-1/a.jpg")[0], "https://imgsto.com/1/a.jpg");
    assert.equal(hoverFullResChain("https://trueimg.xyz/s/a.jpg")[0], "https://trueimg.xyz/b/a.jpg");
    assert.equal(
        hoverFullResChain("https://imagecurl.com/images/a_thumb.jpg")[0],
        "https://imagecurl.com/images/a.jpg"
    );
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
        assert.ok(
            q.left >= 0 && q.left + 500 <= vw && q.top >= 0 && q.top + 400 <= vh,
            `${x},${y}: ${JSON.stringify(q)}`
        );
    }
});

// ---- browser proofs (formerly the PR #93 reviewer proofs) ----
const POSTER = "https://artworks.thetvdb.com/banners/v4/series/452595/banners/683c7716ad945.jpg";

let server;
let browser;
before(async () => {
    server = await startServer();
    browser = await launchBrowser();
});
after(async () => {
    if (browser) await browser.close();
    if (server) await server.close();
});

async function settle(page) {
    for (let i = 0; i < 30; i++) {
        const open = await page.evaluate(() => {
            const imgs = [...document.querySelectorAll("img.preview-image")];
            const o = imgs.filter((im) => !/^(loaded|none|error)$/.test(im.getAttribute("data-thumb-state") || ""));
            document.querySelectorAll("tr.lista2").forEach((r) => r.scrollIntoView({ block: "center" }));
            return imgs.length ? o.length : -1;
        });
        if (open === 0) break;
        await page.waitForTimeout(300);
    }
    await page.waitForTimeout(500);
}

test("browser: description image: clicking after scrubbing opens the image being shown, not image 0", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", {
        serverOrigin: server.origin,
    });
    try {
        await settle(page);
        const box = await page.evaluate(() => {
            const img = document.querySelector("img.rbhl-desc-gallery[data-rbhl-gallery]");
            if (!img) return null;
            img.id = "desc-under-test";
            img.style.width = "200px";
            img.style.height = "120px";
            img.style.maxWidth = "none";
            img.style.transition = "none";
            img.scrollIntoView({ block: "center" });
            const r = img.getBoundingClientRect();
            return { x: r.left, y: r.top, w: r.width, h: r.height };
        });
        assert.ok(box, "no multi-image description gallery on /movies/");
        await page.waitForTimeout(150);
        await page.mouse.move(box.x + box.w * 0.5, box.y + box.h / 2, { steps: 2 });
        await page.mouse.move(box.x + box.w * 0.97, box.y + box.h / 2, { steps: 4 });
        await page.waitForTimeout(300);
        const st = await page.evaluate(() => {
            const img = document.getElementById("desc-under-test");
            return { src: img.getAttribute("src"), href: img.closest("a").href };
        });
        assert.match(st.src, /lookmyimg\.com/, "scrub did not switch to a screenshot: " + st.src);
        const shown = st.src
            .replace(/^.*\//, "")
            .replace(/\.th\./, ".")
            .replace(/\.[a-z]+$/, "");
        // v6.3.1 updateImage() set img.closest("a").href to the displayed image's link while scrubbing
        assert.ok(st.href.includes(shown), `link still opens ${st.href} while ${st.src} is displayed`);
    } finally {
        await context.close();
    }
});

test("browser: torrents cached by v6.3.x ([url, ts]) still get a multi-image hover gallery", async () => {
    // seed the cache the way v6.3.1 left it: id -> [thumbPickCandidate(url), ts] for every /movies/ row
    const html = await (await fetch(server.origin + "/movies/")).text();
    const ids = [...html.matchAll(/href="\/torrent\/[^"]*-(\d+)\.html"/g)].map((m) => m[1]);
    const cache = {};
    for (const id of ids) if (Number(id.slice(-1)) % 2 === 0) cache[id] = [POSTER, Date.now() - 1000];
    assert.ok(Object.keys(cache).length > 0, "no poster rows in the fixture");
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", {
        serverOrigin: server.origin,
        gmPreset: { rbhl_thumb_cache: cache },
    });
    try {
        await settle(page);
        // only rows seeded above (infinite scroll may append uncached /movies/2/ rows)
        const galleries = await page.evaluate(
            (seeded) =>
                [...document.querySelectorAll("img.preview-image")]
                    .filter((i) => {
                        const a = i.closest("tr") && i.closest("tr").querySelector('a[href*="/torrent/"]');
                        const m = a && /-(\d+)\.html/.exec(a.getAttribute("href"));
                        return m && seeded.includes(m[1]) && i.getAttribute("data-thumb-state") === "loaded";
                    })
                    .map((i) => Number(i.getAttribute("data-rbhl-gallery") || 1)),
            Object.keys(cache)
        );
        assert.ok(galleries.length > 0, "no seeded row settled to a loaded thumbnail");
        // detail-poster pages carry 4 descrimg images; an upgraded user should be able to scrub them
        assert.ok(
            galleries.some((n) => n >= 2),
            "every cached poster row is stuck with a 1-image gallery: " + JSON.stringify(galleries)
        );
    } finally {
        await context.close();
    }
});

// real-world shapes: a tmdb/thetvdb poster is portrait (2:3), screenshots are landscape (16:9)
const svg = (w, h) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#2a7ab0"/></svg>`;

test("browser: Thumbnails column: scrubbing a portrait poster onto a landscape screenshot does not flicker in a leave/enter loop", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", {
        serverOrigin: server.origin,
    });
    try {
        await settle(page);
        await page.route("**/*", (route) => {
            const u = route.request().url();
            if (/[?&]shape=portrait/.test(u))
                return route.fulfill({ status: 200, contentType: "image/svg+xml", body: svg(200, 300) });
            if (/[?&]shape=landscape/.test(u))
                return route.fulfill({ status: 200, contentType: "image/svg+xml", body: svg(320, 180) });
            return route.fallback();
        });
        const box = await page.evaluate(async () => {
            const img = [...document.querySelectorAll("img.preview-image[data-rbhl-gallery]")].find(
                (i) =>
                    i.getAttribute("data-thumb-state") === "loaded" && Number(i.getAttribute("data-rbhl-gallery")) >= 3
            );
            if (!img) return null;
            img.id = "flicker-under-test";
            // same gallery, but with the real images' aspect ratios: poster portrait, screenshots landscape
            img.__rbhlGallery = img.__rbhlGallery.map((u, k) => u + (k === 0 ? "?shape=portrait" : "?shape=landscape"));
            img.src = img.__rbhlGallery[0];
            await new Promise((r) => (img.complete ? r() : (img.onload = r)));
            img.onload = null;
            img.scrollIntoView({ block: "center" });
            const r = img.getBoundingClientRect();
            return { x: r.left, y: r.top, w: r.width, h: r.height, n: img.__rbhlGallery.length };
        });
        assert.ok(box, "no thumbnail with a >= 3 image gallery on /movies/");
        assert.ok(box.h > box.w, "poster should render portrait: " + JSON.stringify(box));
        await page.waitForTimeout(150);
        await page.evaluate(() => {
            window.__srcChanges = 0;
            new MutationObserver((ms) => (window.__srcChanges += ms.length)).observe(
                document.getElementById("flicker-under-test"),
                { attributes: true, attributeFilter: ["src"] }
            );
        });
        // cursor on the lower part of the poster, in the band of the last screenshot
        const x = box.x + box.w * 0.9;
        const y = box.y + box.h * 0.85;
        await page.mouse.move(x, y, { steps: 2 });
        await page.waitForTimeout(100);
        // the user keeps the cursor (almost) still: a few 1px jiggles in the same band
        for (let k = 0; k < 6; k++) {
            await page.mouse.move(x + (k % 2 ? -1 : 1), y);
            await page.waitForTimeout(60);
        }
        const st = await page.evaluate(() => ({
            changes: window.__srcChanges,
            src: document.getElementById("flicker-under-test").getAttribute("src"),
        }));
        // one swap to the screenshot is expected; more means it keeps snapping back to the poster
        assert.ok(st.changes <= 2, `img src flipped ${st.changes} times while the cursor stayed put (now ${st.src})`);
        assert.match(st.src, /shape=landscape/, "cursor is in a screenshot band but the poster is shown: " + st.src);
    } finally {
        await context.close();
    }
});
