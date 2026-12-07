// Review repro for PR #100 (v6.5.0). Each test fails while its defect exists.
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

// The fixture's header sort links have empty hrefs; give them real-looking ones so the
// highlighter can find the seeder column (as on the live site).
const realHeaderLinks = (pg) =>
    pg.evaluate(() => {
        for (const a of document.querySelectorAll(".lista2t td.header6 a.anal")) {
            const t = a.textContent.trim();
            if (t === "S.") a.setAttribute("href", "/movies/?order=seeders&by=DESC");
            if (t === "L.") a.setAttribute("href", "/movies/?order=leechers&by=DESC");
            if (t === "Size") a.setAttribute("href", "/movies/?order=size&by=DESC");
        }
    });

test("D1 (#24): export maps category/size/seeders/leechers/uploader to the right columns", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", { serverOrigin: server.origin });
    try {
        await page.waitForSelector(".lista2t tr.lista2");
        const expected = await page.evaluate(() => {
            const hdr = [...document.querySelectorAll("table.lista2t tr > td.header6")].map((t) => t.textContent.replace(/[▲▼⇅]/g, "").trim());
            const idx = (l) => hdr.findIndex((h) => h === l);
            const r = document.querySelector(".lista2t > tbody > tr.lista2");
            const c = (i) => r.cells[i].textContent.replace(/\s+/g, " ").trim();
            return { category: c(idx("Category")), size: c(idx("Size")), seeders: c(idx("S.")), leechers: c(idx("L.")), uploader: c(idx("Uploader")) };
        });
        const recs = JSON.parse(await page.evaluate(() => window.__rbhlPanel.exportVisible("json")));
        assert.ok(recs.length > 0);
        const got = { category: recs[0].category, size: recs[0].size, seeders: recs[0].seeders, leechers: recs[0].leechers, uploader: recs[0].uploader };
        assert.deepEqual(got, expected);
    } finally {
        await context.close();
    }
});

test("D2 (#9 x #22): sorting must not duplicate anti-spam badges on moved rows", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", {
        serverOrigin: server.origin,
        gmPreset: { rbhl_spamKeywords: "1080p" }, // makes some fixture rows score 25 -> badge
        beforeInject: realHeaderLinks,
    });
    try {
        await page.waitForSelector(".lista2t tr.lista2");
        await page.waitForTimeout(500);
        const maxBadges = () =>
            page.evaluate(() => Math.max(...[...document.querySelectorAll(".lista2t > tbody > tr.lista2")].map((r) => r.querySelectorAll(".rb-spam-badge").length)));
        assert.equal(await maxBadges(), 1, "precondition: badges present once");
        for (const l of ["Size", "Size", "S.", "File"]) {
            await page.locator(`.rb-sort-btn[data-rb-sort="${l}"]`).click();
            await page.waitForTimeout(400);
        }
        assert.equal(await maxBadges(), 1, "a row carries more than one spam badge after sorting");
    } finally {
        await context.close();
    }
});
