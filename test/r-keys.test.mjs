// Keyboard shortcuts (#17): key -> action mapping, typing suppression, live behaviour.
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

const open = () => openWithUserscript(browser, SITE_ORIGIN + "/torrents.php", { serverOrigin: server.origin });

test("keys map to the right actions", async () => {
    const { page, context } = await open();
    try {
        const out = await page.evaluate(() => {
            const a = window.__rbhlKeys.action;
            const map = {};
            for (const k of ["h", "H", "m", "M", "/", "j", "J", "k", "K", "x"])
                map[k] = a({ key: k, target: document.body });
            return map;
        });
        assert.deepEqual(out, {
            h: "toggleHide",
            H: "toggleHide",
            m: "togglePanel",
            M: "togglePanel",
            "/": "focusSearch",
            j: "nextRow",
            J: "nextRow",
            k: "prevRow",
            K: "prevRow",
            x: null,
        });
    } finally {
        await context.close();
    }
});

test("keys are suppressed while typing and with modifiers", async () => {
    const { page, context } = await open();
    try {
        const out = await page.evaluate(() => {
            const a = window.__rbhlKeys.action;
            const mk = (tag) => document.createElement(tag);
            const ce = mk("div");
            Object.defineProperty(ce, "isContentEditable", { value: true });
            return [
                a({ key: "h", target: mk("input") }),
                a({ key: "j", target: mk("textarea") }),
                a({ key: "k", target: mk("select") }),
                a({ key: "m", target: ce }),
                a({ key: "h", ctrlKey: true, target: document.body }),
                a({ key: "/", metaKey: true, target: document.body }),
            ];
        });
        assert.deepEqual(out, [null, null, null, null, null, null]);
    } finally {
        await context.close();
    }
});

test("J/K select visible rows, H toggles hidden state, M toggles modal, typing in search is untouched", async () => {
    const { page, context } = await open();
    try {
        await page.waitForSelector(".lista2t tr.lista2");
        await page.locator("body").click({ position: { x: 1, y: 1 } });
        await page.keyboard.press("j");
        const rows = await page.locator(".lista2t tr.lista2").count();
        assert.ok(rows > 1);
        assert.equal(await page.locator("tr.rbhl-kb-sel").count(), 1);
        const first = await page.evaluate(() =>
            [...document.querySelectorAll(".lista2t tr.lista2")].indexOf(document.querySelector("tr.rbhl-kb-sel"))
        );
        await page.keyboard.press("j");
        const second = await page.evaluate(() =>
            [...document.querySelectorAll(".lista2t tr.lista2")].indexOf(document.querySelector("tr.rbhl-kb-sel"))
        );
        assert.equal(second, first + 1);
        await page.keyboard.press("k");
        const back = await page.evaluate(() =>
            [...document.querySelectorAll(".lista2t tr.lista2")].indexOf(document.querySelector("tr.rbhl-kb-sel"))
        );
        assert.equal(back, first);

        const before = await page.evaluate(() => window.__rbhl.settings.hideBelow);
        await page.keyboard.press("h");
        assert.equal(await page.evaluate(() => window.__rbhl.settings.hideBelow), !before);
        await page.keyboard.press("h");
        assert.equal(await page.evaluate(() => window.__rbhl.settings.hideBelow), before);

        await page.keyboard.press("m");
        assert.equal(await page.evaluate(() => window.__rbhlPanel.isOpen()), true);
        await page.keyboard.press("m");
        assert.equal(await page.evaluate(() => window.__rbhlPanel.isOpen()), false);

        await page.keyboard.press("/");
        assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.id), "searchinput");
        await page.keyboard.type("hmjk/");
        assert.equal(await page.inputValue("#searchinput"), "hmjk/");
        assert.equal(await page.evaluate(() => window.__rbhlPanel.isOpen()), false);
    } finally {
        await context.close();
    }
});

// Folded in from the PR #100 review round 2 (formerly test/review-pr100-r2.test.mjs).

test("D3 (#17 x #22): typing in the modal's spam-keywords field must not fire H/M/J/K shortcuts", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", { serverOrigin: server.origin });
    try {
        await page.waitForSelector(".lista2t tr.lista2");
        await page.evaluate(() => window.__rbhlPanel.open());
        const hideBefore = await page.evaluate(() => window.__rbhl.settings.hideBelow);
        const input = page.locator("#rbhl-spamKeywords");
        await input.click();
        await page.keyboard.type("hdcam");
        assert.equal(await input.inputValue(), "hdcam", "characters typed into the field were swallowed");
        assert.equal(await page.evaluate(() => window.__rbhlPanel.isOpen()), true, "typing 'm' closed the panel");
        assert.equal(await page.evaluate(() => window.__rbhl.settings.hideBelow), hideBefore, "typing 'h' toggled hide-below");
    } finally {
        await context.close();
    }
});
