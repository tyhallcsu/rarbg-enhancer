// Regression for PR #100 review D8: the #19 copy-magnet helper anchors
// (a.torrent-mc / a.torrent-mc-all) carry a title tooltip ("Copy magnet link").
// The search filter must not treat that tooltip as a searchable torrent title.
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

async function search(page, q) {
    await page.evaluate((q) => {
        const box = document.querySelector("#searchinput");
        box.value = q;
        box.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true }));
    }, q);
}

test("D8 (#19): copy-magnet tooltip is not a searchable title", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", { serverOrigin: server.origin });
    try {
        await page.waitForSelector(".lista2t tr.lista2 a.torrent-mc[title]");
        // target row: real title anchor contains neither "link" nor "magnet"; add a fake
        // helper anchor too so the row is guaranteed to carry the tooltip.
        const info = await page.evaluate(() => {
            const rows = [...document.querySelectorAll(".lista2t > tbody > tr.lista2")];
            const idx = rows.findIndex((r) => {
                const t = r.querySelector('a[title][href^="/torrent/"]');
                return t && !/link|magnet/i.test(t.title + " " + t.textContent);
            });
            const row = rows[idx];
            const extra = document.createElement("a");
            extra.className = "torrent-mc";
            extra.href = "javascript:void(0);";
            extra.title = "Copy magnet link";
            extra.textContent = "M";
            row.lastElementChild.appendChild(extra);
            const t = row.querySelector('a[title][href^="/torrent/"]');
            const word = (t.title.match(/[A-Za-z]{4,}/) || [])[0];
            return { idx, word };
        });
        assert.ok(info.idx > -1, "precondition: a row whose real title lacks link/magnet");
        assert.ok(info.word, "precondition: a word from the real title");
        const visible = (i) =>
            page.evaluate((i) => {
                const r = document.querySelectorAll(".lista2t > tbody > tr.lista2")[i];
                return r.style.display !== "none";
            }, i);

        await search(page, "-link");
        assert.equal(await visible(info.idx), true, "-link hid a row whose real title has no 'link'");

        // hide the row via its own title, then a tooltip-only word must not re-show it
        await search(page, "-" + info.word);
        assert.equal(await visible(info.idx), false, "precondition: row hidden by its own title word");
        await search(page, "magnet");
        assert.equal(await visible(info.idx), false, "'magnet' (tooltip-only word) re-showed a non-matching row");
    } finally {
        await context.close();
    }
});
