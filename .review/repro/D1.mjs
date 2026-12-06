// D1: a transient threat-defence redirect (302 -> /threat_defence.php, 200 captcha page)
// for a row's detail page is persisted in rbhl_thumb_cache as a permanent "no thumbnail" ("").
// The userscript itself handles threat_defence pages, so mirrors do serve them.
// Exits 1 while the defect exists, 0 once a non-detail response is not negative-cached.
import http from "node:http";
import { readFileSync } from "node:fs";
import { launchBrowser, openWithUserscript } from "../../test/harness/loader.mjs";
const page1 = readFileSync(new URL("../../test/fixtures/page1.html", import.meta.url));
const srv = http.createServer((req, res) => {
    const u = new URL(req.url, "http://x");
    if (u.pathname === "/torrents.php") {
        res.writeHead(200, { "content-type": "text/html" });
        return res.end(page1);
    }
    if (u.pathname.startsWith("/torrent/")) {
        res.writeHead(302, { location: "/threat_defence.php?defence=1" });
        return res.end();
    }
    if (u.pathname === "/threat_defence.php") {
        res.writeHead(200, { "content-type": "text/html" });
        return res.end('<html><body><form><img src="/threat_captcha.png"><input id="solve_string"></form></body></html>');
    }
    res.writeHead(404);
    res.end();
});
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const b = await launchBrowser();
let code = 0;
try {
    const { page, context } = await openWithUserscript(b, `http://127.0.0.1:${srv.address().port}/torrents.php`);
    await page.waitForTimeout(3000); // fetch + 1s debounced GM_setValue
    const cache = await page.evaluate(() => window.__GM_STORE__.rbhl_thumb_cache || {});
    const poisoned = Object.entries(cache).filter(([, v]) => Array.isArray(v) && v[0] === "");
    if (poisoned.length) {
        console.error("FAIL: threat-defence response cached as permanent 'no thumbnail':", JSON.stringify(poisoned));
        code = 1;
    } else console.log("ok: no negative cache entries from a non-detail response");
    await context.close();
} finally {
    await b.close();
    srv.close();
}
process.exit(code);
