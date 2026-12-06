// D7: issue #12 acceptance "A modal setting can enable verbose logging". The PR only adds a
// userscript-manager menu command; neither modal (GM_config "Rarbg options" nor the
// RBHighlighter panel) offers a debug control. Opens both modals in the fixture harness and
// looks for any control mentioning debug/verbose/logging. Exits 1 while none exists.
import { startServer } from "../../test/harness/server.mjs";
import { launchBrowser, openWithUserscript } from "../../test/harness/loader.mjs";
const server = await startServer();
const browser = await launchBrowser();
const { page } = await openWithUserscript(browser, server.origin + "/torrents.php");
const found = await page.evaluate(async () => {
    const hits = [];
    const scan = (root, where) => {
        if (!root) return;
        for (const el of root.querySelectorAll("input,select,textarea,label,button")) {
            const t = (el.textContent + " " + (el.id || "") + " " + (el.name || "") + " " + (el.title || "")).toLowerCase();
            if (/debug|verbose|logging/.test(t)) hits.push(where + ": " + t.trim().slice(0, 80));
        }
    };
    try { unsafeWindow.__rbhlPanel && unsafeWindow.__rbhlPanel.open(); } catch (e) {}
    try { GM_config.open(); } catch (e) {}
    await new Promise((r) => setTimeout(r, 800));
    scan(document, "document");
    const fr = document.querySelector("iframe#GM_config");
    if (fr && fr.contentDocument) scan(fr.contentDocument, "GM_config");
    return { hits, gmcfg: !!document.querySelector("#GM_config"), panel: !!unsafeWindow.__rbhlPanel };
});
await browser.close(); await server.close();
console.log(JSON.stringify(found));
process.exit(found.hits.length ? 0 : 1);
