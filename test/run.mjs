#!/usr/bin/env node
// Fixture-based regression harness for rarbg-enhancer.user.js.
//
//   npm test            known-bug tests run as TODO: failures are printed but the run exits 0
//   npm run test:strict known-bug tests are normal tests: any failure exits non-zero
//                       (same as: EXPECT_FAIL=0 node test/run.mjs)
//
// Tests tagged knownBug("X", ...) currently fail on main because of the bug
// letter from the 2026-12-06 review; "[guards bug X]" tests failed before X was
// fixed and now pass (A/B fixed by #76; all of c1-c4 failed on v6.2.8):
//   A  setThumbnail: onLoad (capital L) never fires, no onerror fallback
//   B  extractThumbnailSrc: fixed-offset slicing of onmouseover -> garbage src
//   C  infinite scroll: next-page selectors computed once from page 1
//   D  infinite scroll 'append' handler: hardcoded columnCells[1] / blind header removal
// When a fix lands, its test starts passing; drop the knownBug wrapper then.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startServer } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, BROKEN_THUMB_URL_PART } from "./harness/loader.mjs";
import { LAST_PAGE, ROWS_PER_PAGE } from "./fixtures/build-fixtures.mjs";

const STRICT = process.argv.includes("--strict") || process.env.EXPECT_FAIL === "0";

/** Register a test that is expected to fail on main because of bug `letter`. */
function knownBug(letter, name, fn) {
    const title = `${name} [bug ${letter}]`;
    if (STRICT) return test(title, fn);
    return test(title, { todo: `known bug ${letter} on main; run npm run test:strict to enforce` }, fn);
}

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

async function open(path = "/torrents.php") {
    server.requests.length = 0;
    const session = await openWithUserscript(browser, server.origin + path);
    return session;
}

const listRequests = () => server.requests.filter((r) => r.startsWith("/torrents.php"));

/** Scroll to the bottom until no new list page has been requested for a while. */
async function scrollToEnd(page, { maxRounds = 25, settleRounds = 4 } = {}) {
    let stable = 0;
    let last = -1;
    for (let i = 0; i < maxRounds && stable < settleRounds; i++) {
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await page.waitForTimeout(500);
        const n = listRequests().length;
        stable = n === last ? stable + 1 : 0;
        last = n;
    }
    // let the last append's MutationObserver work finish
    await page.waitForTimeout(500);
}

const torrentHrefs = (page) =>
    page.evaluate(() =>
        [...document.querySelectorAll('tr.lista2 a[title][href^="/torrent/"]')].map((a) => a.getAttribute("href"))
    );

/** Snapshot of every row's thumbnail <img>. */
const thumbnails = (page) =>
    page.evaluate(() =>
        [...document.querySelectorAll("tr.lista2")].map((row) => {
            const a = row.querySelector('a[title][href^="/torrent/"]');
            const img = row.querySelector("img.preview-image");
            return {
                href: a && a.getAttribute("href"),
                hasImg: !!img,
                srcAttr: img ? img.getAttribute("src") : null,
                src: img ? img.src : null,
                complete: img ? img.complete : false,
                naturalWidth: img ? img.naturalWidth : 0,
            };
        })
    );

function isWellFormedImageUrl(s) {
    if (!s) return false;
    try {
        const u = new URL(s); // no base: relative garbage throws
        if (u.protocol === "data:") return /^data:image\//.test(s);
        return (u.protocol === "http:" || u.protocol === "https:") && !!u.hostname;
    } catch {
        return false;
    }
}

// ---------------------------------------------------------------- (a) init

test("(a) list page loads and the userscript initializes without uncaught errors", async () => {
    const { page, context, errors } = await open();
    try {
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
        const state = await page.evaluate(() => ({
            rows: document.querySelectorAll("tr.lista2").length,
            infScroll: !!window.__infScroll,
            settingsTab: !!document.querySelector("#settingsTab"),
            thumbHeader: !!document.querySelector("#Thumbnails-head"),
            mlHeader: !!document.querySelector('[id^="MLDL"]'),
        }));
        assert.equal(state.rows, ROWS_PER_PAGE);
        assert.ok(state.infScroll, "InfiniteScroll instance not exposed on window.__infScroll");
        assert.ok(state.settingsTab, "#settingsTab not injected");
        assert.ok(state.thumbHeader, "Thumbnails column header missing");
        assert.ok(state.mlHeader, "ML DL column header missing");
    } finally {
        await context.close();
    }
});

// ---------------------------------------------------------- (b) pagination

test("(b1) scrolling appends page 2, 3, ... in order with no duplicate torrents", async () => {
    const { page, context, errors } = await open();
    try {
        await scrollToEnd(page);
        const pages = listRequests()
            .map((r) => Number(new URL(r, "http://x").searchParams.get("page") || 1))
            .filter((p) => p <= LAST_PAGE);
        assert.deepEqual(pages, [1, 2, 3, 4].slice(0, LAST_PAGE), "list pages requested out of order / repeated");

        const hrefs = await torrentHrefs(page);
        const dupes = hrefs.filter((h, i) => hrefs.indexOf(h) !== i);
        assert.deepEqual(dupes, [], "duplicate torrent rows");
        const expected = [];
        for (let p = 1; p <= LAST_PAGE; p++)
            for (let i = 1; i <= ROWS_PER_PAGE; i++) expected.push(`/torrent/p${p}r${String(i).padStart(2, "0")}`);
        assert.deepEqual(hrefs, expected, "rows missing or out of page order");
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

// The last page has no "next page" link, but the page-1 derived selector
// "#pager_links > a:nth-child(2)" still matches its "1" link, so
// InfiniteScroll's checkLastPage never fires and it requests page LAST+1.
knownBug("C", "(b2) infinite scroll stops on the last page (never requests a page past it)", async () => {
    const { page, context } = await open();
    try {
        await scrollToEnd(page);
        const beyond = listRequests().filter(
            (r) => Number(new URL(r, "http://x").searchParams.get("page") || 1) > LAST_PAGE
        );
        assert.deepEqual(beyond, [], "requested pages beyond the last page");
    } finally {
        await context.close();
    }
});

test("(b3) starting on a middle page continues from that page and stops at the last [guards bug C]", async () => {
    const { page, context } = await open("/torrents.php?page=3");
    try {
        await scrollToEnd(page);
        assert.deepEqual(listRequests(), ["/torrents.php?page=3", "/torrents.php?page=4"]);
    } finally {
        await context.close();
    }
});

// Guard for bug D: appended rows must keep the same column layout as page 1
// (one header row; File / ML DL / Thumbnails cells line up with their headers).
test("(b4) appended rows keep column alignment and only one header row [guards bug D]", async () => {
    const { page, context } = await open();
    try {
        await scrollToEnd(page);
        const r = await page.evaluate(() => {
            const tbodies = [...document.querySelectorAll(".lista2t > tbody")];
            const header = tbodies[0].rows[0];
            const titles = [...header.cells].map((c) => c.innerText.trim().split(/\s/)[0]);
            const fileIdx = titles.indexOf("File");
            const mlIdx = titles.findIndex((t) => t.startsWith("ML"));
            const thumbIdx = titles.findIndex((t) => t.startsWith("Thumbnails"));
            const bad = [];
            for (const row of document.querySelectorAll("tr.lista2")) {
                const id = row.querySelector('a[href^="/torrent/"][title]').getAttribute("href");
                if (row.cells.length !== header.cells.length) bad.push(`${id}: ${row.cells.length} cells`);
                else if (!row.cells[fileIdx].querySelector('a[href^="/torrent/"][title]'))
                    bad.push(`${id}: File column misaligned`);
                else if (!row.cells[mlIdx].querySelector("a.torrent-ml")) bad.push(`${id}: ML DL column misaligned`);
                else if (!row.cells[thumbIdx].querySelector("img.preview-image"))
                    bad.push(`${id}: Thumbnails column misaligned`);
            }
            const headerRows = document.querySelectorAll(".lista2t tr:not(.lista2)").length;
            return { tbodies: tbodies.length, headerRows, bad };
        });
        assert.deepEqual(r.bad, []);
        assert.equal(r.headerRows, 1, "extra header rows left behind by appends");
    } finally {
        await context.close();
    }
});

// ---------------------------------------------------------- (c) thumbnails

test("(c0) every row gets an img.preview-image", async () => {
    const { page, context } = await open();
    try {
        await scrollToEnd(page);
        const missing = (await thumbnails(page)).filter((t) => !t.hasImg).map((t) => t.href);
        assert.deepEqual(missing, []);
    } finally {
        await context.close();
    }
});

// p1r02 / p2r05 use a double-quoted src (no backslash escapes): v6.2.8's fixed
// offsets chopped "h" and "g" -> "ttps://dyncdn.me/.../poster_opt.jp".
// p1r03 has no onmouseover at all -> v6.2.8 left src="".
test("(c1) every thumbnail src is a well-formed absolute URL (incl. appended pages) [guards bug B]", async () => {
    const { page, context } = await open();
    try {
        await scrollToEnd(page);
        const bad = (await thumbnails(page))
            .filter((t) => !isWellFormedImageUrl(t.srcAttr))
            .map((t) => `${t.href}: ${JSON.stringify(t.srcAttr)}`);
        assert.deepEqual(bad, []);
    } finally {
        await context.close();
    }
});

test("(c2) double-quoted onmouseover src still yields the real thumbnail [guards bug B]", async () => {
    const { page, context } = await open();
    try {
        const t = (await thumbnails(page)).find((x) => x.href === "/torrent/p1r02");
        assert.match(String(t.srcAttr), /^https:\/\/dyncdn\.me\/mimages\/1002\/(over|poster)_opt\.jpg$/);
    } finally {
        await context.close();
    }
});

test("(c3) row without onmouseover falls back to a loadable icon [guards bug B]", async () => {
    const { page, context } = await open();
    try {
        await page.waitForTimeout(1000);
        const t = (await thumbnails(page)).find((x) => x.href === "/torrent/p1r03");
        assert.ok(isWellFormedImageUrl(t.srcAttr), `src=${JSON.stringify(t.srcAttr)}`);
        assert.ok(t.complete && t.naturalWidth > 0, "fallback icon did not load");
    } finally {
        await context.close();
    }
});

test("(c4) broken thumbnail URL (404) falls back to a loadable icon [guards bug A]", async () => {
    const { page, context } = await open();
    try {
        let t;
        for (let i = 0; i < 10; i++) {
            await page.waitForTimeout(300);
            t = (await thumbnails(page)).find((x) => x.href === "/torrent/p1r04");
            if (t.complete && t.naturalWidth > 0 && !String(t.src).includes(BROKEN_THUMB_URL_PART)) break;
        }
        assert.ok(!String(t.src).includes(BROKEN_THUMB_URL_PART), `still pointing at broken URL: ${t.src}`);
        assert.ok(t.complete && t.naturalWidth > 0, "fallback icon did not load");
    } finally {
        await context.close();
    }
});

test("(c5) well-formed thumbnails on page 1 actually load", async () => {
    const { page, context } = await open();
    try {
        await page.waitForTimeout(1000);
        const special = ["/torrent/p1r02", "/torrent/p1r03", "/torrent/p1r04"];
        const notLoaded = (await thumbnails(page))
            .filter((t) => !special.includes(t.href))
            .filter((t) => !(t.complete && t.naturalWidth > 0))
            .map((t) => `${t.href}: ${t.src}`);
        assert.deepEqual(notLoaded, []);
    } finally {
        await context.close();
    }
});
