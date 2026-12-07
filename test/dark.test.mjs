// Dark-mode awareness (#15): dark-scheme users get dark native widgets in the panel,
// while light mode stays unchanged (the panel palette is the same dark one as before).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { startServer } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

const src = readFileSync(new URL("../rarbg-enhancer.user.js", import.meta.url), "utf8");

test("panel stylesheet declares color-scheme: dark under prefers-color-scheme: dark", () => {
    const start = src.indexOf("@media (prefers-color-scheme: dark)");
    assert.ok(start > 0, "missing prefers-color-scheme: dark block");
    const block = src.slice(start, src.indexOf('"}"', start));
    assert.match(block, /:host \{ color-scheme: dark; \}/);
    assert.ok(!/document\.body|\bbody \{/.test(block), "must not restyle the site page");
});

test("no light-scheme override repaints the panel (light mode remains unchanged)", () => {
    assert.ok(!src.includes("@media (prefers-color-scheme: light)"), "light override changes the modal palette");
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

// Folded in from the PR #100 review round 4 (formerly test/review-pr100-r4.test.mjs).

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
