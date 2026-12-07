// Review repro for PR #107 (counts summary bar #11 / FAB tail #45). Each test fails while its defect exists.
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

const settle = (page) =>
    page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0)))));

// D1: rows hidden by the filter panel (#8, data-rb-filtered) are still counted as "visible"
test("(D1) filter-panel hidden rows are excluded from the summary bar's visible count", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/perf/", { serverOrigin: server.origin });
    try {
        await settle(page);
        await page.evaluate(() => window.__rbhlPanel.setFilterState({ maxSize: "5 GB" }));
        await settle(page);
        const r = await page.evaluate(() => {
            const rows = [...document.querySelectorAll(".lista2t > tbody > tr.lista2")];
            const bar = document.getElementById("rbhl-summary");
            return {
                filtered: rows.filter((x) => x.dataset.rbFiltered === "1").length,
                shown: rows.filter((x) => getComputedStyle(x).display !== "none").length,
                barVisible: bar ? Number(bar.getAttribute("data-visible")) : null,
                text: bar ? bar.textContent : null,
            };
        });
        assert.ok(r.filtered > 0, "fixture: the size filter hides some rows " + JSON.stringify(r));
        assert.equal(r.barVisible, r.shown, "summary 'visible' should equal rows actually shown: " + JSON.stringify(r));
    } finally {
        await context.close();
    }
});
