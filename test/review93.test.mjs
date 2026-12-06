// Reviewer proofs for PR #93 (hover gallery). Each test fails while its defect exists.
//   node --test --test-name-pattern=D1 test/review93.test.mjs
//   node --test --test-name-pattern=D2 test/review93.test.mjs
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startServer } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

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

test("D1 description image: clicking after scrubbing opens the image being shown, not image 0", async () => {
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

test("D2 torrents cached by v6.3.x ([url, ts]) still get a multi-image hover gallery", async () => {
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
