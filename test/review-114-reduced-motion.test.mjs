// Review PR #114 D1: under prefers-reduced-motion the panel must open without a transition.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { startServer } from "./harness/server.mjs";
import { openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

let server;
let browser;
before(async () => {
    server = await startServer();
    browser = await chromium.launch({ headless: true });
});
after(async () => {
    if (browser) await browser.close();
    if (server) await server.close();
});

test("D1: reduced motion: the open panel has no opacity/transform transition", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/torrents.php", { serverOrigin: server.origin });
    try {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.waitForFunction(() => window.__rbhlPanel);
        await page.evaluate(() => {
            const p = document.getElementById("rbhl-host").shadowRoot.querySelector(".panel");
            window.__closed = getComputedStyle(p).transitionDuration;
        });
        await page.locator("#rbhl-host .fab").click();
        const r = await page.evaluate(() => {
            const p = document.getElementById("rbhl-host").shadowRoot.querySelector(".panel");
            const cs = getComputedStyle(p);
            return { closed: window.__closed, prop: cs.transitionProperty, dur: cs.transitionDuration };
        });
        assert.equal(r.closed, "0s", "precondition: reduced-motion rule applies to the closed panel");
        assert.ok(r.dur.split(",").every((d) => parseFloat(d) === 0), `open panel still animates under reduced motion: ${JSON.stringify(r)}`);
    } finally {
        await context.close();
    }
});
