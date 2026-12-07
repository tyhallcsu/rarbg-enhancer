// Review round 2 repro for PR #111 (per-category default presets, #25). Fails while the defect exists.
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
    presets: [{ id: "psmall", name: "Small files", filters: { maxSize: "5 GB" }, created: 1 }],
};
const NO_AUTOLOAD = { rbhl_autoScrollAssist: false };
const open = (path, gmPreset) => openWithUserscript(browser, SITE_ORIGIN + path, { serverOrigin: server.origin, gmPreset });
const gmStore = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__GM_STORE__)));
// GM storage is shared by every tab of the script: copy another tab's writes into this tab's store
const syncStore = (page, store) =>
    page.evaluate((s) => {
        const st = window.__GM_STORE__;
        Object.keys(st).forEach((k) => delete st[k]);
        Object.assign(st, s);
    }, store);

// D3: two tabs. Tab A opens mapped /movies/ (preset applied, user's filters parked in rbhl_catPresetBase).
// Tab B opens an unmapped listing, which restores the user's filters and clears the base. Back in tab A
// the user tweaks a filter (a per-category manual override): catPresetTrack sees no base and returns,
// so the movies-only override is written as the user's global filters, and their own filters are gone.
test("(D3) a manual override in a mapped-category tab does not destroy the user's own filters when another tab is open", async () => {
    const mine = { v: 1, minSeeders: 3, exclude: "CAM" };
    const gm = { ...NO_AUTOLOAD, rbhl_presets: PRESETS, rbhl_filters: mine, rbhl_catPresets: { v: 1, map: { movies: "psmall" } } };
    const a = await open("/movies/", gm);
    let b;
    let c;
    try {
        assert.equal((await gmStore(a.page)).rbhl_filters.maxSize, "5 GB", "precondition: preset applied in tab A");
        b = await open("/torrents/2/", await gmStore(a.page));
        assert.equal((await gmStore(b.page)).rbhl_filters.minSeeders, 3, "precondition: tab B shows the user's filters");
        await syncStore(a.page, await gmStore(b.page));
        // tab A: the user widens the size limit by hand on /movies/
        await a.page.evaluate(() => window.__rbhlPanel.open());
        await a.page.locator('#rbhl-host input[data-fkey="maxSize"]').fill("9999 GB");
        // a later tab on an unmapped listing must show the user's own filters, not the movies override
        c = await open("/torrents/2/", await gmStore(a.page));
        const s = await gmStore(c.page);
        const f = s.rbhl_filters;
        assert.equal(f.maxSize || "", "", "movies override leaked onto /torrents/2/: " + JSON.stringify(f));
        assert.equal(f.minSeeders, 3, "user's own filters lost: " + JSON.stringify(f));
        assert.equal(f.exclude, "CAM", "user's own filters lost: " + JSON.stringify(f));
    } finally {
        await a.context.close();
        if (b) await b.context.close();
        if (c) await c.context.close();
    }
});
