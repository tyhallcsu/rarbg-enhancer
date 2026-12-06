import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { test as btest, before, after } from "node:test";
import { startServer } from "./harness/server.mjs";
import { launchBrowser, openWithUserscript, SITE_ORIGIN } from "./harness/loader.mjs";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@pager-begin");
const b = src.indexOf("// @@pager-end");
assert.ok(a > -1 && b > a, "pager markers present");
const ctx = { URL };
vm.createContext(ctx);
vm.runInContext(src.slice(a, b) + "\nthis.api={rewriteTorrentsPhpPagerUrl};", ctx);
const rw = ctx.api.rewriteTorrentsPhpPagerUrl;

test("rewrites /torrents.php/N/ to /torrents/N/", () => {
    assert.equal(rw("https://rargb.to/torrents.php/2/"), "https://rargb.to/torrents/2/");
    assert.equal(rw("https://rargb.to/torrents.php/100"), "https://rargb.to/torrents/100/");
});

test("keeps search params", () => {
    assert.equal(rw("https://rargb.to/torrents.php/3/?search=x"), "https://rargb.to/torrents/3/?search=x");
});

test("leaves other URLs untouched", () => {
    for (const u of [
        "https://rargb.to/movies/2/",
        "https://rargb.to/search/2/?search=a",
        "https://rargb.to/torrents.php?page=2",
        "https://rargb.to/torrents.php",
        "https://rargb.to/torrents/2/",
    ]) {
        assert.equal(rw(u), u);
    }
});

test("bad input is returned as-is", () => {
    assert.equal(rw("not a url"), "not a url");
});

// Folded in from the PR #89 reviewer proof (D1): after the empty-page notice the user
// clicks "Load more"; the retry must keep a retry control and must not refetch the
// empty page on every scroll. /tv/N/ serves the real site's 0-row "Index page".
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

const emptyHits = () => server.requests.filter((r) => r === "/tv/2/").length;

async function scrollRounds(page, n) {
    for (let i = 0; i < n; i++) {
        await page.evaluate(() => {
            window.scrollTo(0, document.documentElement.scrollHeight);
            window.dispatchEvent(new Event("scroll"));
        });
        await page.waitForTimeout(400);
    }
}

btest("D1: Load more on an empty page keeps a retry control and does not refetch on every scroll", async () => {
    server.requests.length = 0;
    const { page, context } = await openWithUserscript(browser, SITE_ORIGIN + "/tv/", { serverOrigin: server.origin });
    try {
        await scrollRounds(page, 4);
        await page.waitForTimeout(800);
        assert.equal(await page.locator(".rb-empty-page").count(), 1, "empty-page notice shown");
        assert.equal(await page.locator(".rb-load-more a").count(), 1, "Load more offered");
        const beforeClick = emptyHits();

        await page.locator(".rb-load-more a").click();
        await page.waitForTimeout(1200);
        await scrollRounds(page, 10);

        const afterClick = emptyHits() - beforeClick;
        const loadMore = await page.locator(".rb-load-more a").count();
        assert.ok(
            loadMore === 1 && afterClick <= 2,
            `after one manual retry: Load more links=${loadMore} (want 1), ` +
                `extra fetches of the empty page=${afterClick} over 10 scrolls (want <=2)`
        );
    } finally {
        await context.close();
    }
});
