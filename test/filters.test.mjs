// Unit tests for the multi-criteria filter logic (#8): the @@filters region, run through vm.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { startServer } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@filters-begin");
const b = src.indexOf("// @@filters-end");
assert.ok(a > -1 && b > a, "filters markers present");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(
    src.slice(a, b) +
        "\nthis.api={filterDefaults,filterParseSize,filterNormalize,filterCompile,filterRowPasses,filterRowInfo,filterCatId};",
    ctx
);
const { filterDefaults, filterParseSize, filterNormalize, filterCompile, filterRowPasses, filterRowInfo, filterCatId } =
    ctx.api;
// objects made inside the vm have another realm's prototypes: compare as JSON
const plain = (o) => JSON.parse(JSON.stringify(o));

const KB = 1024;
const MB = 1024 * KB;
const GB = 1024 * MB;
const TB = 1024 * GB;

// invented rows
const row = (o) => ({
    title: "Example.Movie.2024.1080p.WEB-DL.x264-FAKEGRP",
    size: 4 * GB,
    seeders: 120,
    leechers: 20,
    cat: "17",
    uploader: "FakeGrp",
    ...o,
});
const passes = (state, info) => filterRowPasses(filterCompile(state), info);

test("filterParseSize: KB / MB / GB / TB (and KiB / GiB), case and comma tolerant", () => {
    assert.equal(filterParseSize("643.3 MB"), 643.3 * MB);
    assert.equal(filterParseSize("1004.5 MB"), 1004.5 * MB);
    assert.equal(filterParseSize("4.2 GB"), 4.2 * GB);
    assert.equal(filterParseSize("1.1 TB"), 1.1 * TB);
    assert.equal(filterParseSize("512 KB"), 512 * KB);
    assert.equal(filterParseSize("2 GiB"), 2 * GB);
    assert.equal(filterParseSize(" 1,5 gb "), 1.5 * GB);
    assert.equal(filterParseSize("700mb"), 700 * MB);
    assert.equal(filterParseSize("300 B"), 300);
    assert.equal(filterParseSize("4g"), 4 * GB);
});

test("filterParseSize: non-sizes are NaN; a bare number uses the default unit only when given", () => {
    for (const t of ["", "abc", "2026-12-06 14:41:20", "12", "GB", null, undefined, "1.5 XB", "5 GB extra"]) {
        assert.ok(Number.isNaN(filterParseSize(t)), `expected NaN for ${JSON.stringify(t)}`);
    }
    assert.equal(filterParseSize("700", "MB"), 700 * MB);
    assert.equal(filterParseSize("2", "gb"), 2 * GB);
});

test("filterNormalize: defaults, versioned, garbage-safe, JSON strings accepted", () => {
    const d = plain(filterDefaults());
    assert.equal(d.v, 1);
    assert.deepEqual(plain(filterNormalize(undefined)), d);
    assert.deepEqual(plain(filterNormalize("not json")), d);
    assert.deepEqual(plain(filterNormalize(42)), d);
    const n = plain(
        filterNormalize({
            v: 99,
            minSeeders: "10",
            maxSeeders: -5,
            minLeechers: "x",
            minRatio: 1.5,
            minSize: 700,
            hideCats: ["17", 4, "cat_new4", "", "17"],
            include: "1080p",
            junk: "ignored",
        })
    );
    assert.equal(n.v, 1);
    assert.equal(n.minSeeders, 10);
    assert.equal(n.maxSeeders, null, "negative -> no limit");
    assert.equal(n.minLeechers, null);
    assert.equal(n.minRatio, 1.5);
    assert.equal(n.minSize, "700");
    assert.deepEqual(n.hideCats, ["17", "4"], "deduped, digits only");
    assert.equal(n.include, "1080p");
    assert.equal("junk" in n, false);
    assert.deepEqual(plain(filterNormalize(JSON.stringify({ minSeeders: 3 }))).minSeeders, 3);
});

test("filterCompile: default state is inactive and passes every row", () => {
    const c = filterCompile(filterDefaults());
    assert.equal(c.active, false);
    assert.deepEqual(plain(c.errors), {});
    assert.equal(filterRowPasses(c, row({ seeders: 0, size: 1 })), true);
});

test("seeders min/max, leechers min, S/L ratio", () => {
    assert.equal(passes({ minSeeders: 100 }, row({ seeders: 99 })), false);
    assert.equal(passes({ minSeeders: 100 }, row({ seeders: 100 })), true);
    assert.equal(passes({ maxSeeders: 50 }, row({ seeders: 51 })), false);
    assert.equal(passes({ maxSeeders: 50 }, row({ seeders: 50 })), true);
    assert.equal(passes({ minLeechers: 5 }, row({ leechers: 4 })), false);
    assert.equal(passes({ minRatio: 2 }, row({ seeders: 10, leechers: 6 })), false);
    assert.equal(passes({ minRatio: 2 }, row({ seeders: 12, leechers: 6 })), true);
    assert.equal(passes({ minRatio: 2 }, row({ seeders: 1, leechers: 0 })), true, "0 leechers = infinite ratio");
    // unreadable values never hide a row
    assert.equal(passes({ minSeeders: 100, minRatio: 5 }, row({ seeders: NaN, leechers: NaN })), true);
});

test("size range: min/max with units, bare number = MB, invalid input reported and ignored", () => {
    assert.equal(passes({ minSize: "1 GB" }, row({ size: 900 * MB })), false);
    assert.equal(passes({ minSize: "1 GB" }, row({ size: 1.2 * GB })), true);
    assert.equal(passes({ maxSize: "700" }, row({ size: 701 * MB })), false);
    assert.equal(passes({ maxSize: "700" }, row({ size: 700 * MB })), true);
    assert.equal(passes({ minSize: "1tb" }, row({ size: 2 * TB })), true);
    const c = filterCompile({ minSize: "lots", maxSize: "2 GB" });
    assert.match(c.errors.minSize, /Not a size/);
    assert.equal(c.errors.maxSize, undefined);
    assert.equal(filterRowPasses(c, row({ size: 1 })), true, "bad min ignored");
    assert.equal(filterRowPasses(c, row({ size: 3 * GB })), false, "good max still applies");
    assert.equal(filterCompile({ minSize: "lots" }).active, false, "only-invalid filter is inactive");
});

test("categories: hidden ids hide their rows; rows without a category pass", () => {
    const st = { hideCats: ["4", "18"] };
    assert.equal(passes(st, row({ cat: "4" })), false);
    assert.equal(passes(st, row({ cat: "17" })), true);
    assert.equal(passes(st, row({ cat: "" })), true);
});

test("title regex include/exclude, case-insensitive; invalid regex -> error, ignored, never throws", () => {
    assert.equal(passes({ include: "2160p|1080P" }, row()), true);
    assert.equal(passes({ include: "2160p" }, row()), false);
    assert.equal(passes({ exclude: "web-dl" }, row()), false);
    assert.equal(passes({ exclude: "cam|ts\\b" }, row()), true);
    let c;
    assert.doesNotThrow(() => {
        c = filterCompile({ include: "([unclosed", exclude: "*bad" });
    });
    assert.match(c.errors.include, /^Invalid regex/);
    assert.match(c.errors.exclude, /^Invalid regex/);
    assert.equal(c.active, false);
    assert.equal(filterRowPasses(c, row()), true);
    // one bad, one good: the good one still applies
    c = filterCompile({ include: "(", exclude: "x264" });
    assert.equal(filterRowPasses(c, row()), false);
});

test("uploader trust: allow list (trusted only) and block list, case-insensitive", () => {
    assert.equal(passes({ uploaderAllow: "neonoir, fakegrp" }, row()), true);
    assert.equal(passes({ uploaderAllow: "NeoNoir" }, row()), false);
    assert.equal(passes({ uploaderBlock: " FAKEGRP " }, row()), false);
    assert.equal(passes({ uploaderAllow: "NeoNoir" }, row({ uploader: "" })), true, "no uploader column -> pass");
});

test("criteria compose (AND)", () => {
    const st = { minSeeders: 50, maxSize: "5 GB", exclude: "cam", hideCats: ["4"] };
    assert.equal(passes(st, row()), true);
    assert.equal(passes(st, row({ seeders: 10 })), false);
    assert.equal(passes(st, row({ size: 6 * GB })), false);
    assert.equal(passes(st, row({ title: "Movie.2024.CAM" })), false);
    assert.equal(passes(st, row({ cat: "4" })), false);
});

test("filterRowInfo reads a rargb.to row by content (stock and with extra enhancer columns)", () => {
    // stock: Cat. | File | Category | Added | Size | S. | L. | Uploader
    const stock = ["\n", "\nDexter.S02E06\n", "Movies/HEVC/x265", "2026-12-06 14:41:20", "643.3 MB", "0\n", "7", "NeoNoir"];
    const i = filterRowInfo(stock, "Dexter.S02E06", "17");
    assert.equal(i.size, 643.3 * MB);
    assert.equal(i.seeders, 0);
    assert.equal(i.leechers, 7);
    assert.equal(i.uploader, "NeoNoir");
    assert.equal(i.cat, "17");
    // extra Thumbnails / ML DL columns before the size column
    const extra = ["", "", "Title", "", "Movies", "2026-12-06", "1.2 GB", "33", "4", "Grp"];
    const j = filterRowInfo(extra, "Title", "");
    assert.equal(j.size, 1.2 * GB);
    assert.equal(j.seeders, 33);
    assert.equal(j.leechers, 4);
    assert.equal(j.uploader, "Grp");
    // no uploader column
    assert.equal(filterRowInfo(["T", "1 GB", "5", "2"], "T", "").uploader, "");
    // no size cell: nothing numeric is guessed
    const k = filterRowInfo(["T", "12", "5"], "T", "");
    assert.ok(Number.isNaN(k.size) && Number.isNaN(k.seeders));
});

test("filterCatId reads cat_newN.gif", () => {
    assert.equal(filterCatId("/static/images/categories/cat_new17.gif"), "17");
    assert.equal(filterCatId("https://rargb.to/static/images/categories/cat_new4.gif"), "4");
    assert.equal(filterCatId("/static/images/other.gif"), "");
    assert.equal(filterCatId(null), "");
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

// Browser regression folded in from the PR #103 review (formerly test/review-pr103.test.mjs).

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
