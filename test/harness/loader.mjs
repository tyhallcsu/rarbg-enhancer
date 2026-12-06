// Loads rarbg-enhancer.user.js into a Playwright Chromium page the way
// Tampermonkey would: GM_* stubs + @require libs (local copies in test/vendor)
// (resolved from the header) + the userscript, all in one function scope, injected at document-idle.
//
// Network policy: only the local fixture server is reachable. dyncdn.me image
// URLs get a 1x1 PNG, except the designated broken thumbnail (404). Every other
// external request is aborted, so tests never touch the internet.
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { basename, dirname, join } from "node:path";
import { chromium } from "playwright";
import { BROKEN_THUMB_ID } from "../fixtures/build-fixtures.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const USERSCRIPT = join(root, "rarbg-enhancer.user.js");

// ocrad.js (1.5 MB, captcha OCR only) is replaced by a stub; it is never used on list pages.
const STUBS = { "ocrad.js": "var OCRAD = function () { return ''; };" };

/**
 * Resolve the userscript's @require lines (in header order) to local copies in
 * test/vendor/<basename>. If the URL carries an SRI fragment (#sha256=...), the
 * local copy must match it, so a changed @require fails loudly instead of
 * silently testing against a stale library.
 */
function loadRequires(userscript) {
    const urls = [...userscript.matchAll(/^\/\/\s*@require\s+(\S+)/gm)].map((m) => m[1]);
    return urls.map((url) => {
        const [base, fragment = ""] = url.split("#");
        const name = basename(new URL(base).pathname);
        if (STUBS[name]) return STUBS[name];
        const file = join(root, "test", "vendor", name);
        if (!existsSync(file)) throw new Error(`@require ${url} has no local copy at test/vendor/${name}`);
        const buf = readFileSync(file);
        const sri = /sha256=([A-Za-z0-9+/=]+)/.exec(fragment);
        if (sri) {
            const got = createHash("sha256").update(buf).digest("base64");
            if (got !== sri[1]) throw new Error(`test/vendor/${name} sha256 ${got} != @require SRI ${sri[1]}`);
        }
        return buf.toString("utf8");
    });
}

const PNG_1x1 = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64"
);

export const BROKEN_THUMB_URL_PART = `/mimages/${BROKEN_THUMB_ID}/`;

const GM_STUBS = `
(function () {
    var store = Object.assign({ isFirstVisit: false }, window.__GM_PRESET__ || {});
    window.__GM_STORE__ = store;
    window.GM_getValue = function (k, d) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : d; };
    window.GM_setValue = function (k, v) { store[k] = v; };
    window.GM_deleteValue = function (k) { delete store[k]; };
    window.GM_listValues = function () { return Object.keys(store); };
    window.GM_download = function () {};
    window.GM_registerMenuCommand = function () {};
    window.GM_info = { script: { name: "rarbg-enhancer (test harness)", version: "test" } };
    window.GM_xmlhttpRequest = function (d) {
        var opts = { method: d.method || "GET", headers: d.headers || {}, body: d.data };
        fetch(d.url, opts).then(function (r) {
            return r.text().then(function (text) {
                var resp = { status: r.status, statusText: r.statusText, responseText: text, response: text,
                    finalUrl: r.url, readyState: 4, responseHeaders: "" };
                if (d.onload) d.onload(resp);
            });
        }).catch(function (e) { if (d.onerror) d.onerror({ error: String(e), status: 0 }); });
        return { abort: function () {} };
    };
    window.unsafeWindow = window;
})();
`;

function buildBundle() {
    const userscript = readFileSync(USERSCRIPT, "utf8");
    // Same shape as Tampermonkey's sandbox: @require libs and the script share one scope.
    return `${GM_STUBS}\n${loadRequires(userscript).join("\n;\n")}\n;(function () {\n${userscript}\n}).call(window);\n//# sourceURL=rarbg-enhancer.user.js`;
}

export async function launchBrowser() {
    // playwright is pinned to the version whose chromium build (1208) is
    // already in ~/Library/Caches/ms-playwright; it never downloads browsers itself.
    // CI installs that build with `npx playwright install --with-deps chromium`.
    return chromium.launch({ headless: true });
}

/**
 * Open a fixture page with the userscript injected.
 * @returns {{page, errors: string[], consoleErrors: string[], imageRequests: string[]}}
 */
export async function openWithUserscript(browser, url, { gmPreset = {} } = {}) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const fixtureOrigin = new URL(url).origin;
    const imageRequests = [];
    await context.route("**/*", (route) => {
        const req = route.request();
        const u = new URL(req.url());
        if (u.origin === fixtureOrigin) return route.continue();
        if (u.protocol === "data:") return route.continue();
        if (/(^|\.)dyncdn\.me$/.test(u.hostname)) {
            imageRequests.push(req.url());
            if (u.pathname.includes(BROKEN_THUMB_URL_PART)) return route.fulfill({ status: 404, body: "" });
            return route.fulfill({ status: 200, contentType: "image/png", body: PNG_1x1 });
        }
        return route.abort("blockedbyclient");
    });
    const page = await context.newPage();
    const errors = [];
    const consoleErrors = [];
    page.on("pageerror", (e) => errors.push(String(e && e.stack ? e.stack : e)));
    page.on("console", (m) => {
        if (process.env.HARNESS_DEBUG) console.log(`[page:${m.type()}]`, m.text().slice(0, 300));
        if (m.type() === "error") consoleErrors.push(m.text());
    });
    await page.addInitScript((preset) => {
        window.__GM_PRESET__ = preset;
    }, gmPreset);
    await page.goto(url, { waitUntil: "load" });
    // @run-at document-idle
    // Inline <script> runs synchronously on insertion; remove it right away (as
    // Tampermonkey does) so the script's own XPath text searches never see it.
    await page.evaluate((code) => {
        const s = document.createElement("script");
        s.textContent = code;
        document.head.appendChild(s);
        s.remove();
    }, buildBundle());
    // let $(document).ready + MutationObserver callbacks settle
    await page.waitForTimeout(500);
    return { page, context, errors, consoleErrors, imageRequests };
}
