// Reviewer proofs for PR #93, round 2. Each test fails while its defect exists.
//   node --test --test-name-pattern=D3 test/review93-r2.test.mjs
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startServer } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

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

// real-world shapes: a tmdb/thetvdb poster is portrait (2:3), screenshots are landscape (16:9)
const svg = (w, h) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#2a7ab0"/></svg>`;

test("D3 Thumbnails column: scrubbing a portrait poster onto a landscape screenshot does not flicker in a leave/enter loop", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", {
        serverOrigin: server.origin,
    });
    try {
        await settle(page);
        await page.route("**/*", (route) => {
            const u = route.request().url();
            if (/[?&]shape=portrait/.test(u)) return route.fulfill({ status: 200, contentType: "image/svg+xml", body: svg(200, 300) });
            if (/[?&]shape=landscape/.test(u)) return route.fulfill({ status: 200, contentType: "image/svg+xml", body: svg(320, 180) });
            return route.fallback();
        });
        const box = await page.evaluate(async () => {
            const img = [...document.querySelectorAll("img.preview-image[data-rbhl-gallery]")].find(
                (i) => i.getAttribute("data-thumb-state") === "loaded" && Number(i.getAttribute("data-rbhl-gallery")) >= 3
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
