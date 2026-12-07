#!/usr/bin/env node
// Regression harness for rarbg-enhancer.user.js against REAL rargb.to markup
// (test/fixtures/live, captured 2026-12-06; see test/fixtures/live/README.md).
//
//   npm test            runs all tests; any failure exits non-zero
//   npm run test:strict same as npm test (kept for CI scripts that pass --strict)
//
// Former known-bug tests (L1-L6) were fixed in v6.3.1 and are now ordinary tests.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { startServer, NONE_ID, BROKEN_IMG_ID } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const liveDir = join(root, "test", "fixtures", "live");
const VERSION = /^\/\/\s*@version\s+(\S+)/m.exec(readFileSync(join(root, "rarbg-enhancer.user.js"), "utf8"))[1];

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

async function open(path, { gmPreset = {}, beforeInject } = {}) {
    server.requests.length = 0;
    return openWithUserscript(browser, SITE_ORIGIN + path, { serverOrigin: server.origin, gmPreset, beforeInject });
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

test("(t1) /movies/: no broken thumbnail images; icon fallbacks are data: URLs", async () => {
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

test("(t2) at least 6 of the 8 /movies/ rows show the detail-page image", async () => {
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

test("(t3) /torrents.php: scrolling appends /torrents/2/ (8 -> 16 rows), no End of results", async () => {
    // fresh profile (no stored GM_config): "block XXX" defaults to off, so the fixture's two XXX (cat_new4) rows stay
    const { page, context } = await open("/torrents.php");
    try {
        assert.equal((await torrentHrefs(page)).length, 8);
        const xxx = await page.evaluate(() => document.querySelectorAll('img[src*="cat_new4"]').length);
        assert.ok(xxx >= 2, `XXX rows removed on a fresh profile (found ${xxx})`);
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

test("(t5) a page that returns 0 rows offers Load more, never End of results", async () => {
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

test("(t6) modal badge shows the @version from the userscript header", async () => {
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

// ---------------------------------------------------------- hover gallery (v6.4)

/**
 * Settle /movies/ thumbnails, then pick the first row whose detail page gave >= 2 images
 * (even ids serve rargb-detail-poster.html: a thetvdb banner + 3 lookmyimg .th.png shots).
 * The harness PNG is 4x6, so the img is enlarged to 200x120 to give the scrub bands room.
 * Returns the img's viewport box and its gallery size.
 */
async function galleryThumb(page) {
    await settleThumbnails(page);
    const box = await page.evaluate(() => {
        const img = [...document.querySelectorAll("img.preview-image[data-rbhl-gallery]")].find(
            (i) => i.getAttribute("data-thumb-state") === "loaded" && Number(i.getAttribute("data-rbhl-gallery")) >= 2
        );
        if (!img) return null;
        img.id = "hover-under-test";
        img.style.width = "200px";
        img.style.height = "120px";
        img.style.maxWidth = "none";
        img.style.maxHeight = "none";
        img.scrollIntoView({ block: "center" });
        const r = img.getBoundingClientRect();
        return { x: r.left, y: r.top, w: r.width, h: r.height, n: Number(img.getAttribute("data-rbhl-gallery")) };
    });
    // the scroll above fires "scroll" (hides any preview); let it pass before hovering
    await page.waitForTimeout(100);
    return box;
}

const hoverSrc = (page) => page.evaluate(() => document.getElementById("hover-under-test").getAttribute("src"));
const previewState = (page) =>
    page.evaluate(() => {
        const box = document.getElementById("rbhl-hover-preview");
        if (!box) return { exists: false, visible: false };
        const r = box.getBoundingClientRect();
        const img = box.querySelector("img");
        return {
            exists: true,
            visible: getComputedStyle(box).display !== "none" && r.width > 0 && r.height > 0,
            rect: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
            vw: document.documentElement.clientWidth,
            vh: document.documentElement.clientHeight,
            src: img ? img.getAttribute("src") : null,
            state: box.getAttribute("data-state"),
            pointerEvents: getComputedStyle(box).pointerEvents,
        };
    });

test("(h1) scrubbing: 10% and 90% across a multi-image thumbnail show different images", async () => {
    const { page, context, errors } = await open("/movies/");
    try {
        const box = await galleryThumb(page);
        assert.ok(box, "no thumbnail with a >= 2 image gallery on /movies/");
        const y = box.y + box.h / 2;
        await page.mouse.move(box.x + box.w * 0.1, y, { steps: 2 });
        await page.waitForTimeout(80);
        const left = await hoverSrc(page);
        await page.mouse.move(box.x + box.w * 0.9, y, { steps: 4 });
        await page.waitForTimeout(80);
        const right = await hoverSrc(page);
        assert.notEqual(left, right, `same src at 10% and 90%: ${left}`);
        assert.match(
            right,
            /^https:\/\/lookmyimg\.com\/.+\.th\.png$/,
            "90% should show the last screenshot's small url"
        );
        const bar = await page.evaluate(() => {
            const b = document.getElementById("rbhl-scrub-bar");
            return (
                b && {
                    shown: getComputedStyle(b).display !== "none",
                    n: b.children.length,
                    on: [...b.children].findIndex((s) => s.classList.contains("on")),
                }
            );
        });
        assert.deepEqual(bar, { shown: true, n: box.n, on: box.n - 1 });
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

test("(h2) after 300 ms hover a full-res preview is visible inside the viewport", async () => {
    const { page, context } = await open("/movies/");
    try {
        const box = await galleryThumb(page);
        assert.ok(box, "no thumbnail with a >= 2 image gallery on /movies/");
        await page.mouse.move(box.x + box.w * 0.9, box.y + box.h / 2, { steps: 3 });
        await page.waitForTimeout(300);
        const small = await hoverSrc(page);
        // wait for the full-res swap (the stub host answers instantly)
        let p = await previewState(page);
        for (let i = 0; i < 20 && p.state !== "full"; i++) {
            await page.waitForTimeout(50);
            p = await previewState(page);
        }
        assert.ok(p.visible, "preview not visible: " + JSON.stringify(p));
        assert.equal(p.pointerEvents, "none");
        assert.ok(
            p.rect.left >= 0 && p.rect.top >= 0 && p.rect.right <= p.vw && p.rect.bottom <= p.vh,
            "preview outside the viewport: " + JSON.stringify(p)
        );
        assert.equal(p.state, "full");
        assert.equal(p.src, small.replace(/\.th\.png$/, ".png"), "preview should show the derived full-res url");
    } finally {
        await context.close();
    }
});

test("(h3) mouseleave restores image 0 and hides the preview", async () => {
    const { page, context } = await open("/movies/");
    try {
        const box = await galleryThumb(page);
        assert.ok(box, "no thumbnail with a >= 2 image gallery on /movies/");
        const original = await hoverSrc(page);
        const y = box.y + box.h / 2;
        await page.mouse.move(box.x + box.w * 0.9, y, { steps: 3 });
        await page.waitForTimeout(300);
        assert.notEqual(await hoverSrc(page), original, "scrub did not change the image");
        assert.ok((await previewState(page)).visible, "preview not shown before leaving");
        // leave to the left, outside the thumbnail
        await page.mouse.move(Math.max(1, box.x - 150), y, { steps: 3 });
        await page.waitForTimeout(100);
        assert.equal(await hoverSrc(page), original);
        assert.equal((await previewState(page)).visible, false, "preview still visible after mouseleave");
        const barShown = await page.evaluate(() => {
            const b = document.getElementById("rbhl-scrub-bar");
            return !!b && getComputedStyle(b).display !== "none";
        });
        assert.equal(barShown, false, "scrub bar still visible after mouseleave");
    } finally {
        await context.close();
    }
});

// ---------------------------------------------------------- auto-scroll assist (hide below threshold)

// Every /movies/ fixture row has < 300 seeders, so this threshold hides all of them:
// the results table collapses to its header and nothing new appears without a load.
const HIDE_ALL = { rbhl_hideBelow: true, rbhl_threshold: 100000, rbhl_autoScrollAssist: true };

/**
 * The captured fixture's "S." header link has href="" (as served on 2026-12-06), so the
 * highlighter's seeder-column lookup (a[href*="seeders"]) finds nothing and hides no rows.
 * The 2026-12-06 live report had rows hidden, i.e. a seeders sort link was present there;
 * give the S. header that link so these tests exercise the hide-below path.
 */
const seedersSortLink = (page) =>
    page.evaluate(() => {
        for (const a of document.querySelectorAll(".lista2t a.anal")) {
            if (a.textContent.trim() === "S.") a.setAttribute("href", "/movies/?order=seeders&by=DESC");
        }
    });

/** Poll (no scrolling) until `cond()` is true or the timeout passes. */
async function waitFor(page, cond, timeoutMs = 10000) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
        if (await cond()) return true;
        await page.waitForTimeout(200);
    }
    return cond();
}

const autoState = (page) =>
    page.evaluate(() => {
        const capped = document.querySelector(".rb-autoload-capped");
        return {
            rows: document.querySelectorAll(".lista2t > tbody > tr.lista2").length,
            hidden: document.querySelectorAll('.lista2t > tbody > tr.lista2[data-rb-below="1"]').length,
            scrollY: window.scrollY,
            end: !!document.querySelector(".rb-end-of-results"),
            capped: capped ? capped.textContent.trim() : null,
        };
    });

test("(s1) hide-below hides every row: pages 2 and 3 auto-load without scrolling, then it stops", async () => {
    const { page, context, errors } = await open("/movies/", { gmPreset: HIDE_ALL, beforeInject: seedersSortLink });
    try {
        const reached = await waitFor(page, async () => (await autoState(page)).end);
        assert.ok(reached, `End of results never shown; requests: ${listRequests().join(", ")}`);
        // nothing more may be requested after the last page
        await page.waitForTimeout(2500);
        assert.deepEqual(listRequests(), ["/movies/", "/movies/2/", "/movies/3/"]);
        const s = await autoState(page);
        assert.equal(s.rows, 24);
        assert.equal(s.hidden, 24);
        assert.equal(s.scrollY, 0, "test must not scroll");
        assert.equal(s.capped, null, "cap notice shown although the last page was reached");
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

test("(s2) auto-load cap: stops after rbhl_autoLoadMax loads, shows count + Load more, which resumes", async () => {
    const { page, context, errors } = await open("/movies/", {
        gmPreset: { ...HIDE_ALL, rbhl_autoLoadMax: 1 },
        beforeInject: seedersSortLink,
    });
    try {
        const capped = await waitFor(page, async () => (await autoState(page)).capped !== null);
        assert.ok(capped, `cap notice never shown; requests: ${listRequests().join(", ")}`);
        await page.waitForTimeout(2000);
        assert.deepEqual(listRequests(), ["/movies/", "/movies/2/"], "loaded past the cap");
        let s = await autoState(page);
        assert.equal(s.capped, "16 of 16 rows hidden below 100000 seeders \u2014 Load more");
        assert.equal(s.end, false);
        await page.click(".rb-autoload-capped a");
        const reached = await waitFor(page, async () => (await autoState(page)).end);
        assert.ok(reached, `End of results never shown after Load more; requests: ${listRequests().join(", ")}`);
        await page.waitForTimeout(2000);
        assert.deepEqual(listRequests(), ["/movies/", "/movies/2/", "/movies/3/"]);
        s = await autoState(page);
        assert.equal(s.rows, 24);
        assert.equal(s.capped, null, "cap notice still shown at the end");
        assert.equal(s.scrollY, 0, "test must not scroll");
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

// ---------------------------------------------------------- performance (page appends at 1,000+ rows)

/**
 * Load /perf/ (24 rows a page, 60 pages) with hide-below on, then call loadNextPage() once per
 * page, waiting for each append to finish (two frames after the 'append' event, so the
 * observer and highlighter passes are included). Returns per-append times and long tasks.
 */
async function perfRun(page, lastPage) {
    await page.evaluate(() => {
        window.__perfLong = [];
        new PerformanceObserver((list) => {
            for (const e of list.getEntries()) window.__perfLong.push(Math.round(e.duration));
        }).observe({ type: "longtask" });
    });
    const appendMs = {};
    for (let n = 2; n <= lastPage; n++) {
        const r = await page.evaluate(
            () =>
                new Promise((resolve) => {
                    const inf = window.__infScroll;
                    if (!inf) return resolve({ error: "no __infScroll" });
                    const t0 = performance.now();
                    const timer = setTimeout(() => resolve({ error: "append timed out" }), 15000);
                    inf.once("append", () =>
                        requestAnimationFrame(() =>
                            requestAnimationFrame(() =>
                                setTimeout(() => {
                                    clearTimeout(timer);
                                    resolve({
                                        ms: performance.now() - t0,
                                        rows: document.querySelectorAll(".lista2t > tbody > tr.lista2").length,
                                    });
                                }, 0)
                            )
                        )
                    );
                    inf.loadNextPage();
                })
        );
        assert.ok(!r.error, `page ${n}: ${r.error}`);
        appendMs[n] = r.ms;
        await page.waitForTimeout(30);
    }
    const longTasks = await page.evaluate(() => window.__perfLong.slice());
    return { appendMs, longTasks };
}

test("(p1) perf: 60 pages / 1,440 rows, no long task > 250 ms, late appends <= 2x early appends", async () => {
    const { page, context, errors } = await open("/perf/", {
        gmPreset: { rbhl_hideBelow: true, rbhl_threshold: 100, rbhl_autoScrollAssist: false },
    });
    try {
        const { appendMs, longTasks } = await perfRun(page, 60);
        const state = await page.evaluate(() => ({
            rows: document.querySelectorAll(".lista2t > tbody > tr.lista2").length,
            hidden: document.querySelectorAll('.lista2t > tbody > tr.lista2[data-rb-below="1"]').length,
            hl: document.querySelectorAll('.lista2t > tbody > tr.lista2[data-rb-hl="1"]').length,
            thumbs: document.querySelectorAll(".lista2t > tbody > tr.lista2 img.preview-image").length,
            dlml: document.querySelectorAll(".lista2t > tbody > tr.lista2 a.torrent-ml").length,
        }));
        const avg = (ns) => ns.reduce((s, n) => s + appendMs[n], 0) / ns.length;
        const early = avg([2, 3, 4, 5, 6]);
        const late = avg([56, 57, 58, 59, 60]);
        const maxLong = longTasks.length ? Math.max(...longTasks) : 0;
        const sumLong = longTasks.reduce((s, n) => s + n, 0);
        const fmt = (n) => n.toFixed(1);
        console.log(
            `[perf] rows=${state.rows} hl=${state.hl} hidden=${state.hidden} | append ms: p2-6 avg ${fmt(early)}, ` +
                `p25 ${fmt(appendMs[25])}, p50 ${fmt(appendMs[50])}, p56-60 avg ${fmt(late)} (x${fmt(late / early)}) | ` +
                `long tasks: ${longTasks.length}, total ${sumLong} ms, max ${maxLong} ms`
        );
        assert.equal(state.rows, 60 * 24);
        assert.equal(state.thumbs, state.rows, "every row has a thumbnail");
        assert.equal(state.dlml, state.rows, "every row has an ML link");
        assert.equal(state.hl + state.hidden, state.rows, "every row is highlighted or hidden at threshold 100");
        assert.ok(maxLong <= 250, `long task of ${maxLong} ms (all: ${longTasks.join(", ")})`);
        // the early average is floored at 100 ms (shared CI runners measured 105-131 ms late appends at 1,440 rows
        // with 0 long tasks, so a 50 ms floor failed on noise; the pre-6.4.2 bug was seconds per append): what still grows with the table is the browser's own
        // table layout/paint after each append (a few ms per 100 rows), which is noise next to a small baseline
        const base = Math.max(early, 100);
        assert.ok(late <= 2 * base, `late appends avg ${fmt(late)} ms > 2x early avg ${fmt(early)} ms (floor 100)`);
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

// ---------------------------------------------------------- appended pages get the same filtering as page 1

/** call loadNextPage() once and wait until the append (plus two frames) has settled */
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

/** GM_config keeps all its settings as one JSON string under its id */
const cfg = (settings) => ({ GM_config: JSON.stringify(settings) });

const rowTitles = (page) =>
    page.evaluate(() =>
        [...document.querySelectorAll(".lista2t > tbody > tr.lista2")].map((tr) => {
            const a = tr.querySelector('a[href^="/torrent/"][title]');
            return a ? a.getAttribute("title") : "";
        })
    );

test("(f1) deduplicateTorrents also removes duplicates that arrive on an appended page", async () => {
    // /movies/3/ repeats /movies/2/'s titles under new torrent ids
    const { page, context, errors } = await open("/movies/2/", { gmPreset: cfg({ deduplicateTorrents: true }) });
    try {
        const before = await rowTitles(page);
        assert.ok(before.length > 0, "page 2 has rows");
        await appendNextPage(page);
        await page.waitForTimeout(300);
        const after = await rowTitles(page);
        assert.equal(
            after.length,
            before.length,
            `appended duplicates must be removed (rows ${before.length} -> ${after.length})`
        );
        assert.equal(new Set(after).size, after.length, "no duplicate titles remain");
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

test("(f2) without deduplicateTorrents the same appended page keeps its rows (control)", async () => {
    const { page, context } = await open("/movies/2/", { gmPreset: cfg({ deduplicateTorrents: false }) });
    try {
        const before = (await rowTitles(page)).length;
        await appendNextPage(page);
        await page.waitForTimeout(300);
        assert.ok((await rowTitles(page)).length > before, "appended rows are kept");
    } finally {
        await context.close();
    }
});

test("(f3) a blocked category removes its rows on appended pages too", async () => {
    // every /movies/ row carries the Movies category icon
    const { page, context, errors } = await open("/movies/", { gmPreset: cfg({ "block Movies": true }) });
    try {
        assert.equal((await rowTitles(page)).length, 0, "page 1 movie rows removed");
        await appendNextPage(page);
        await page.waitForTimeout(300);
        assert.equal((await rowTitles(page)).length, 0, "appended page movie rows removed");
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

test("(f4) without the block the same appended page keeps its rows (control)", async () => {
    const { page, context } = await open("/movies/", { gmPreset: cfg({ "block Movies": false }) });
    try {
        const before = (await rowTitles(page)).length;
        assert.ok(before > 0);
        await appendNextPage(page);
        await page.waitForTimeout(300);
        assert.ok((await rowTitles(page)).length > before, "appended rows are kept");
    } finally {
        await context.close();
    }
});

// ---------------------------------------------------------- multi-criteria filter panel (#8)

/** visible / filtered / below / ignored rows, by title */
const filterState = (page) =>
    page.evaluate(() => {
        const rows = [...document.querySelectorAll(".lista2t > tbody > tr.lista2")];
        const title = (tr) => {
            const a = tr.querySelector('a[href^="/torrent/"][title]');
            return a ? a.getAttribute("title") : "";
        };
        return {
            total: rows.length,
            visible: rows.filter((r) => r.getClientRects().length > 0).map(title),
            filtered: rows.filter((r) => r.getAttribute("data-rb-filtered") === "1").map(title),
            filteredShown: rows.filter((r) => r.getAttribute("data-rb-filtered") === "1" && r.getClientRects().length > 0).length,
            below: rows.filter((r) => r.getAttribute("data-rb-below") === "1").map(title),
            ignored: rows.filter((r) => r.getAttribute("data-rb-ign") === "1").map(title),
            stored: window.__GM_STORE__.rbhl_filters,
            // the filters this page uses (#25: a category preset / per-tab override, else rbhl_filters)
            effective: window.__rbhl.filters.get(),
        };
    });
const setFilters = (page, obj) => page.evaluate((o) => window.__rbhlPanel.setFilterState(o), obj);
const NO_AUTOLOAD = { rbhl_autoScrollAssist: false };

test("(fl1) size filter via the panel API: persists, hides only matching rows, appended rows filtered by batch", async () => {
    const { page, context, errors } = await open("/movies/", { gmPreset: NO_AUTOLOAD, beforeInject: seedersSortLink });
    try {
        let s = await filterState(page);
        assert.equal(s.total, 8);
        assert.equal(s.visible.length, 8);
        const st = await setFilters(page, { maxSize: "5 GB" });
        assert.equal(st.v, 1);
        assert.equal(st.maxSize, "5 GB");
        s = await filterState(page);
        assert.equal(s.visible.length, 2, `visible: ${s.visible.join(" / ")}`);
        assert.ok(s.visible[0].startsWith("Dexter.Resurrection") && s.visible[1].startsWith("The.Gallerist"));
        assert.equal(s.filtered.length, 6);
        assert.equal(s.filteredShown, 0, "data-rb-filtered rows are display:none");
        assert.equal(s.stored.v, 1, "persisted under rbhl_filters as a versioned object");
        assert.equal(s.stored.maxSize, "5 GB");
        assert.deepEqual(await page.evaluate(() => window.__rbhlPanel.getFilterState().maxSize), "5 GB");
        await appendNextPage(page);
        await page.waitForTimeout(300);
        s = await filterState(page);
        assert.equal(s.total, 16);
        // page 2: only "Scene" (2.8 GB) and "Clayface" (1.4 GB) are <= 5 GB
        assert.equal(s.visible.filter((t) => /^Scene|^Clayface/.test(t)).length, 2, `visible: ${s.visible.join(" / ")}`);
        assert.equal(s.filtered.length, 6 + 6, "appended rows over 5 GB are filtered");
        // Sentinel: un-filter one already-loaded row by hand. An append that re-scanned the whole
        // table would re-hide it; per-batch filtering leaves it alone. (The first append above may
        // run one full pass: the seeder column moves once the enhancer injects its own columns.)
        await page.evaluate(() => {
            const r = document.querySelector('.lista2t tr.lista2[data-rb-filtered="1"]');
            r.removeAttribute("data-rb-filtered");
            r.setAttribute("data-sentinel", "1");
        });
        await appendNextPage(page);
        await page.waitForTimeout(300);
        s = await filterState(page);
        assert.equal(s.total, 24);
        const sentinelFiltered = await page.evaluate(
            () => document.querySelector('[data-sentinel="1"]').getAttribute("data-rb-filtered")
        );
        assert.equal(sentinelFiltered, null, "already-loaded rows were re-filtered on append (full re-scan)");
        // page 3 repeats page 2's releases: 2 more visible, 6 more filtered (+ the sentinel)
        assert.equal(s.visible.length, 2 + 2 + 2 + 1, `visible: ${s.visible.join(" / ")}`);
        assert.equal(s.filtered.length, 6 + 6 + 6 - 1);
        // Reset from the modal
        await page.evaluate(() => window.__rbhlPanel.open());
        await page.click('#rbhl-host button[data-action="filters-reset"]');
        s = await filterState(page);
        assert.equal(s.filtered.length, 0);
        assert.equal(s.visible.length, 24);
        assert.equal(s.stored.maxSize, "");
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

test("(fl2) title regex typed in the modal: invalid regex shows an inline error and is ignored", async () => {
    const { page, context, errors } = await open("/movies/", { gmPreset: NO_AUTOLOAD });
    try {
        await page.evaluate(() => window.__rbhlPanel.open());
        const input = page.locator('#rbhl-host input[data-fkey="include"]');
        await input.fill("([bad");
        const err = page.locator('#rbhl-host [data-role="ferr-include"]');
        assert.match(await err.textContent(), /^Invalid regex/);
        assert.equal(await err.isVisible(), true);
        assert.match((await input.getAttribute("class")) || "", /\bbad\b/);
        let s = await filterState(page);
        assert.equal(s.filtered.length, 0, "invalid regex must not filter");
        assert.equal(s.stored.include, "([bad", "the typed text is kept");
        await input.fill("upscaled");
        assert.equal(await err.textContent(), "");
        assert.doesNotMatch((await input.getAttribute("class")) || "", /\bbad\b/);
        s = await filterState(page);
        assert.equal(s.visible.length, 6, `visible: ${s.visible.join(" / ")}`);
        // exclude composes with include
        await page.locator('#rbhl-host input[data-fkey="exclude"]').fill("true lies|specialist");
        s = await filterState(page);
        assert.equal(s.visible.length, 4);
        // number inputs (seeders) too: every /movies/ row has 0 seeders
        await page.locator('#rbhl-host input[data-fkey="minSeeders"]').fill("1");
        s = await filterState(page);
        assert.equal(s.visible.length, 0);
        assert.match(await page.locator('#rbhl-host [data-role="f-status"]').textContent(), /^8 rows hidden by filters/);
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

test("(fl3) a filter that hides every row still auto-loads the next pages (ensureScrollable)", async () => {
    const { page, context, errors } = await open("/movies/", {
        gmPreset: { rbhl_autoScrollAssist: true, rbhl_hideBelow: false, rbhl_filters: { v: 1, minSeeders: 100000 } },
    });
    try {
        const reached = await waitFor(page, async () => (await autoState(page)).end);
        assert.ok(reached, `End of results never shown; requests: ${listRequests().join(", ")}`);
        await page.waitForTimeout(1500);
        assert.deepEqual(listRequests(), ["/movies/", "/movies/2/", "/movies/3/"]);
        const s = await filterState(page);
        assert.equal(s.total, 24);
        assert.equal(s.filtered.length, 24);
        assert.equal(s.below.length, 0, "filters never use hide-below's attribute");
        assert.equal(await page.evaluate(() => window.scrollY), 0, "test must not scroll");
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

test("(fl4) filters compose with hide-below and the ignore list; clearing filters leaves their rows hidden", async () => {
    const { page, context, errors } = await open("/movies/2/", {
        gmPreset: { ...NO_AUTOLOAD, rbhl_hideBelow: true, rbhl_threshold: 20 },
        beforeInject: seedersSortLink,
    });
    try {
        let s = await filterState(page);
        // below 20 seeders: The Comancheros (17), Sleeping Dogs (1), The Odyssey (0)
        assert.equal(s.below.length, 3, `below: ${s.below.join(" / ")}`);
        // ignore "Scene" through its row control
        await page.click('.lista2t tr.lista2 .rb-seen-ctl[data-s="i"] >> nth=0');
        s = await filterState(page);
        assert.equal(s.ignored.length, 1);
        await setFilters(page, { exclude: "upscaled" });
        s = await filterState(page);
        assert.deepEqual(
            s.visible.map((t) => t.slice(0, 8)),
            ["Clayface"],
            `visible: ${s.visible.join(" / ")}`
        );
        assert.equal(s.below.length, 3, "filters did not touch data-rb-below");
        assert.equal(s.ignored.length, 1, "filters did not touch data-rb-ign");
        await setFilters(page, {});
        s = await filterState(page);
        assert.equal(s.filtered.length, 0);
        assert.equal(s.below.length, 3);
        assert.equal(s.ignored.length, 1);
        assert.equal(s.visible.length, 8 - 3 - 1);
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

test("(fl5) category checkboxes come from the row icons; unticking hides that category; uploader allow list", async () => {
    const { page, context, errors } = await open("/torrents.php", { gmPreset: { ...NO_AUTOLOAD, ...cfg({ "block XXX": false }) } });
    try {
        await page.evaluate(() => window.__rbhlPanel.open());
        const ids = await page.$$eval('#rbhl-host input[data-fkey="cat"]', (els) => els.map((e) => e.getAttribute("data-cat")));
        assert.deepEqual(ids, ["4", "17", "18"]);
        await page.click('#rbhl-host input[data-cat="18"]');
        let s = await filterState(page);
        assert.equal(s.filtered.length, 5, `filtered: ${s.filtered.join(" / ")}`);
        assert.ok(s.filtered.every((t) => /MeGus/.test(t)));
        assert.deepEqual(s.stored.hideCats, ["18"]);
        assert.equal(await page.locator('#rbhl-host input[data-cat="18"]').isChecked(), false);
        await page.click('#rbhl-host input[data-cat="18"]');
        s = await filterState(page);
        assert.equal(s.filtered.length, 0);
        await page.locator('#rbhl-host input[data-fkey="uploaderAllow"]').fill("l33tmediax, NeoNoir");
        s = await filterState(page);
        assert.equal(s.visible.length, 6, `visible: ${s.visible.join(" / ")}`);
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

// ---------------------------------------------------------- saved filter presets (#10)

const presetNames = (page) =>
    page.$$eval('#rbhl-host [data-role="presets"] .prow', (rows) =>
        rows.map((r) => (r.querySelector(".pname") || { textContent: "" }).textContent)
    );

test("(pr1) presets in the modal: save, apply (existing + appended rows), rename (escaped), duplicate refused, delete", async () => {
    const { page, context, errors } = await open("/movies/", { gmPreset: NO_AUTOLOAD, beforeInject: seedersSortLink });
    try {
        await setFilters(page, { maxSize: "5 GB" });
        await page.evaluate(() => window.__rbhlPanel.open());
        const name = page.locator('#rbhl-host input[data-role="preset-name"]');
        await name.fill("  Small files  ");
        await page.click('#rbhl-host button[data-action="preset-save"]');
        assert.equal(await name.inputValue(), "", "name box cleared after save");
        assert.deepEqual(await presetNames(page), ["Small files"]);
        let stored = await page.evaluate(() => window.__GM_STORE__.rbhl_presets);
        assert.equal(stored.v, 1);
        assert.equal(stored.presets.length, 1);
        assert.equal(stored.presets[0].name, "Small files");
        assert.equal(stored.presets[0].filters.maxSize, "5 GB");
        assert.equal(typeof stored.presets[0].created, "number");
        assert.equal(await page.locator('#rbhl-host .prow.on').count(), 1, "matching preset marked");
        // duplicate (case-insensitive) is refused with an inline error; Enter saves
        await name.fill("SMALL FILES");
        await name.press("Enter");
        assert.match(await page.locator('#rbhl-host [data-role="preset-err"]').textContent(), /already exists/);
        assert.equal((await page.evaluate(() => window.__GM_STORE__.rbhl_presets)).presets.length, 1);
        // clear filters, then Apply brings them back immediately
        await page.click('#rbhl-host button[data-action="filters-reset"]');
        let s = await filterState(page);
        assert.equal(s.visible.length, 8);
        assert.equal(await page.locator('#rbhl-host .prow.on').count(), 0);
        await page.click('#rbhl-host button[data-action="preset-apply"]');
        s = await filterState(page);
        assert.equal(s.visible.length, 2, `visible: ${s.visible.join(" / ")}`);
        assert.equal(s.stored.maxSize, "5 GB", "applied preset persisted as the filter state");
        assert.equal(await page.locator('#rbhl-host input[data-fkey="maxSize"]').inputValue(), "5 GB", "inputs synced");
        assert.equal(await page.locator('#rbhl-host .prow.on').count(), 1);
        // appended rows follow the applied preset
        await appendNextPage(page);
        await page.waitForTimeout(300);
        s = await filterState(page);
        assert.equal(s.total, 16);
        assert.equal(s.filtered.length, 12, `filtered: ${s.filtered.length}`);
        // rename to markup: rendered as text, never parsed
        await page.click('#rbhl-host button[data-action="preset-rename"]');
        const ren = page.locator('#rbhl-host input[data-role="preset-rename"]');
        await ren.fill('<img src=x onerror=__pwned=1>Big');
        await page.click('#rbhl-host button[data-action="preset-rename-ok"]');
        assert.deepEqual(await presetNames(page), ['<img src=x onerror=__pwned=1>Big']);
        assert.equal(await page.locator('#rbhl-host [data-role="presets"] img').count(), 0);
        assert.equal(await page.evaluate(() => window.__pwned), undefined);
        // API used by #25
        const list = await page.evaluate(() => window.__rbhlPanel.listPresets());
        assert.equal(list.length, 1);
        await page.evaluate(() => window.__rbhlPanel.setFilterState(null));
        assert.equal((await filterState(page)).visible.length, 16);
        await page.evaluate((id) => window.__rbhlPanel.applyPreset(id), list[0].id);
        assert.equal((await filterState(page)).visible.length, 4);
        assert.equal(await page.evaluate(() => window.__rbhlPanel.applyPreset("nope")), null);
        // delete
        await page.click('#rbhl-host button[data-action="preset-delete"]');
        assert.deepEqual(await presetNames(page), []);
        stored = await page.evaluate(() => window.__GM_STORE__.rbhl_presets);
        assert.deepEqual(stored, { v: 1, presets: [] });
        assert.equal((await filterState(page)).visible.length, 4, "deleting a preset leaves the current filters alone");
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

test("(pr2) unknown / damaged preset stores never throw: inline notice, bad presets skipped, Reset presets", async () => {
    const future = { v: 2, presets: [{ id: "x", name: "From the future", filters: {} }] };
    let { page, context, errors } = await open("/movies/", { gmPreset: { ...NO_AUTOLOAD, rbhl_presets: future } });
    try {
        await page.evaluate(() => window.__rbhlPanel.open());
        const notice = page.locator('#rbhl-host [data-role="preset-notice"]');
        assert.equal(await notice.isVisible(), true);
        assert.match(await notice.textContent(), /unsupported version/);
        assert.deepEqual(await presetNames(page), []);
        // saving is refused until reset, so the unreadable store is not overwritten
        await page.locator('#rbhl-host input[data-role="preset-name"]').fill("Mine");
        await page.click('#rbhl-host button[data-action="preset-save"]');
        assert.match(await page.locator('#rbhl-host [data-role="preset-err"]').textContent(), /Reset presets first/);
        assert.deepEqual(await page.evaluate(() => window.__GM_STORE__.rbhl_presets), future);
        await page.click('#rbhl-host button[data-action="presets-reset"]');
        assert.equal(await notice.isVisible(), false);
        assert.deepEqual(await page.evaluate(() => window.__GM_STORE__.rbhl_presets), { v: 1, presets: [] });
        await page.click('#rbhl-host button[data-action="preset-save"]');
        assert.deepEqual(await presetNames(page), ["Mine"]);
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
    const mixed = {
        v: 1,
        presets: [null, { id: "good", name: "Big only", filters: { minSize: "5 GB" }, created: 1 }, { id: "bad", name: "" }],
    };
    ({ page, context, errors } = await open("/movies/", { gmPreset: { ...NO_AUTOLOAD, rbhl_presets: mixed } }));
    try {
        await page.evaluate(() => window.__rbhlPanel.open());
        const notice = page.locator('#rbhl-host [data-role="preset-notice"]');
        assert.equal(await notice.isVisible(), true);
        assert.match(await notice.textContent(), /^2 saved presets were unreadable and skipped/);
        assert.deepEqual(await presetNames(page), ["Big only"]);
        await page.click('#rbhl-host button[data-action="preset-apply"]');
        const s = await filterState(page);
        assert.equal(s.visible.length, 6, `visible: ${s.visible.join(" / ")}`);
        assert.equal(s.stored.minSize, "5 GB");
        assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
    } finally {
        await context.close();
    }
});

// ---------------------------------------------------------- per-category default presets (#25)
// Model: auto-apply never writes GM storage. A page's filters = this tab's override for its category
// (sessionStorage) ?? the category's mapped preset ?? rbhl_filters (the user's own filters), where the
// first two count only while the category has an active preset. Includes the review repros of PR #111
// (D1-D5). GM storage is shared by every tab of the script: the harness gives each page its own copy,
// so multi-tab tests mirror one tab's store into the others after each step (syncGm).

const CP_PRESETS = {
    v: 1,
    presets: [
        { id: "psmall", name: "Small files", filters: { maxSize: "5 GB" }, created: 1 },
        { id: "phd", name: "HD only", filters: { include: "1080p" }, created: 2 },
    ],
};
const cpNote = (page) =>
    page.evaluate(() => {
        const host = document.getElementById("rbhl-host");
        const n = host && host.shadowRoot ? host.shadowRoot.querySelector('[data-role="cp-note"]') : null;
        // text of the parts not marked hidden (the panel may be closed, so no innerText)
        const text = (el) => [...el.childNodes].map((c) => (c.nodeType === 3 ? c.textContent : c.hidden ? "" : text(c))).join("");
        return n ? { hidden: n.hasAttribute("hidden"), text: text(n).replace(/\s+/g, " ").trim() } : null;
    });
const cpSession = (page) => page.evaluate(() => JSON.parse(sessionStorage.getItem("rbhl_catPresetSession") || "null"));
const gmStore = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.__GM_STORE__)));
// another tab wrote GM storage: copy its store into this tab's
const syncGm = (page, store) =>
    page.evaluate((st) => {
        const cur = window.__GM_STORE__;
        Object.keys(cur).forEach((k) => delete cur[k]);
        Object.assign(cur, st);
    }, store);
// "reload" / "same tab": sessionStorage carried over before the userscript runs
const seedSession = (v) => (p) => p.evaluate((x) => sessionStorage.setItem("rbhl_catPresetSession", x), typeof v === "string" ? v : JSON.stringify(v));
const editFilter = async (page, key, value) => {
    await page.evaluate(() => window.__rbhlPanel.open());
    await page.locator(`#rbhl-host input[data-fkey="${key}"]`).fill(value);
};
const noErrors = (errors) => assert.deepEqual(errors, [], "uncaught page errors:\n" + errors.join("\n"));
const CP_MAP = { v: 1, map: { movies: "psmall", tv: "phd" } };

test("(cp1) /movies/ with a mapped preset: applied before the first pass without writing rbhl_filters; undo / use preset again", async () => {
    const mine = { v: 1, minSeeders: 0 };
    const { page, context, errors } = await open("/movies/", {
        gmPreset: { ...NO_AUTOLOAD, rbhl_presets: CP_PRESETS, rbhl_filters: mine, rbhl_catPresets: CP_MAP },
    });
    try {
        let s = await filterState(page);
        assert.equal(s.total, 8);
        assert.equal(s.visible.length, 2, `visible: ${s.visible.join(" / ")}`);
        assert.equal(s.filtered.length, 6);
        assert.equal(s.effective.maxSize, "5 GB", "mapped preset is the page's filter state");
        assert.deepEqual(s.stored, mine, "auto-apply never writes the user's own filters");
        assert.equal(await page.evaluate(() => window.__rbhl.catPresets.pageCategory()), "movies");
        let note = await cpNote(page);
        assert.ok(note && !note.hidden, "auto-applied note shown");
        assert.match(note.text, /^Auto-applied preset “Small files” for Movies · undo$/);
        // the presets list labels the mapping; the panel shows the effective filters
        await page.evaluate(() => window.__rbhlPanel.open());
        const cats = await page.$$eval('#rbhl-host [data-role="presets"] .prow', (rows) =>
            rows.map((r) => (r.querySelector('[data-role="preset-cats"]') || { textContent: "" }).textContent)
        );
        assert.deepEqual(cats, ["Movies", "TV"]);
        assert.equal(await page.locator('#rbhl-host select[data-cpcat="movies"]').inputValue(), "psmall");
        assert.equal(await page.locator('#rbhl-host input[data-cpauto]').isChecked(), true);
        assert.equal(await page.locator('#rbhl-host input[data-fkey="maxSize"]').inputValue(), "5 GB");
        // undo: the user's own filters on Movies for the rest of this tab session
        await page.click('#rbhl-host button[data-action="catpreset-undo"]');
        s = await filterState(page);
        assert.equal(s.filtered.length, 0);
        assert.equal(s.visible.length, 8);
        assert.equal(s.effective.maxSize, "");
        assert.equal(s.effective.minSeeders, 0, "the user's own filters, exactly");
        assert.deepEqual(s.stored, mine);
        assert.equal(await page.locator('#rbhl-host input[data-fkey="maxSize"]').inputValue(), "");
        note = await cpNote(page);
        assert.equal(note.hidden, false);
        assert.match(note.text, /^Your filters for Movies in this tab \(preset “Small files”\) · use preset again$/);
        let ss = await cpSession(page);
        assert.deepEqual(Object.keys(ss.of), ["movies"]);
        assert.equal(ss.of.movies.minSeeders, 0);
        // use preset again: the override is dropped
        await page.click('#rbhl-host button[data-action="catpreset-reuse"]');
        s = await filterState(page);
        assert.equal(s.effective.maxSize, "5 GB");
        assert.equal(s.filtered.length, 6);
        assert.deepEqual(s.stored, mine);
        assert.deepEqual((await cpSession(page)).of, {});
        assert.match((await cpNote(page)).text, /^Auto-applied preset “Small files” for Movies · undo$/);
        assert.equal(await page.locator('#rbhl-host input[data-fkey="maxSize"]').inputValue(), "5 GB");
        assert.equal("rbhl_catPresetBase" in (await gmStore(page)), false, "no parked filters");
        noErrors(errors);
    } finally {
        await context.close();
    }
});

test("(cp2) a manual filter change on a mapped category is this tab's override: sticks across an append and a reload, GM untouched", async () => {
    const gm = { ...NO_AUTOLOAD, rbhl_presets: CP_PRESETS, rbhl_catPresets: { v: 1, map: { movies: "psmall" } } };
    let { page, context, errors } = await open("/movies/", { gmPreset: gm });
    let ss;
    let g;
    try {
        assert.equal((await filterState(page)).effective.maxSize, "5 GB", "auto-applied first");
        await editFilter(page, "maxSize", "9999 GB");
        let s = await filterState(page);
        assert.equal(s.effective.maxSize, "9999 GB");
        assert.equal(s.filtered.length, 0);
        assert.equal(s.stored, undefined, "a per-category edit never becomes the user's own filters");
        assert.match((await cpNote(page)).text, /^Your filters for Movies in this tab .* · use preset again$/);
        ss = await cpSession(page);
        assert.equal(ss.of.movies.maxSize, "9999 GB");
        await appendNextPage(page);
        await page.waitForTimeout(300);
        s = await filterState(page);
        assert.equal(s.total, 16);
        assert.equal(s.effective.maxSize, "9999 GB", "append did not re-apply the category preset");
        assert.equal(s.filtered.length, 0, "appended rows use the manual filters");
        g = await gmStore(page);
        noErrors(errors);
    } finally {
        await context.close();
    }
    ({ page, context, errors } = await open("/movies/", { gmPreset: g, beforeInject: seedSession(ss) }));
    try {
        const s = await filterState(page);
        assert.equal(s.effective.maxSize, "9999 GB", "reload did not re-apply over the manual edit");
        assert.equal(s.filtered.length, 0);
        assert.equal(s.stored, undefined);
        noErrors(errors);
    } finally {
        await context.close();
    }
});

test("(cp3) auto-apply toggle: off -> nothing applied, on/off/mapping changes take effect at once; selects write rbhl_catPresets", async () => {
    let { page, context, errors } = await open("/movies/", {
        gmPreset: { ...NO_AUTOLOAD, rbhl_presets: CP_PRESETS, rbhl_catPresets: { v: 1, auto: false, map: { movies: "psmall" } } },
    });
    try {
        let s = await filterState(page);
        assert.equal(s.filtered.length, 0);
        assert.equal(s.visible.length, 8);
        assert.equal(s.stored, undefined, "filters untouched");
        assert.equal((await cpNote(page)).hidden, true);
        assert.equal(await page.evaluate(() => sessionStorage.getItem("rbhl_catPresetSession")), null);
        await page.evaluate(() => window.__rbhlPanel.open());
        const auto = page.locator('#rbhl-host input[data-cpauto]');
        assert.equal(await auto.isChecked(), false);
        // the switch's input is visually hidden under its slider: click it the way a label click would
        await auto.evaluate((el) => el.click());
        assert.equal(await auto.isChecked(), true);
        s = await filterState(page);
        assert.equal(s.filtered.length, 6, "turning auto-apply on applies the Movies preset now");
        assert.equal(await page.locator('#rbhl-host input[data-fkey="maxSize"]').inputValue(), "5 GB");
        assert.equal((await cpNote(page)).hidden, false);
        await page.locator('#rbhl-host select[data-cpcat="tv"]').selectOption("phd");
        await page.locator('#rbhl-host select[data-cpcat="movies"]').selectOption("");
        assert.deepEqual(await page.evaluate(() => window.__GM_STORE__.rbhl_catPresets), { v: 1, auto: true, map: { tv: "phd" } });
        s = await filterState(page);
        assert.equal(s.filtered.length, 0, "unmapping Movies shows the user's own filters now");
        assert.equal(await page.locator('#rbhl-host input[data-fkey="maxSize"]').inputValue(), "");
        assert.equal((await cpNote(page)).hidden, true);
        assert.equal(s.stored, undefined);
        // rename keeps the mapping (by id); deleting the preset removes it
        await page.locator('#rbhl-host .prow[data-preset-id="phd"] button[data-action="preset-rename"]').click();
        await page.locator('#rbhl-host input[data-role="preset-rename"]').fill("Full HD");
        await page.locator('#rbhl-host button[data-action="preset-rename-ok"]').click();
        assert.equal((await page.evaluate(() => window.__GM_STORE__.rbhl_catPresets)).map.tv, "phd");
        assert.equal(await page.locator('#rbhl-host select[data-cpcat="tv"] option:checked').textContent(), "Full HD");
        await page.locator('#rbhl-host .prow[data-preset-id="phd"] button[data-action="preset-delete"]').click();
        assert.deepEqual(await page.evaluate(() => window.__GM_STORE__.rbhl_catPresets), { v: 1, auto: true, map: {} });
        assert.equal(await page.locator('#rbhl-host select[data-cpcat="tv"]').inputValue(), "");
        noErrors(errors);
    } finally {
        await context.close();
    }
    // a damaged / future store and damaged session state never throw and apply nothing
    for (const bad of [{ v: 9, map: { movies: "psmall" } }, "{nope", [1, 2], { v: 1, map: { movies: "missing" } }]) {
        ({ page, context, errors } = await open("/movies/", {
            gmPreset: { ...NO_AUTOLOAD, rbhl_presets: CP_PRESETS, rbhl_catPresets: bad },
            beforeInject: seedSession("{broken"),
        }));
        try {
            const s = await filterState(page);
            assert.equal(s.filtered.length, 0, JSON.stringify(bad));
            noErrors(errors);
        } finally {
            await context.close();
        }
    }
});

test("(cp4) auto-apply off / mapped preset deleted: the user's own filters at once; this tab's override waits, edits go to rbhl_filters", async () => {
    const mine = { v: 1, minSeeders: 0 };
    const { page, context, errors } = await open("/movies/", {
        gmPreset: { ...NO_AUTOLOAD, rbhl_presets: CP_PRESETS, rbhl_filters: mine, rbhl_catPresets: { v: 1, map: { movies: "psmall" } } },
        beforeInject: seedSession({ of: { movies: { v: 1, include: "zzz-nothing" } } }),
    });
    try {
        let s = await filterState(page);
        assert.equal(s.effective.include, "zzz-nothing", "this tab's override beats the preset");
        assert.equal(s.filtered.length, 8);
        await page.evaluate(() => window.__rbhlPanel.dispatchCatAuto(false));
        s = await filterState(page);
        assert.equal(s.effective.include, "", "auto-apply off: the user's own filters");
        assert.equal(s.effective.maxSize, "");
        assert.equal(s.filtered.length, 0);
        assert.equal((await cpNote(page)).hidden, true);
        // no active preset here now: an edit is the user's own filters
        await editFilter(page, "minSize", "1 MB");
        s = await filterState(page);
        assert.equal(s.stored.minSize, "1 MB");
        assert.equal((await cpSession(page)).of.movies.include, "zzz-nothing", "the tab's override is left alone");
        await page.evaluate(() => window.__rbhlPanel.dispatchCatAuto(true));
        s = await filterState(page);
        assert.equal(s.effective.include, "zzz-nothing", "auto-apply on again: the override is back");
        assert.equal(s.effective.minSize, "");
        // deleting the mapped preset: back to the user's own filters at once
        await page.locator('#rbhl-host .prow[data-preset-id="psmall"] button[data-action="preset-delete"]').click();
        s = await filterState(page);
        assert.equal(s.effective.include, "");
        assert.equal(s.effective.minSize, "1 MB");
        assert.equal(await page.locator('#rbhl-host input[data-fkey="minSize"]').inputValue(), "1 MB");
        assert.equal(await page.locator('#rbhl-host input[data-fkey="include"]').inputValue(), "");
        assert.equal((await cpNote(page)).hidden, true);
        noErrors(errors);
    } finally {
        await context.close();
    }
});

test("(cp5) /tv/ and the subcategory listing /movies/hevc+x265/ apply their mapping; /torrents/2/ (not a category) applies nothing", async () => {
    const gm = { ...NO_AUTOLOAD, rbhl_presets: CP_PRESETS, rbhl_catPresets: CP_MAP };
    for (const [path, key, want, label] of [
        ["/tv/", "include", "1080p", /“HD only” for TV/],
        ["/movies/hevc+x265/", "maxSize", "5 GB", /“Small files” for Movies/],
    ]) {
        const { page, context, errors } = await open(path, { gmPreset: gm });
        try {
            const s = await filterState(page);
            assert.equal(s.total, 8, path);
            assert.equal(s.effective[key], want, path);
            assert.equal(s.stored, undefined, path);
            assert.match((await cpNote(page)).text, label);
            noErrors(errors);
        } finally {
            await context.close();
        }
    }
    const { page, context, errors } = await open("/torrents/2/", { gmPreset: gm });
    try {
        const s = await filterState(page);
        assert.equal(s.stored, undefined);
        assert.equal(s.effective.maxSize, "");
        assert.equal(s.effective.include, "");
        assert.equal((await cpNote(page)).hidden, true);
        noErrors(errors);
    } finally {
        await context.close();
    }
});

test("(cp6) saved preset Apply is a manual edit: this tab's override on a mapped category, the user's own filters elsewhere", async () => {
    const mine = { v: 1, minSeeders: 0 };
    const gm = { ...NO_AUTOLOAD, rbhl_presets: CP_PRESETS, rbhl_filters: mine, rbhl_catPresets: { v: 1, map: { movies: "psmall" } } };
    let { page, context, errors } = await open("/movies/", { gmPreset: gm });
    try {
        await page.evaluate(() => window.__rbhlPanel.open());
        await page.locator('#rbhl-host .prow[data-preset-id="phd"] button[data-action="preset-apply"]').click();
        const s = await filterState(page);
        assert.equal(s.effective.include, "1080p");
        assert.equal(s.effective.maxSize, "");
        assert.deepEqual(s.stored, mine, "applying a preset on a mapped category keeps the user's own filters");
        assert.equal((await cpSession(page)).of.movies.include, "1080p");
        assert.match((await cpNote(page)).text, /use preset again$/);
        noErrors(errors);
    } finally {
        await context.close();
    }
    ({ page, context, errors } = await open("/torrents/2/", { gmPreset: gm }));
    try {
        await page.evaluate(() => window.__rbhlPanel.open());
        await page.locator('#rbhl-host .prow[data-preset-id="phd"] button[data-action="preset-apply"]').click();
        const s = await filterState(page);
        assert.equal(s.stored.include, "1080p", "on an unmapped page it is the user's own filters");
        assert.equal(s.effective.include, "1080p");
        assert.equal(await cpSession(page), null);
        noErrors(errors);
    } finally {
        await context.close();
    }
});

test("(cp7) two tabs editing different categories never change each other's, a third tab's or the global filters", async () => {
    const mine = { v: 1, minSeeders: 3, exclude: "CAM" };
    const gm = { ...NO_AUTOLOAD, rbhl_presets: CP_PRESETS, rbhl_filters: mine, rbhl_catPresets: CP_MAP };
    const a = await open("/movies/", { gmPreset: gm });
    let b;
    let c;
    try {
        b = await open("/tv/", { gmPreset: await gmStore(a.page) });
        await editFilter(a.page, "maxSize", "9999 GB");
        await syncGm(b.page, await gmStore(a.page));
        await editFilter(b.page, "include", "720p");
        await syncGm(a.page, await gmStore(b.page));
        const sa = await filterState(a.page);
        const sb = await filterState(b.page);
        assert.equal(sa.effective.maxSize, "9999 GB");
        assert.equal(sa.effective.include, "", "tab B's TV edit is not in tab A");
        assert.equal(sb.effective.include, "720p");
        assert.equal(sb.effective.maxSize, "", "tab A's Movies edit is not in tab B");
        for (const st of [sa.stored, sb.stored]) {
            assert.equal(st.minSeeders, 3, JSON.stringify(st));
            assert.equal(st.exclude, "CAM");
            assert.equal(st.maxSize || "", "");
            assert.equal(st.include || "", "");
        }
        assert.deepEqual(Object.keys((await cpSession(a.page)).of), ["movies"]);
        assert.deepEqual(Object.keys((await cpSession(b.page)).of), ["tv"]);
        // a third tab: Movies shows its preset, not tab A's edit
        c = await open("/movies/", { gmPreset: await gmStore(b.page) });
        const sc = await filterState(c.page);
        assert.equal(sc.effective.maxSize, "5 GB");
        noErrors(a.errors);
        noErrors(b.errors);
        noErrors(c.errors);
    } finally {
        await a.context.close();
        if (b) await b.context.close();
        if (c) await c.context.close();
    }
});

// D1: visiting a mapped category must not replace the user's own filters on other pages.
test("(D1) visiting a mapped category does not replace the user's own filters on other pages", async () => {
    const mine = { v: 1, minSeeders: 3, exclude: "CAM" };
    const gm = { ...NO_AUTOLOAD, rbhl_presets: CP_PRESETS, rbhl_filters: mine, rbhl_catPresets: { v: 1, map: { movies: "psmall" } } };
    let { page, context } = await open("/movies/", { gmPreset: gm });
    let after1;
    try {
        assert.equal((await filterState(page)).effective.maxSize, "5 GB", "precondition: preset auto-applied on /movies/");
        after1 = await gmStore(page);
    } finally {
        await context.close();
    }
    // a later tab (fresh sessionStorage), an unmapped, non-category listing
    ({ page, context } = await open("/torrents/2/", { gmPreset: after1 }));
    try {
        const s = (await filterState(page)).effective;
        assert.equal(s.maxSize || "", "", "movies preset leaked onto /torrents/2/: " + JSON.stringify(s));
        assert.equal(s.minSeeders, 3, "user's own filters lost: " + JSON.stringify(s));
        assert.equal(s.exclude, "CAM", "user's own filters lost: " + JSON.stringify(s));
    } finally {
        await context.close();
    }
});

// D2: a manual override on /movies/ is kept for the tab session, even after visiting another mapped category.
test("(D2) a manual override on /movies/ survives a visit to /tv/ in the same tab session", async () => {
    const gm = { ...NO_AUTOLOAD, rbhl_presets: CP_PRESETS, rbhl_catPresets: CP_MAP };
    let { page, context } = await open("/movies/", { gmPreset: gm });
    let g;
    let ss;
    try {
        assert.equal((await filterState(page)).effective.maxSize, "5 GB");
        await editFilter(page, "maxSize", "9999 GB");
        assert.equal((await filterState(page)).effective.maxSize, "9999 GB", "precondition: manual edit in effect");
        g = await gmStore(page);
        ss = await cpSession(page);
    } finally {
        await context.close();
    }
    ({ page, context } = await open("/tv/", { gmPreset: g, beforeInject: seedSession(ss) }));
    try {
        assert.equal((await filterState(page)).effective.include, "1080p", "precondition: TV preset applied on /tv/");
        g = await gmStore(page);
        ss = await cpSession(page);
    } finally {
        await context.close();
    }
    ({ page, context } = await open("/movies/", { gmPreset: g, beforeInject: seedSession(ss) }));
    try {
        const s = (await filterState(page)).effective;
        assert.equal(s.maxSize, "9999 GB", "manual movies override lost after visiting /tv/: " + JSON.stringify(s));
        assert.equal(s.include || "", "", "TV preset leaked onto overridden /movies/: " + JSON.stringify(s));
    } finally {
        await context.close();
    }
});

// D3: a manual override in a mapped-category tab never becomes the user's own filters, whatever other tabs do.
test("(D3) a manual override in a mapped-category tab does not destroy the user's own filters when another tab is open", async () => {
    const mine = { v: 1, minSeeders: 3, exclude: "CAM" };
    const gm = { ...NO_AUTOLOAD, rbhl_presets: CP_PRESETS, rbhl_filters: mine, rbhl_catPresets: { v: 1, map: { movies: "psmall" } } };
    const a = await open("/movies/", { gmPreset: gm });
    let b;
    let c;
    try {
        assert.equal((await filterState(a.page)).effective.maxSize, "5 GB", "precondition: preset applied in tab A");
        b = await open("/torrents/2/", { gmPreset: await gmStore(a.page) });
        assert.equal((await filterState(b.page)).effective.minSeeders, 3, "precondition: tab B shows the user's filters");
        await syncGm(a.page, await gmStore(b.page));
        await editFilter(a.page, "maxSize", "9999 GB");
        c = await open("/torrents/2/", { gmPreset: await gmStore(a.page) });
        const f = (await filterState(c.page)).effective;
        assert.equal(f.maxSize || "", "", "movies override leaked onto /torrents/2/: " + JSON.stringify(f));
        assert.equal(f.minSeeders, 3, "user's own filters lost: " + JSON.stringify(f));
        assert.equal(f.exclude, "CAM", "user's own filters lost: " + JSON.stringify(f));
    } finally {
        await a.context.close();
        if (b) await b.context.close();
        if (c) await c.context.close();
    }
});

// D5: an edit on an UNMAPPED category page (only Movies mapped) is the user's own filters, even
// while another tab shows the Movies preset.
test("(D5) a filter edit on an unmapped category page updates the user's own filters while a mapped tab is open", async () => {
    const mine = { v: 1, minSeeders: 3, exclude: "CAM" };
    const gm = { ...NO_AUTOLOAD, rbhl_presets: CP_PRESETS, rbhl_filters: mine, rbhl_catPresets: { v: 1, map: { movies: "psmall" } } };
    const a = await open("/movies/", { gmPreset: gm });
    let b;
    let c;
    try {
        assert.equal((await filterState(a.page)).effective.maxSize, "5 GB", "precondition: preset applied in tab A");
        b = await open("/tv/", { gmPreset: await gmStore(a.page) });
        await editFilter(b.page, "maxSize", "8 GB");
        assert.equal(await cpSession(b.page), null, "no per-category override on an unmapped category");
        await syncGm(a.page, await gmStore(b.page));
        c = await open("/torrents/2/", { gmPreset: await gmStore(b.page) });
        const f = (await filterState(c.page)).effective;
        assert.equal(f.maxSize, "8 GB", "the edit to the user's own filters was lost: " + JSON.stringify(f));
        assert.equal(f.minSeeders, 3);
        assert.equal(f.exclude, "CAM");
        assert.equal((await filterState(a.page)).effective.maxSize, "5 GB", "tab A still shows the Movies preset");
    } finally {
        await a.context.close();
        if (b) await b.context.close();
        if (c) await c.context.close();
    }
});

// D6 (review round 4): a tab that still shows a category preset must not write that preset into the
// user's own filters once another tab turned auto-apply off (or unmapped / deleted the preset).
test("(D6) an edit in a stale preset tab after another tab turns auto-apply off keeps the preset out of rbhl_filters", async () => {
    const mine = { v: 1, minSeeders: 3, exclude: "CAM" };
    const gm = { ...NO_AUTOLOAD, rbhl_presets: CP_PRESETS, rbhl_filters: mine, rbhl_catPresets: { v: 1, map: { movies: "psmall" } } };
    const a = await open("/movies/", { gmPreset: gm });
    let b;
    try {
        assert.equal((await filterState(a.page)).effective.maxSize, "5 GB", "precondition: preset applied in tab A");
        b = await open("/torrents/2/", { gmPreset: await gmStore(a.page) });
        await b.page.evaluate(() => window.__rbhlPanel.dispatchCatAuto(false));
        await syncGm(a.page, await gmStore(b.page));
        // back in tab A (still rendered with the preset), the user tweaks one filter
        await editFilter(a.page, "include", "1080p");
        const stored = (await gmStore(a.page)).rbhl_filters;
        assert.equal(stored.include, "1080p", "the edit is the user's own filters now");
        assert.equal(stored.maxSize || "", "", "the Movies preset leaked into rbhl_filters: " + JSON.stringify(stored));
        assert.equal(stored.minSeeders, 3, "user's own filters lost: " + JSON.stringify(stored));
        assert.equal(stored.exclude, "CAM", "user's own filters lost: " + JSON.stringify(stored));
    } finally {
        await a.context.close();
        if (b) await b.context.close();
    }
});
