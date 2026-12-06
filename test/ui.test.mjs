// UI behaviour tests (folded in from the PR #88 reviewer proofs).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { startServer } from "./harness/server.mjs";
import { openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

let server;
let browser;

before(async () => {
    server = await startServer();
    // Models a browser that already permits audio for this site without a fresh
    // gesture on the current document: Chrome after a same-origin link click
    // (sticky activation carried across navigation) or high Media Engagement,
    // or Firefox with autoplay allowed for the site.
    browser = await chromium.launch({ headless: true, args: ["--autoplay-policy=no-user-gesture-required"] });
});

after(async () => {
    if (browser) await browser.close();
    if (server) await server.close();
});

// D1: the page-local userGesture flag suppresses audio.play() on hover even when the
// browser would allow playback. Before the PR, hovering a thumbnail called play()
// (and a NotAllowedError would only have been a rejected promise, already caught now).
test("D1: hovering a thumbnail plays the hover sound when the browser allows autoplay", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/torrents.php", { serverOrigin: server.origin });
    try {
        await page.evaluate(() => {
            window.__plays = 0;
            const orig = HTMLMediaElement.prototype.play;
            HTMLMediaElement.prototype.play = function () {
                window.__plays++;
                return orig.apply(this, arguments);
            };
        });
        const img = page.locator("img.preview-image").first();
        await img.scrollIntoViewIfNeeded();
        await img.dispatchEvent("mouseover");
        await page.waitForTimeout(200);
        const plays = await page.evaluate(() => window.__plays);
        assert.ok(plays > 0, `hover with thumbnailHoverSound on (default) called play() ${plays} times`);
    } finally {
        await context.close();
    }
});
