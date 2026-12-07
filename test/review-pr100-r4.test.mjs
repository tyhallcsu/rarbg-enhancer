// Review round 4 repro for PR #100 (v6.5.0). Each test fails while its defect exists.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startServer } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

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

test("D10 (#15): light colour scheme leaves the modal palette unchanged", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", { serverOrigin: server.origin });
    try {
        await page.waitForSelector(".lista2t tr.lista2");
        await page.evaluate(() => window.__rbhlPanel.open());
        const panelBg = () =>
            page.evaluate(() => {
                for (const el of document.querySelectorAll("*")) {
                    const p = el.shadowRoot && el.shadowRoot.querySelector(".panel");
                    if (p) return getComputedStyle(p).backgroundColor;
                }
                return null;
            });
        await page.emulateMedia({ colorScheme: "dark" });
        const dark = await panelBg();
        await page.emulateMedia({ colorScheme: "light" });
        const light = await panelBg();
        assert.ok(dark, "precondition: panel found");
        // before this PR the panel had one (dark) palette in every scheme; issue #15 requires
        // "Light mode remains unchanged or visually equivalent"
        assert.equal(light, dark, "light-scheme users get a different (light) modal palette");
    } finally {
        await context.close();
    }
});
