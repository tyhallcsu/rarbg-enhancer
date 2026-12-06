#!/usr/bin/env node
// Regression harness for rarbg-enhancer.user.js against REAL rargb.to markup
// (test/fixtures/live, captured 2026-12-06; see test/fixtures/live/README.md).
//
//   npm test            known-bug tests run as TODO: failures are printed but the run exits 0
//   npm run test:strict known-bug tests are normal tests: any failure exits non-zero
//                       (same as: EXPECT_FAIL=0 node test/run.mjs)
//
// knownBug("X", ...) tests fail on main (v6.3.0) because of a bug observed live on 2026-12-06:
//   L1/L2  list rows carry no thumbnail data; the fallback icon is on the dead dyncdn.me CDN
//   L3     the thumbnail lives on the same-origin detail page (img.descrimg) and is never fetched
//   L4     /torrents.php pager links /torrents.php/N/ return a 0-row "Index page"
//   L5     a 0-row page is treated as "End of results"
//   L6     modal badge hardcoded to v6.2.7
// When a fix lands, its test starts passing; drop the knownBug wrapper then.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { startServer, NONE_ID, BROKEN_IMG_ID } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

const STRICT = process.argv.includes("--strict") || process.env.EXPECT_FAIL === "0";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const liveDir = join(root, "test", "fixtures", "live");
const VERSION = /^\/\/\s*@version\s+(\S+)/m.exec(readFileSync(join(root, "rarbg-enhancer.user.js"), "utf8"))[1];

/** Register a test that is expected to fail on main because of bug `letter`. */
function knownBug(letter, name, fn) {
    const title = `${name} [bug ${letter}]`;
    if (STRICT) return test(title, fn);
    return test(title, { todo: `known bug ${letter} on main; run npm run test:strict to enforce` }, fn);
}

/** torrent hrefs of the tr.lista2 rows in a live fixture file, in order */
function fixtureRowHrefs(file) {
    return readFileSync(join(liveDir, file), "utf8")
        .split('<tr class="lista2">')
        .slice(1)
        .map((chunk) => /href="(\/torrent\/[^"]+\.html)"/.exec(chunk)[1]);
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

async function open(path) {
    server.requests.length = 0;
    return openWithUserscript(browser, SITE_ORIGIN + path, { serverOrigin: server.origin });
}

/** list-page requests (everything except detail pages and static assets) */
const listRequests = () => server.requests.filter((r) => !r.startsWith("/torrent/") && !r.startsWith("/static/"));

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

/**
 * Scroll every unsettled thumbnail into view until each img.preview-image has
 * data-thumb-state loaded|none|error, or the timeout passes.
 */
async function settleThumbnails(page, timeoutMs = 15000) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
        const pending = await page.evaluate(() => {
            const imgs = [...document.querySelectorAll("img.preview-image")];
            const open = imgs.filter(
                (img) => !/^(loaded|none|error)$/.test(img.getAttribute("data-thumb-state") || "")
            );
            for (const img of open) (img.closest("tr") || img).scrollIntoView({ block: "center" });
            return imgs.length === 0 ? -1 : open.length;
        });
        if (pending === 0) break;
        await page.waitForTimeout(300);
    }
    await page.waitForTimeout(300);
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
                state: img ? img.getAttribute("data-thumb-state") : null,
                complete: img ? img.complete : false,
                naturalWidth: img ? img.naturalWidth : 0,
            };
        })
    );

const statusText = (page) =>
    page.evaluate(() => ({
        end: document.body.innerText.includes("End of results"),
        loadMore: !!document.querySelector(".rb-load-more") || /Load more/.test(document.body.innerText),
        noResults: /returned no results/.test(document.body.innerText),
    }));

// ---------------------------------------------------------------- init

test("(a) /movies/ loads and the userscript initializes without uncaught errors", async () => {
    const { page, context, errors } = await open("/movies/");
    try {
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
        const state = await page.evaluate(() => ({
            rows: document.querySelectorAll("tr.lista2").length,
            infScroll: !!window.__infScroll,
            settingsTab: !!document.querySelector("#settingsTab"),
            thumbHeader: !!document.querySelector("#Thumbnails-head"),
            mlHeader: !!document.querySelector('[id^="MLDL"]'),
        }));
        assert.equal(state.rows, 8);
        assert.ok(state.infScroll, "InfiniteScroll instance not exposed on window.__infScroll");
        assert.ok(state.settingsTab, "#settingsTab not injected");
        assert.ok(state.thumbHeader, "Thumbnails column header missing");
        assert.ok(state.mlHeader, "ML DL column header missing");
    } finally {
        await context.close();
    }
});

test("(c0) every /movies/ row gets an img.preview-image", async () => {
    const { page, context } = await open("/movies/");
    try {
        const missing = (await thumbnails(page)).filter((t) => !t.hasImg).map((t) => t.href);
        assert.deepEqual(missing, []);
    } finally {
        await context.close();
    }
});

// ---------------------------------------------------------- thumbnails (live L1-L3)

knownBug("L1/L2", "(t1) /movies/: no broken thumbnail images; icon fallbacks are data: URLs", async () => {
    const { page, context } = await open("/movies/");
    try {
        await settleThumbnails(page);
        const thumbs = await thumbnails(page);
        const broken = thumbs.filter((t) => t.hasImg && t.complete && t.naturalWidth === 0);
        assert.deepEqual(
            broken.map((t) => `${t.href}: ${t.src}`),
            [],
            "img.preview-image with complete && naturalWidth === 0"
        );
        const remoteIcons = thumbs
            .filter((t) => t.hasImg && t.state !== "loaded")
            .filter((t) => !String(t.srcAttr).startsWith("data:"))
            .map((t) => `${t.href} [${t.state}]: ${t.srcAttr}`);
        assert.deepEqual(remoteIcons, [], "icon fallback not a data: URL");
    } finally {
        await context.close();
    }
});

knownBug("L3", "(t2) at least 6 of the 8 /movies/ rows show the detail-page image", async () => {
    const { page, context } = await open("/movies/");
    try {
        await settleThumbnails(page);
        const firstPage = new Set(fixtureRowHrefs("rargb-movies-p1.html"));
        const rows = (await thumbnails(page)).filter((t) => firstPage.has(t.href));
        assert.equal(rows.length, 8);
        const loaded = rows.filter((t) => {
            if (!(t.complete && t.naturalWidth > 0) || !t.src) return false;
            const u = new URL(t.src);
            return u.protocol !== "data:" && u.hostname !== "rargb.to";
        });
        assert.ok(
            loaded.length >= 6,
            `only ${loaded.length}/8 loaded:\n` + rows.map((t) => `${t.href} [${t.state}] ${t.src}`).join("\n")
        );
        // the "none" and "broken image" rows end on the icon, not on a detail image
        for (const id of [NONE_ID, BROKEN_IMG_ID]) {
            const t = rows.find((r) => r.href.endsWith(`-${id}.html`));
            assert.ok(t && String(t.srcAttr).startsWith("data:"), `${id}: expected icon, got ${t && t.srcAttr}`);
        }
    } finally {
        await context.close();
    }
});

// ---------------------------------------------------------- pagination (live L4/L5)

knownBug("L4", "(t3) /torrents.php: scrolling appends /torrents/2/ (8 -> 16 rows), no End of results", async () => {
    const { page, context } = await open("/torrents.php");
    try {
        assert.equal((await torrentHrefs(page)).length, 8);
        await scrollToEnd(page);
        const hrefs = await torrentHrefs(page);
        const expected = [
            ...fixtureRowHrefs("rargb-torrents-php-p1.html"),
            ...fixtureRowHrefs("rargb-torrents-p2.html"),
        ];
        assert.deepEqual(hrefs.slice(0, 16), expected, `requests: ${listRequests().join(", ")}`);
        assert.equal(hrefs.length, 16);
        assert.equal((await statusText(page)).end, false, "'End of results' shown after page 1");
    } finally {
        await context.close();
    }
});

test("(t4) /movies/: appends /movies/2/ then /movies/3/, no dupes, 1 header row, End of results", async () => {
    const { page, context, errors } = await open("/movies/");
    try {
        await scrollToEnd(page);
        assert.deepEqual(listRequests(), ["/movies/", "/movies/2/", "/movies/3/"]);
        const hrefs = await torrentHrefs(page);
        const dupes = hrefs.filter((h, i) => hrefs.indexOf(h) !== i);
        assert.deepEqual(dupes, [], "duplicate torrent rows");
        assert.equal(hrefs.length, 24);
        assert.deepEqual(hrefs.slice(0, 16), [
            ...fixtureRowHrefs("rargb-movies-p1.html"),
            ...fixtureRowHrefs("rargb-movies-p2.html"),
        ]);
        const headerRows = await page.evaluate(() => document.querySelectorAll(".lista2t tr:not(.lista2)").length);
        assert.equal(headerRows, 1, "extra header rows left behind by appends");
        assert.equal((await statusText(page)).end, true, "'End of results' missing after the last page");
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

test("(t4b) starting on /movies/2/ continues to /movies/3/ and stops", async () => {
    const { page, context } = await open("/movies/2/");
    try {
        await scrollToEnd(page);
        assert.deepEqual(listRequests(), ["/movies/2/", "/movies/3/"]);
    } finally {
        await context.close();
    }
});

test("(t4c) appended rows keep column alignment", async () => {
    const { page, context } = await open("/movies/");
    try {
        await scrollToEnd(page);
        const bad = await page.evaluate(() => {
            const header = document.querySelector(".lista2t > tbody").rows[0];
            const titles = [...header.cells].map((c) => c.innerText.trim().split(/\s/)[0]);
            const fileIdx = titles.indexOf("File");
            const mlIdx = titles.findIndex((t) => t.startsWith("ML"));
            const thumbIdx = titles.findIndex((t) => t.startsWith("Thumbnails"));
            const out = [];
            for (const row of document.querySelectorAll("tr.lista2")) {
                const id = row.querySelector('a[href^="/torrent/"][title]').getAttribute("href");
                if (row.cells.length !== header.cells.length) out.push(`${id}: ${row.cells.length} cells`);
                else if (!row.cells[fileIdx].querySelector('a[href^="/torrent/"][title]'))
                    out.push(`${id}: File column misaligned`);
                else if (!row.cells[mlIdx].querySelector("a.torrent-ml")) out.push(`${id}: ML DL column misaligned`);
                else if (!row.cells[thumbIdx].querySelector("img.preview-image"))
                    out.push(`${id}: Thumbnails column misaligned`);
            }
            return out;
        });
        assert.deepEqual(bad, []);
    } finally {
        await context.close();
    }
});

knownBug("L5", "(t5) a page that returns 0 rows offers Load more, never End of results", async () => {
    const { page, context } = await open("/tv/");
    try {
        let s;
        for (let i = 0; i < 12; i++) {
            await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
            await page.waitForTimeout(500);
            s = await statusText(page);
            if (s.end || s.loadMore || s.noResults) break;
        }
        await page.waitForTimeout(1500);
        s = await statusText(page);
        assert.ok(listRequests().includes("/tv/2/"), `empty page never requested: ${listRequests().join(", ")}`);
        assert.equal(s.end, false, "'End of results' shown for a 0-row page");
        assert.ok(s.loadMore || s.noResults, "no 'Load more' / 'returned no results' after a 0-row page");
    } finally {
        await context.close();
    }
});

// ---------------------------------------------------------- modal (live L6)

knownBug("L6", "(t6) modal badge shows the @version from the userscript header", async () => {
    const { page, context } = await open("/movies/");
    try {
        const badge = await page.evaluate(() => {
            if (window.__rbhlPanel) window.__rbhlPanel.open();
            for (const el of document.querySelectorAll("*")) {
                const b = el.shadowRoot && el.shadowRoot.querySelector("#rbhl-title .badge");
                if (b) return b.textContent.trim();
            }
            const b = document.querySelector("#rbhl-title .badge");
            return b ? b.textContent.trim() : null;
        });
        assert.equal(badge, "v" + VERSION);
    } finally {
        await context.close();
    }
});
