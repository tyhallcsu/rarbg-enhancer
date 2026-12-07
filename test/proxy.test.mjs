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

test("(px1) ENABLE_IMAGE_PROXY defaults off, shows in the modal, and gates proxifyDescriptionThumbnails", async () => {
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/movies/", { serverOrigin: server.origin });
    try {
        await page.waitForSelector(".lista2t tr.lista2");
        await page.evaluate(() => window.__rbhlPanel.open());
        const box = page.locator("#rbhl-ENABLE_IMAGE_PROXY");
        assert.equal(await box.count(), 1, "toggle missing from the modal");
        assert.equal(await box.isChecked(), false, "must default to off");
        const run = () =>
            page.evaluate(() => {
                document.querySelectorAll("#rbhl-px").forEach((n) => n.remove());
                const d = document.createElement("div");
                d.id = "rbhl-px";
                d.innerHTML = '<a class="description-tb"><img src="https://i.example.invalid/x.jpg"></a>';
                document.body.append(d);
                window.__rbhlProxifyThumbs();
                return d.querySelector("img").getAttribute("src");
            });
        assert.equal(await run(), "https://i.example.invalid/x.jpg", "proxied while the toggle is off");
        await box.evaluate((el) => el.click());
        assert.equal(await run(), "https://proxy.duckduckgo.com/iu/?u=" + encodeURIComponent("https://i.example.invalid/x.jpg") + "&f=1");
    } finally {
        await context.close();
    }
});
