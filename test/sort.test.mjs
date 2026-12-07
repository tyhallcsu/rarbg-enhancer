// Client-side column sort (#9): pure comparators plus a browser check on the live fixtures.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { startServer } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@sort-begin");
const b = src.indexOf("// @@sort-end");
assert.ok(a > -1 && b > a, "sort markers present");
const ctx = { Intl };
vm.createContext(ctx);
vm.runInContext(
    src.slice(a, b) + "\nthis.api={parseSizeBytes,parseAddedTime,parseCount,sortKey,compareSortKeys,sortEntries};",
    ctx
);
const { parseSizeBytes, parseAddedTime, parseCount, sortKey, compareSortKeys, sortEntries } = ctx.api;

test("size parser: units to bytes", () => {
    assert.equal(parseSizeBytes("1 KB"), 1024);
    assert.equal(parseSizeBytes("643.3 MB"), 643.3 * 1024 ** 2);
    assert.equal(parseSizeBytes("2 TB"), 2 * 1024 ** 4);
    assert.equal(parseSizeBytes("512 B"), 512);
    assert.equal(parseSizeBytes("1,5 GiB"), 1.5 * 1024 ** 3);
    assert.ok(Number.isNaN(parseSizeBytes("")));
    assert.ok(Number.isNaN(parseSizeBytes("n/a")));
});

test("size parser: 1.5 GB > 900 MB > 999 KB", () => {
    assert.ok(parseSizeBytes("1.5 GB") > parseSizeBytes("900 MB"));
    assert.ok(parseSizeBytes("900 MB") > parseSizeBytes("999 KB"));
    assert.ok(parseSizeBytes("1 TB") > parseSizeBytes("1000 GB"));
});

test("date parser reads the timestamp even after the relative-time suffix is added", () => {
    const t = parseAddedTime("2026-12-06 14:41:20<br>\n5&nbsp;hours ago");
    assert.equal(t, Date.UTC(2026, 11, 6, 14, 41, 20));
    assert.ok(parseAddedTime("2026-12-06 14:41:21") > t);
    assert.ok(Number.isNaN(parseAddedTime("yesterday")));
});

test("count parser", () => {
    assert.equal(parseCount(" 1,234 "), 1234);
    assert.equal(parseCount("0"), 0);
    assert.ok(Number.isNaN(parseCount("-")));
});

test("comparators: numeric, locale text, missing values last in both directions", () => {
    const sizes = ["900 MB", "1.5 GB", "", "700 KB", "2 GB"];
    const entries = sizes.map((t, index) => ({ t, key: sortKey("size", t), index }));
    assert.deepEqual(
        sortEntries(entries, "asc").map((e) => e.t),
        ["700 KB", "900 MB", "1.5 GB", "2 GB", ""]
    );
    assert.deepEqual(
        sortEntries(entries, "desc").map((e) => e.t),
        ["2 GB", "1.5 GB", "900 MB", "700 KB", ""]
    );
    const titles = ["beta", "Alpha", "alpha 10", "alpha 9"].map((t, index) => ({ t, key: sortKey("title", t), index }));
    assert.deepEqual(
        sortEntries(titles, "asc").map((e) => e.t),
        ["Alpha", "alpha 9", "alpha 10", "beta"]
    );
    assert.equal(compareSortKeys(5, 10, "desc") > 0, true);
});

test("sort is stable for equal keys", () => {
    const e = [3, 1, 3, 1].map((n, index) => ({ key: n, index }));
    assert.deepEqual(
        sortEntries(e, "desc").map((x) => x.index),
        [0, 2, 1, 3]
    );
});

// ---- browser: sorts loaded rows in place and keeps the sort after infinite scroll ----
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

function columnValues(page, label) {
    return page.evaluate((label) => {
        const tds = Array.from(document.querySelectorAll("table.lista2t tr > td.header6"));
        const h = tds.find((td) => td.textContent.replace(/[▲▼⇅]/g, "").trim() === label);
        const col = Array.from(h.parentElement.children).indexOf(h);
        return Array.from(document.querySelectorAll(".lista2t > tbody > tr.lista2")).map((r) =>
            r.cells[col] ? r.cells[col].textContent.trim() : ""
        );
    }, label);
}

test("clicking Size sorts loaded rows by bytes and toggles direction; header row stays first", async () => {
    const { page, context, errors } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", {
        serverOrigin: server.origin,
    });
    try {
        const btn = page.locator('.rb-sort-btn[data-rb-sort="Size"]');
        assert.equal(await btn.count(), 1, "Size sort control present");
        const serverLinks = await page.locator("table.lista2t td.header6 a.anal").count();
        assert.ok(serverLinks > 0, "server sort links kept");
        await btn.click();
        await page.waitForTimeout(150);
        let vals = (await columnValues(page, "Size")).map((t) => parseSizeBytes(t));
        assert.ok(vals.length > 5);
        for (let i = 1; i < vals.length; i++) assert.ok(vals[i - 1] >= vals[i], `desc at ${i}`);
        await btn.click();
        await page.waitForTimeout(150);
        vals = (await columnValues(page, "Size")).map((t) => parseSizeBytes(t));
        for (let i = 1; i < vals.length; i++) assert.ok(vals[i - 1] <= vals[i], `asc at ${i}`);
        const firstIsHeader = await page.evaluate(
            () => !!document.querySelector(".lista2t > tbody > tr:first-child > td.header6")
        );
        assert.ok(firstIsHeader, "header row still first");
        assert.equal(await page.evaluate(() => window.__rbsort.state.dir), "asc");

        // Seeders, then infinite scroll: appended rows join the sorted order
        await page.locator('.rb-sort-btn[data-rb-sort="S."]').click();
        const before = (await columnValues(page, "S.")).length;
        for (let i = 0; i < 6; i++) {
            await page.evaluate(() => {
                window.scrollTo(0, document.documentElement.scrollHeight);
                window.dispatchEvent(new Event("scroll"));
            });
            await page.waitForTimeout(400);
        }
        await page.waitForTimeout(300);
        const seeds = (await columnValues(page, "S.")).map((t) => parseCount(t));
        assert.ok(seeds.length > before, `rows appended (${before} -> ${seeds.length})`);
        for (let i = 1; i < seeds.length; i++) assert.ok(seeds[i - 1] >= seeds[i], `seeders desc at ${i}`);
        assert.deepEqual(errors, []);
    } finally {
        await context.close();
    }
});

// Folded in from the PR #100 review (formerly test/review-pr100.test.mjs).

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
