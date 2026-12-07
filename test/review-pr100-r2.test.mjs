// Review round 2 repro for PR #100 (v6.5.0). Each test fails while its defect exists.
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


test("D3 (#17 x #22): typing in the modal's spam-keywords field must not fire H/M/J/K shortcuts", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", { serverOrigin: server.origin });
    try {
        await page.waitForSelector(".lista2t tr.lista2");
        await page.evaluate(() => window.__rbhlPanel.open());
        const hideBefore = await page.evaluate(() => window.__rbhl.settings.hideBelow);
        const input = page.locator("#rbhl-spamKeywords");
        await input.click();
        await page.keyboard.type("hdcam");
        assert.equal(await input.inputValue(), "hdcam", "characters typed into the field were swallowed");
        assert.equal(await page.evaluate(() => window.__rbhlPanel.isOpen()), true, "typing 'm' closed the panel");
        assert.equal(await page.evaluate(() => window.__rbhl.settings.hideBelow), hideBefore, "typing 'h' toggled hide-below");
    } finally {
        await context.close();
    }
});

test("D4 (#24 x #18): export of visible rows must skip ignored (hidden) rows", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", { serverOrigin: server.origin });
    try {
        await page.waitForSelector(".lista2t tr.lista2 .rb-seen-ctl");
        const title = await page.evaluate(() => {
            const row = document.querySelector(".lista2t > tbody > tr.lista2");
            const a = row.querySelector('a[href*="/torrent/"][title]');
            row.querySelector('.rb-seen-ctl[data-s="i"]').click();
            return a.getAttribute("title");
        });
        const hidden = await page.evaluate(
            (t) => [...document.querySelectorAll(".lista2t tr.lista2")].find((r) => r.querySelector(`a[title="${t}"]`)).getClientRects().length === 0,
            title
        );
        assert.ok(hidden, "precondition: ignored row is hidden");
        const recs = JSON.parse(await page.evaluate(() => window.__rbhlPanel.exportVisible("json")));
        assert.ok(!recs.some((r) => r.title === title), "ignored (hidden) row was exported as visible");
    } finally {
        await context.close();
    }
});
