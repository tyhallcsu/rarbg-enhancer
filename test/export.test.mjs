// Export-visible-results serializers (issue #24).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { startServer } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@export-begin");
const b = src.indexOf("// @@export-end");
assert.ok(a > -1 && b > a, "export markers present");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src.slice(a, b) + "\nthis.api={toExportJson,toExportCsv,toExportText,csvEscape,EXPORT_FIELDS};", ctx);
const api = ctx.api;

const rows = [
    {
        title: 'Fake "Movie", 2020\nline2',
        pageUrl: "https://x.test/torrent/a.html",
        magnet: "magnet:?xt=urn:btih:AAA",
        category: "Movies",
        size: "1.5 GB",
        seeders: 12,
        leechers: "3",
        uploader: "fake",
    },
    { title: "Bare", pageUrl: "https://x.test/torrent/b.html", seeders: NaN, leechers: null },
];

test("csvEscape quotes commas, quotes, newlines", () => {
    assert.equal(api.csvEscape("plain"), "plain");
    assert.equal(api.csvEscape("a,b"), '"a,b"');
    assert.equal(api.csvEscape('say "hi"'), '"say ""hi"""');
    assert.equal(api.csvEscape("a\nb"), '"a\nb"');
});

test("JSON is valid, has every field, missing -> empty string", () => {
    const out = JSON.parse(api.toExportJson(rows));
    assert.equal(out.length, 2);
    assert.deepEqual(Object.keys(out[1]), Array.from(api.EXPORT_FIELDS));
    assert.equal(out[1].magnet, "");
    assert.equal(out[1].seeders, "");
    assert.equal(out[0].seeders, "12");
    assert.equal(out[0].title, 'Fake "Movie", 2020 line2');
});

test("CSV has header, CRLF, consistent column counts", () => {
    const csv = api.toExportCsv(rows);
    assert.ok(csv.startsWith("title,pageUrl,magnet,torrent,category,size,seeders,leechers,uploader\r\n"));
    assert.ok(csv.includes('"Fake ""Movie"", 2020 line2"'));
    assert.equal(csv.trimEnd().split("\r\n").length, 3);
    assert.ok(csv.includes("Bare,https://x.test/torrent/b.html,,,,,,,"));
});

test("clipboard text is one concise line per row, magnet preferred", () => {
    const lines = api.toExportText(rows).split("\n");
    assert.equal(lines.length, 2);
    assert.equal(lines[0], 'Fake "Movie", 2020 line2 | 1.5 GB | S:12 L:3 | magnet:?xt=urn:btih:AAA');
    assert.equal(lines[1], "Bare |  | S: L: | https://x.test/torrent/b.html");
});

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

// Browser regressions folded in from the PR #100 review (formerly test/review-pr100*.test.mjs).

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
