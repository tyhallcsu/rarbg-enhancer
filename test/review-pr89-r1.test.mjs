// Reviewer proof (r1) for PR #89. Fails while the defect exists.
//
// D1: after the empty-page notice, the user clicks "Load more". The retry hits the
// same empty URL; showEmptyPage() returns early because .rb-empty-page already
// exists, so it never sets canLoad=false nor re-offers "Load more". canLoad stays
// true, so every scroll re-fetches the empty page with no bound, and the user is
// left with no retry control.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { launchBrowser, openWithUserscript } from "./harness/loader.mjs";

const fx = (n) => readFileSync(fileURLToPath(new URL(`./fixtures/page${n}.html`, import.meta.url)), "utf8");
const PAGE1 = fx(1);
// page 2 is a site "Index page": same layout, zero torrent rows
const EMPTY = fx(2).replace(/<tr class="lista2">[\s\S]*?<\/tr>/g, "");

let server;
let origin;
let browser;
const requests = [];

before(async () => {
    server = http.createServer((req, res) => {
        const url = new URL(req.url, "http://127.0.0.1");
        requests.push(url.pathname + url.search);
        if (url.pathname === "/torrents.php") {
            const page = url.searchParams.get("page") || "1";
            res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
            res.end(page === "1" ? PAGE1 : EMPTY);
            return;
        }
        res.writeHead(404);
        res.end("not found");
    });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    origin = `http://127.0.0.1:${server.address().port}`;
    browser = await launchBrowser();
});

after(async () => {
    if (browser) await browser.close();
    if (server) await new Promise((r) => server.close(r));
});

const emptyHits = () => requests.filter((r) => r === "/torrents.php?page=2").length;

async function scrollRounds(page, n) {
    for (let i = 0; i < n; i++) {
        // the fixture fits in the viewport, so fire the scroll event InfiniteScroll listens for
        await page.evaluate(() => {
            window.scrollTo(0, document.documentElement.scrollHeight);
            window.dispatchEvent(new Event("scroll"));
        });
        await page.waitForTimeout(400);
    }
}

test("D1: Load more on an empty page keeps a retry control and does not refetch on every scroll", async () => {
    requests.length = 0;
    const { page, context } = await openWithUserscript(browser, origin + "/torrents.php");
    try {
        // auto-load + one automatic retry -> empty-page notice + Load more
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
