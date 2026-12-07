// Review round 3 repro for PR #100 (v6.5.0). Each test fails while its defect exists.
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

test("D7 (#19 x #18): Copy all visible magnets must skip rows hidden by the ignore list", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", { serverOrigin: server.origin });
    try {
        await page.waitForSelector(".lista2t tr.lista2 a.torrent-ml");
        await page.waitForSelector(".lista2t tr.lista2 .rb-seen-ctl");
        await page.evaluate(() => {
            window.__copied = null;
            navigator.clipboard.writeText = (t) => ((window.__copied = t), Promise.resolve());
            // each detail page "resolves" to a magnet that names its URL
            window.fetch = (u) =>
                Promise.resolve({ text: () => Promise.resolve('<a href="magnet:?xt=urn:btih:' + encodeURIComponent(String(u)) + '">m</a>') });
            // ignore the first row (#18): hidden via the stylesheet rule
            document.querySelector('.lista2t > tbody > tr.lista2 .rb-seen-ctl[data-s="i"]').click();
        });
        const hidden = await page.evaluate(() =>
            [...document.querySelectorAll(".lista2t > tbody > tr.lista2")]
                .filter((r) => r.getClientRects().length === 0)
                .map((r) => r.querySelector("a.torrent-ml[data-href]"))
                .filter(Boolean)
                .map((a) => encodeURIComponent(a.getAttribute("data-href")))
        );
        assert.ok(hidden.length > 0, "precondition: an ignored row is hidden");
        await page.locator("a.torrent-mc-all").first().click();
        await page.waitForFunction(() => window.__copied !== null, null, { timeout: 5000 });
        const copied = await page.evaluate(() => window.__copied);
        const leaked = hidden.filter((h) => copied.includes(h));
        assert.deepEqual(leaked, [], "magnet of an ignored (hidden) row was copied as visible");
    } finally {
        await context.close();
    }
});
