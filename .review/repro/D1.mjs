// D1: server.mjs's derived pages only rewrite the FIRST #pager_links. The live pages carry two
// identical pagers (above and below the table), so the bottom pager of /movies/3/ still has a
// ">>" next link (to /movies/3/) and links up to /movies/100/, and the bottom pager of /tv/
// still points at /movies/N/. test/fixtures/live/README.md says /movies/3/ has "no next link,
// no >>" and /tv/ hrefs are /tv/N/. Exits 1 while the defect exists.
import { startServer } from "../../test/harness/server.mjs";

const s = await startServer();
const problems = [];
try {
    const pagers = (html) => [...html.matchAll(/<div id="pager_links">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
    const last = await (await fetch(s.origin + "/movies/3/")).text();
    pagers(last).forEach((p, i) => {
        if (p.includes("&gt;&gt;")) problems.push(`/movies/3/ pager #${i + 1} still has a >> next link`);
        if (/\/movies\/(?:[4-9]|\d\d+)\//.test(p)) problems.push(`/movies/3/ pager #${i + 1} links past page 3`);
    });
    const tv = await (await fetch(s.origin + "/tv/")).text();
    pagers(tv).forEach((p, i) => {
        if (p.includes("/movies/")) problems.push(`/tv/ pager #${i + 1} still links /movies/N/`);
    });
} finally {
    await s.close();
}
if (problems.length) {
    console.error("FAIL\n" + problems.join("\n"));
    process.exit(1);
}
console.log("OK");
