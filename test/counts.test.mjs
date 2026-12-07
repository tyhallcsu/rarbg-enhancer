// Live counts outside the modal: gear-button tail (#45) and summary bar above results (#11).
// Pure maths from the @@summary region, plus browser checks on the live fixtures.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { startServer } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@summary-begin");
const b = src.indexOf("// @@summary-end");
assert.ok(a > -1 && b > a, "summary markers present");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(
    src.slice(a, b) +
        "\nthis.api={rbSumParseSize,rbSumParseSeeders,rbSumMedian,rbSumFormatBytes,rbSummaryStats,rbSummaryText,rbFabCountText};",
    ctx
);
const { rbSumParseSize, rbSumParseSeeders, rbSumMedian, rbSumFormatBytes, rbSummaryStats, rbSummaryText, rbFabCountText } =
    ctx.api;

// ------------------------------------------------------------------ pure logic

test("size parser: units to bytes, malformed -> NaN", () => {
    assert.equal(rbSumParseSize("1 KB"), 1024);
    assert.equal(rbSumParseSize(" 1.5 GB "), 1.5 * 1024 ** 3);
    assert.equal(rbSumParseSize("700,5 MB"), 700.5 * 1024 ** 2);
    assert.equal(rbSumParseSize("2 GiB"), 2 * 1024 ** 3);
    for (const bad of ["", null, undefined, "n/a", "GB", "1.5", "12 XB", "1 GB 2 GB", "-1 GB"])
        assert.ok(Number.isNaN(rbSumParseSize(bad)), JSON.stringify(bad));
});

test("seeder parser: plain counts only", () => {
    assert.equal(rbSumParseSeeders(" 42 "), 42);
    assert.equal(rbSumParseSeeders("1,234"), 1234);
    assert.equal(rbSumParseSeeders("0"), 0);
    for (const bad of ["", null, "-", "n/a", "-5", "12abc", "1.5"])
        assert.ok(Number.isNaN(rbSumParseSeeders(bad)), JSON.stringify(bad));
});

test("median: odd, even, ignores invalid, empty -> null", () => {
    assert.equal(rbSumMedian([3, 1, 2]), 2);
    assert.equal(rbSumMedian([4, 1, 3, 2]), 2.5);
    assert.equal(rbSumMedian([NaN, 5, Infinity, -1, 7]), 6);
    assert.equal(rbSumMedian([]), null);
    assert.equal(rbSumMedian([NaN]), null);
});

test("bytes formatter", () => {
    assert.equal(rbSumFormatBytes(512), "512 B");
    assert.equal(rbSumFormatBytes(1.5 * 1024 ** 3), "1.5 GB");
    assert.equal(rbSumFormatBytes(14.25 * 1024 ** 2), "14.3 MB");
    assert.equal(rbSumFormatBytes(700 * 1024 ** 2), "700 MB");
    assert.equal(rbSumFormatBytes(NaN), "–");
});

test("stats: totals over all rows, averages over visible rows, malformed values skipped", () => {
    const rows = [
        { seeders: 10, size: 1024, visible: true, hl: false },
        { seeders: 200, size: 3072, visible: true, hl: true },
        { seeders: NaN, size: NaN, visible: true, hl: false }, // malformed: counted, not averaged
        { seeders: 5000, size: 1024 ** 4, visible: false, hl: true }, // hidden: not in avg / median
    ];
    const st = rbSummaryStats(rows);
    assert.equal(st.loaded, 4);
    assert.equal(st.visible, 3);
    assert.equal(st.highlighted, 2);
    assert.equal(st.avgSeeders, 105);
    assert.equal(st.medianSize, 2048);
    assert.equal(rbSummaryText(st), "4 loaded · 3 visible · 2 highlighted · avg seeders 105 · median size 2 KB");
});

test("stats: nothing valid -> dashes, no NaN in the text", () => {
    const st = rbSummaryStats([{ seeders: NaN, size: NaN, visible: true, hl: false }]);
    assert.equal(st.avgSeeders, null);
    assert.equal(st.medianSize, null);
    const text = rbSummaryText(st);
    assert.ok(!/NaN|undefined|null/.test(text), text);
    assert.match(text, /avg seeders – · median size –$/);
    assert.equal(rbSummaryText(rbSummaryStats([])).startsWith("0 loaded"), true);
});

test("FAB tail text: M / N, empty at 0 rows, thousands separators", () => {
    assert.equal(rbFabCountText(25, 150), "25 / 150");
    assert.equal(rbFabCountText(0, 8), "0 / 8");
    assert.equal(rbFabCountText(0, 0), "");
    assert.equal(rbFabCountText(undefined, undefined), "");
    assert.equal(rbFabCountText(1200, 2500), "1,200 / 2,500");
});

// ------------------------------------------------------------------ browser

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

const open = (path, opts = {}) => openWithUserscript(browser, SITE_ORIGIN + path, { serverOrigin: server.origin, ...opts });

/** what the page shows: FAB tail, summary bar and the real row counts */
const counts = (page) =>
    page.evaluate(() => {
        const root = document.getElementById("rbhl-host").shadowRoot;
        const tail = root.querySelector('[data-role="fab-count"]');
        const bar = document.getElementById("rbhl-summary");
        const rows = [...document.querySelectorAll(".lista2t > tbody > tr.lista2")];
        const shown = rows.filter((r) => getComputedStyle(r).display !== "none");
        return {
            tail: tail.hidden ? null : tail.textContent,
            bar: bar && bar.style.display !== "none" ? bar.textContent : null,
            barAboveTable: !!bar && bar.nextElementSibling === document.querySelector("table.lista2t"),
            barInTable: !!bar && !!bar.closest("table.lista2t"),
            loaded: rows.length,
            visible: shown.length,
            hl: rows.filter((r) => r.dataset.rbHl === "1").length,
        };
    });

/** wait two frames + a tick so a scheduled refresh has run */
const settle = (page) =>
    page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0))))
    );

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
                            requestAnimationFrame(() =>
                                setTimeout(() => {
                                    clearTimeout(timer);
                                    resolve({});
                                }, 0)
                            )
                        )
                    )
                );
                inf.loadNextPage();
            })
    );
    assert.ok(!r.error, r.error);
}

const expectBar = (c) =>
    `${c.loaded} loaded · ${c.visible} visible · ${c.hl} highlighted · `;

test("(n1) /perf/: tail shows highlighted / total, bar sits above the table, FAB still opens the modal", async () => {
    const { page, context, errors } = await open("/perf/", { gmPreset: { rbhl_threshold: 50 } });
    try {
        await settle(page);
        const c = await counts(page);
        assert.ok(c.loaded > 0 && c.hl > 0 && c.hl < c.loaded, `fixture spread: ${JSON.stringify(c)}`);
        assert.equal(c.tail, `${c.hl} / ${c.loaded}`);
        assert.ok(c.bar && c.bar.startsWith(expectBar(c)), c.bar);
        assert.match(c.bar, /avg seeders [\d,]+ · median size [\d.]+ [KMGT]?B$/);
        assert.ok(c.barAboveTable, "bar directly above table.lista2t");
        assert.ok(!c.barInTable, "bar is outside the table");
        // the gear is still the click target and toggles the modal
        await page.locator("#rbhl-host .fab").click();
        assert.equal(await page.evaluate(() => window.__rbhlPanel.isOpen()), true);
        await page.locator("#rbhl-host .fab").click({ force: true });
        assert.equal(await page.evaluate(() => window.__rbhlPanel.isOpen()), false);
        // the tail never takes the click: the point under it is not the tail
        const hit = await page.evaluate(() => {
            const root = document.getElementById("rbhl-host").shadowRoot;
            const r = root.querySelector('[data-role="fab-count"]').getBoundingClientRect();
            const el = root.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            return el ? el.getAttribute("data-role") : null;
        });
        assert.notEqual(hit, "fab-count");
        assert.deepEqual(errors, [], errors.join("\n"));
    } finally {
        await context.close();
    }
});

test("(n2) counts follow threshold, hide-below, ignore, sort and infinite-scroll appends; toggles hide them", async () => {
    const { page, context, errors } = await open("/perf/", { gmPreset: { rbhl_threshold: 50 } });
    try {
        await settle(page);
        // threshold change through the modal
        await page.evaluate(() => window.__rbhlPanel.dispatchSetting("threshold", "1000000", false));
        let c = await counts(page);
        assert.equal(c.hl, 0);
        assert.equal(c.tail, `0 / ${c.loaded}`);
        assert.ok(c.bar.startsWith(expectBar(c)), c.bar);
        // hide-below: visible drops to 0, averages fall back to dashes
        await page.evaluate(() => window.__rbhlPanel.setHideBelow(true));
        c = await counts(page);
        assert.equal(c.visible, 0);
        assert.ok(c.bar.startsWith(expectBar(c)) && c.bar.endsWith("avg seeders – · median size –"), c.bar);
        await page.evaluate(() => window.__rbhlPanel.setHideBelow(false));
        await page.evaluate(() => window.__rbhlPanel.dispatchSetting("threshold", "50", false));
        // ignore one row with its x control
        const before = await counts(page);
        await page.locator('tr.lista2 .rb-seen-ctl[data-s="i"]').first().click();
        c = await counts(page);
        assert.equal(c.visible, before.visible - 1);
        assert.ok(c.bar.startsWith(expectBar(c)), c.bar);
        // sort by size: same rows, counts unchanged, bar still above the table
        await page.locator('.rb-sort-btn[data-rb-sort="Size"]').click();
        await settle(page);
        c = await counts(page);
        assert.equal(c.loaded, before.loaded);
        assert.ok(c.barAboveTable && c.bar.startsWith(expectBar(c)), c.bar);
        // infinite-scroll append: one refresh per batch picks up the new rows
        await appendNextPage(page);
        c = await counts(page);
        assert.ok(c.loaded > before.loaded, `appended (${before.loaded} -> ${c.loaded})`);
        assert.equal(c.tail, `${c.hl} / ${c.loaded}`);
        assert.ok(c.barAboveTable && c.bar.startsWith(expectBar(c)), c.bar);
        // appended rows still line up with the header (the bar is outside the table)
        const cellsOk = await page.evaluate(() => {
            const header = document.querySelector(".lista2t > tbody").rows[0];
            return [...document.querySelectorAll("tr.lista2")].every((r) => r.cells.length === header.cells.length);
        });
        assert.ok(cellsOk, "row cell counts match the header");
        // toggles
        await page.evaluate(() => window.__rbhlPanel.dispatchSetting("fabCounter", false, false));
        await page.evaluate(() => window.__rbhlPanel.dispatchSetting("summaryBar", false, false));
        c = await counts(page);
        assert.equal(c.tail, null);
        assert.equal(c.bar, null);
        await page.evaluate(() => window.__rbhlPanel.dispatchSetting("summaryBar", true, false));
        c = await counts(page);
        assert.ok(c.bar && c.barAboveTable);
        assert.deepEqual(errors, [], errors.join("\n"));
    } finally {
        await context.close();
    }
});

test("(n3) toggles default ON and are stored as rbhl_fabCounter / rbhl_summaryBar", async () => {
    const { page, context } = await open("/movies/");
    try {
        const st = await page.evaluate(() => {
            const root = document.getElementById("rbhl-host").shadowRoot;
            return {
                fab: root.querySelector('[data-key="fabCounter"]').checked,
                bar: root.querySelector('[data-key="summaryBar"]').checked,
            };
        });
        assert.deepEqual(st, { fab: true, bar: true });
        await page.evaluate(() => window.__rbhlPanel.dispatchSetting("fabCounter", false, false));
        assert.equal(await page.evaluate(() => GM_getValue("rbhl_fabCounter", null)), false);
    } finally {
        await context.close();
    }
});

test("(n4) a page with 0 rows shows no tail and no bar", async () => {
    const { page, context, errors } = await open("/tv/2/");
    try {
        await settle(page);
        const c = await counts(page);
        assert.equal(c.loaded, 0);
        assert.equal(c.tail, null, "tail hidden at 0 / 0");
        assert.equal(c.bar, null, "no summary bar without rows");
        assert.deepEqual(errors, [], errors.join("\n"));
    } finally {
        await context.close();
    }
});

test("(n5) malformed seeder / size cells are skipped by the averages", async () => {
    const { page, context } = await open("/perf/", {
        beforeInject: (page) =>
            page.evaluate(() => {
                const tds = [...document.querySelectorAll("table.lista2t tr > td.header6")];
                const idx = (label) => tds.findIndex((td) => td.textContent.trim() === label);
                const [si, zi] = [idx("S."), idx("Size")];
                for (const row of [...document.querySelectorAll("tr.lista2")].slice(0, 3)) {
                    row.cells[si].textContent = "n/a";
                    row.cells[zi].textContent = "?? GB";
                }
            }),
    });
    try {
        await settle(page);
        const c = await counts(page);
        assert.ok(c.bar, "bar rendered");
        assert.ok(!/NaN|undefined|Infinity/.test(c.bar), c.bar);
        assert.match(c.bar, /avg seeders [\d,]+ · median size [\d.]+ [KMGT]?B$/);
    } finally {
        await context.close();
    }
});

test("(n6) the title search filter updates the visible count", async () => {
    // /movies/: the search box filters its rows (see test/search-mc.test.mjs)
    const { page, context, errors } = await open("/movies/");
    try {
        await settle(page);
        const search = (q) =>
            page.evaluate((q) => {
                const box = document.querySelector("#searchinput");
                box.value = q;
                box.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true }));
            }, q);
        const all = await counts(page);
        // a word found in some titles but not all
        const word = await page.evaluate(() => {
            const titles = [...document.querySelectorAll('.lista2t tr.lista2 a[title][href^="/torrent/"]')].map((a) =>
                a.title.toLowerCase()
            );
            const words = new Set(titles.flatMap((t) => t.match(/[a-z]{4,}/g) || []));
            return [...words].find((w) => {
                const n = titles.filter((t) => t.includes(w)).length;
                return n > 0 && n < titles.length;
            });
        });
        assert.ok(word, "a title word to search for");
        await search("-" + word); // negative term hides the rows whose title has it
        await settle(page);
        let c = await counts(page);
        assert.ok(c.visible > 0 && c.visible < all.visible, `search narrowed rows (${all.visible} -> ${c.visible})`);
        assert.ok(c.bar.startsWith(expectBar(c)), c.bar);
        await search("");
        await settle(page);
        c = await counts(page);
        assert.equal(c.visible, all.visible);
        assert.ok(c.bar.startsWith(expectBar(c)), c.bar);
        assert.deepEqual(errors, [], errors.join("\n"));
    } finally {
        await context.close();
    }
});

// Folded in from the PR #107 review (formerly test/review-pr107.test.mjs).

test("(D1) filter-panel hidden rows are excluded from the summary bar's visible count", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/perf/", { serverOrigin: server.origin });
    try {
        await settle(page);
        await page.evaluate(() => window.__rbhlPanel.setFilterState({ maxSize: "5 GB" }));
        await settle(page);
        // the filter makes /perf/ short, so auto-scroll assist may append a page while we read;
        // wait (bounded) for the bar to catch up with the rows on screen. A bar that counts
        // filtered rows never catches up, so the assertion below still fails on the defect.
        await page
            .waitForFunction(
                () => {
                    const bar = document.getElementById("rbhl-summary");
                    const shown = [...document.querySelectorAll(".lista2t > tbody > tr.lista2")].filter(
                        (x) => getComputedStyle(x).display !== "none"
                    ).length;
                    return bar && Number(bar.getAttribute("data-visible")) === shown;
                },
                null,
                { timeout: 5000 }
            )
            .catch(() => {});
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
