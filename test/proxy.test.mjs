// Image proxy opt-in (#35): unit tests for the // @@proxy-begin region + a harness test for the DOM behaviour.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { startServer } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@proxy-begin");
const b = src.indexOf("// @@proxy-end");
assert.ok(a > -1 && b > a, "proxy markers present");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src.slice(a, b) + "\nthis.api={DDG,descriptionThumbSrc};", ctx);
const { DDG, descriptionThumbSrc } = ctx.api;
const U = "https://i.example.invalid/a b.jpg";

test("descriptionThumbSrc: off leaves the url alone, on proxies via DDG", () => {
    assert.equal(descriptionThumbSrc(U, false), U);
    assert.equal(descriptionThumbSrc(U, undefined), U);
    assert.equal(descriptionThumbSrc(U, true), "https://proxy.duckduckgo.com/iu/?u=" + encodeURIComponent(U) + "&f=1");
});

test("DDG.proxy is idempotent and skips javascript: urls", () => {
    const p = DDG.proxy(U);
    assert.equal(DDG.proxy(p), p);
    assert.equal(DDG.proxy("javascript:void(0)"), "javascript:void(0)");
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

const DETAIL = SITE_ORIGIN + "/torrent/some-detail-page-6772371.html"; // odd id -> detail-screens fixture
const DDG_PREFIX = "https://proxy.duckduckgo.com/iu/?u=";
const srcs = (page) =>
    page.evaluate(() => [...document.querySelectorAll("td.lista img.descrimg")].map((i) => i.getAttribute("src")));

test("(px1) ENABLE_IMAGE_PROXY defaults off and shows in the modal", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", { serverOrigin: server.origin });
    try {
        await page.waitForSelector(".lista2t tr.lista2");
        await page.evaluate(() => window.__rbhlPanel.open());
        const box = page.locator("#rbhl-ENABLE_IMAGE_PROXY");
        assert.equal(await box.count(), 1, "toggle missing from the modal");
        assert.equal(await box.isChecked(), false, "must default to off");
    } finally {
        await context.close();
    }
});

test("(px2) detail page, proxy off: every descrimg src is unchanged", async () => {
    const { page, context, imageRequests } = await openWithUserscript(browser, DETAIL, { serverOrigin: server.origin });
    try {
        const original = await page.evaluate(() => [...document.querySelectorAll("td.lista img.descrimg")].map((i) => i.getAttribute("src")));
        assert.ok(original.length > 0, "fixture has descrimg images");
        await page.waitForTimeout(500);
        const now = await srcs(page);
        assert.deepEqual(now, original);
        assert.ok(!now.some((x) => x.includes("duckduckgo")));
        assert.ok(!imageRequests.some((u) => u.includes("duckduckgo")));
    } finally {
        await context.close();
    }
});

test("(px3) detail page, proxy on: every descrimg src is DDG-proxied exactly once", async () => {
    const { page, context } = await openWithUserscript(browser, DETAIL, {
        serverOrigin: server.origin,
        gmPreset: { GM_config: JSON.stringify({ ENABLE_IMAGE_PROXY: true }) },
        beforeInject: async (p) => {
            // original (pre-script) srcs, remembered for the assertion
            await p.evaluate(() => {
                window.__orig = [...document.querySelectorAll("td.lista img.descrimg")].map((i) => i.getAttribute("src"));
            });
        },
    });
    try {
        const orig = await page.evaluate(() => window.__orig);
        assert.ok(orig.length > 0);
        await page.waitForTimeout(500);
        const now = await srcs(page);
        assert.equal(now.length, orig.length);
        now.forEach((src, i) => {
            assert.ok(src.startsWith(DDG_PREFIX), "not proxied: " + src);
            assert.ok(src.includes(encodeURIComponent(orig[i])), "original not encoded: " + src);
            assert.equal(src.split(DDG_PREFIX).length, 2, "double-proxied: " + src);
        });
    } finally {
        await context.close();
    }
});
