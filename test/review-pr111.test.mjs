// Review repro for PR #111 (per-category default presets, #25). Each test fails while its defect exists.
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

const PRESETS = {
    v: 1,
    presets: [
        { id: "psmall", name: "Small files", filters: { maxSize: "5 GB" }, created: 1 },
        { id: "phd", name: "HD only", filters: { include: "1080p" }, created: 2 },
    ],
};
const NO_AUTOLOAD = { rbhl_autoScrollAssist: false };
const open = (path, gmPreset, beforeInject) =>
    openWithUserscript(browser, SITE_ORIGIN + path, { serverOrigin: server.origin, gmPreset, beforeInject });
const gmStore = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__GM_STORE__)));
const session = (page) => page.evaluate(() => sessionStorage.getItem("rbhl_catPresetSession"));
const stored = (page) => page.evaluate(() => window.__GM_STORE__.rbhl_filters || null);

// D1: auto-apply overwrites the ONE global rbhl_filters value, so the user's own filters are
// destroyed by merely visiting a mapped category page, and the category's preset leaks onto every
// other page (unmapped categories, non-category listings) in later tab sessions.
test("(D1) visiting a mapped category does not replace the user's own filters on other pages", async () => {
    const mine = { v: 1, minSeeders: 3, exclude: "CAM" };
    const gm = { ...NO_AUTOLOAD, rbhl_presets: PRESETS, rbhl_filters: mine, rbhl_catPresets: { v: 1, map: { movies: "psmall" } } };
    let { page, context } = await open("/movies/", gm);
    let after1;
    try {
        assert.equal((await stored(page)).maxSize, "5 GB", "precondition: preset auto-applied on /movies/");
        after1 = await gmStore(page);
    } finally {
        await context.close();
    }
    // a later tab (fresh sessionStorage), an unmapped, non-category listing
    ({ page, context } = await open("/torrents/2/", after1));
    try {
        const s = await stored(page);
        assert.equal(s.maxSize || "", "", "movies preset leaked onto /torrents/2/: " + JSON.stringify(s));
        assert.equal(s.minSeeders, 3, "user's own filters lost: " + JSON.stringify(s));
        assert.equal(s.exclude, "CAM", "user's own filters lost: " + JSON.stringify(s));
    } finally {
        await context.close();
    }
});

// D2: "Manual changes can override the category preset for the current session" — but a manual
// edit on /movies/ is wiped as soon as the user visits another mapped category in the same tab;
// returning to /movies/ shows the OTHER category's preset (ov[movies] blocks re-applying anything).
test("(D2) a manual override on /movies/ survives a visit to /tv/ in the same tab session", async () => {
    const gm = { ...NO_AUTOLOAD, rbhl_presets: PRESETS, rbhl_catPresets: { v: 1, map: { movies: "psmall", tv: "phd" } } };
    let { page, context } = await open("/movies/", gm);
    let g, ss;
    try {
        assert.equal((await stored(page)).maxSize, "5 GB");
        await page.evaluate(() => window.__rbhlPanel.open());
        await page.locator('#rbhl-host input[data-fkey="maxSize"]').fill("9999 GB");
        assert.equal((await stored(page)).maxSize, "9999 GB", "precondition: manual edit stored");
        g = await gmStore(page);
        ss = await session(page);
    } finally {
        await context.close();
    }
    const seed = (v) => (p) => p.evaluate((x) => sessionStorage.setItem("rbhl_catPresetSession", x), v);
    ({ page, context } = await open("/tv/", g, seed(ss)));
    try {
        assert.equal((await stored(page)).include, "1080p", "precondition: TV preset applied on /tv/");
        g = await gmStore(page);
        ss = await session(page);
    } finally {
        await context.close();
    }
    ({ page, context } = await open("/movies/", g, seed(ss)));
    try {
        const s = await stored(page);
        assert.equal(s.maxSize, "9999 GB", "manual movies override lost after visiting /tv/: " + JSON.stringify(s));
        assert.equal(s.include || "", "", "TV preset leaked onto overridden /movies/: " + JSON.stringify(s));
    } finally {
        await context.close();
    }
});
