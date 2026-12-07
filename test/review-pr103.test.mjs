// Review repro for PR #103 (multi-criteria filter panel, #8). Each test fails while its defect exists.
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

async function appendNextPage(page) {
    const r = await page.evaluate(
        () =>
            new Promise((resolve) => {
                const inf = window.__infScroll;
                if (!inf) return resolve({ error: "no __infScroll" });
                const timer = setTimeout(() => resolve({ error: "append timed out" }), 15000);
                inf.once("append", () =>
                    requestAnimationFrame(() =>
                        requestAnimationFrame(() =>
                            setTimeout(() => {
                                clearTimeout(timer);
                                resolve({});
                            }, 0)
                        )
                    )
                );
                inf.loadNextPage();
            })
    );
    assert.ok(!r.error, r.error);
}

test("D1 (#8): title regex filters must read the real title on appended rows (default thumbnailLink)", async () => {
    // default settings: thumbnailLink = "torrentPageLink", so each appended row's thumbnail cell holds an
    // <a href=".../torrent/..."> with only an <img> inside, placed BEFORE the title link
    const { page, context, errors } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", {
        serverOrigin: server.origin,
        gmPreset: { rbhl_autoScrollAssist: false },
    });
    try {
        await page.waitForSelector(".lista2t tr.lista2");
        await page.waitForTimeout(800);
        await appendNextPage(page);
        await page.waitForTimeout(500);
        // "." matches every non-empty title: no row may be hidden
        await page.evaluate(() => window.__rbhlPanel.setFilterState({ include: "." }));
        const s = await page.evaluate(() => {
            const rows = [...document.querySelectorAll(".lista2t > tbody > tr.lista2")];
            return {
                total: rows.length,
                filtered: rows
                    .filter((r) => r.getAttribute("data-rb-filtered") === "1")
                    .map((r) => r.querySelector('a[href^="/torrent/"][title]').getAttribute("title")),
            };
        });
        assert.equal(s.total, 16, "precondition: page 2 appended");
        assert.deepEqual(s.filtered, [], "rows whose title matches the include regex were hidden");
        assert.deepEqual(errors, []);
    } finally {
        await context.close();
    }
});
