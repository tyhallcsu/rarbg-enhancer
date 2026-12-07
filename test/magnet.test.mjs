// Unit tests for the magnet copy helpers between // @@magnet-begin and // @@magnet-end.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { startServer } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@magnet-begin");
const b = src.indexOf("// @@magnet-end");
assert.ok(a > -1 && b > a, "magnet markers present");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src.slice(a, b) + "\nthis.api={magnetUriOf,joinMagnets};", ctx);
const { magnetUriOf, joinMagnets } = ctx.api;

const M1 = "magnet:?xt=urn:btih:AAAA&dn=Fake.One";
const M2 = "magnet:?xt=urn:btih:BBBB&dn=Fake.Two";

test("magnetUriOf keeps real magnets, rejects placeholders and junk", () => {
    assert.equal(magnetUriOf(M1), M1);
    assert.equal(magnetUriOf("  " + M1 + " "), M1);
    assert.equal(magnetUriOf("javascript:void(0);"), "");
    assert.equal(magnetUriOf("https://example.invalid/torrent/1"), "");
    assert.equal(magnetUriOf(undefined), "");
    assert.equal(magnetUriOf(null), "");
});

test("joinMagnets: one per line, drops invalid, dedupes, keeps order", () => {
    assert.equal(joinMagnets([M1, "javascript:void(0);", M2, M1, ""]), M1 + "\n" + M2);
    assert.equal(joinMagnets([]), "");
    assert.equal(joinMagnets(undefined), "");
    assert.equal(joinMagnets(["", "nope"]), "");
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

// Browser regressions folded in from the PR #100 review rounds 3 and 4 (formerly test/review-pr100-r3/-r4.test.mjs).

test("D7 (#19 x #18): Copy all visible magnets must skip rows hidden by the ignore list", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", { serverOrigin: server.origin });
    try {
        await page.waitForSelector(".lista2t tr.lista2 a.torrent-ml");
        await page.waitForSelector(".lista2t tr.lista2 .rb-seen-ctl");
        await page.evaluate(() => {
            window.__copied = null;
            navigator.clipboard.writeText = (t) => ((window.__copied = t), Promise.resolve());
            // each detail page "resolves" to a magnet that names its URL
            window.fetch = (u) =>
                Promise.resolve({ text: () => Promise.resolve('<a href="magnet:?xt=urn:btih:' + encodeURIComponent(String(u)) + '">m</a>') });
            // ignore the first row (#18): hidden via the stylesheet rule
            document.querySelector('.lista2t > tbody > tr.lista2 .rb-seen-ctl[data-s="i"]').click();
        });
        const hidden = await page.evaluate(() =>
            [...document.querySelectorAll(".lista2t > tbody > tr.lista2")]
                .filter((r) => r.getClientRects().length === 0)
                .map((r) => r.querySelector("a.torrent-ml[data-href]"))
                .filter(Boolean)
                .map((a) => encodeURIComponent(a.getAttribute("data-href")))
        );
        assert.ok(hidden.length > 0, "precondition: an ignored row is hidden");
        await page.locator("a.torrent-mc-all").first().click();
        await page.waitForFunction(() => window.__copied !== null, null, { timeout: 5000 });
        const copied = await page.evaluate(() => window.__copied);
        const leaked = hidden.filter((h) => copied.includes(h));
        assert.deepEqual(leaked, [], "magnet of an ignored (hidden) row was copied as visible");
    } finally {
        await context.close();
    }
});

test("D9 (#19): copy-magnet success toast stays on screen (not eaten by the ad remover)", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", { serverOrigin: server.origin });
    try {
        await page.waitForSelector(".lista2t tr.lista2 a.torrent-mc");
        await page.evaluate(() => {
            window.__copied = null;
            navigator.clipboard.writeText = (t) => ((window.__copied = t), Promise.resolve());
            window.fetch = () =>
                Promise.resolve({ text: () => Promise.resolve('<a href="magnet:?xt=urn:btih:FAKEHASH0001">m</a>') });
        });
        await page.locator("a.torrent-mc").first().click();
        await page.waitForFunction(() => window.__copied !== null, null, { timeout: 5000 });
        assert.match(await page.evaluate(() => window.__copied), /^magnet:\?xt=urn:btih:FAKEHASH0001/, "precondition: magnet copied");
        await page.waitForTimeout(300);
        const toast = await page.evaluate(() => {
            const t = document.getElementById("rarbg-magnet-toast");
            return t ? { connected: t.isConnected, display: getComputedStyle(t).display, text: t.textContent } : null;
        });
        assert.deepEqual(toast, { connected: true, display: "block", text: "Magnet copied" }, "no success feedback shown");
    } finally {
        await context.close();
    }
});
