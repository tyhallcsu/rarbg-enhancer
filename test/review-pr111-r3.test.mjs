// Review round 3 repro for PR #111 (per-category default presets, #25). Fails while the defect exists.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@catpresets-begin");
const b = src.indexOf("// @@catpresets-end");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src.slice(a, b) + "\nthis.catPageCategory = catPageCategory;", ctx);

// D4: on live rargb.to every row's category icon (and its "/HEVC/x265" label) links to a subcategory
// listing such as /movies/hevc+x265/ (see test/fixtures/live/rargb-movies-p1.html: <a href="/movies/hevc+x265/">
// <img src=".../cat_new17.gif">). Those pages list only Movies, yet catPageCategory() says "not a category",
// so the Movies preset is not applied there and catPresetAutoApply() swaps the user's own filters back in.
test("(D4) subcategory listings of a mapped category (/movies/hevc+x265/, /tv/hd/, page N) resolve to that category", () => {
    const fx = readFileSync(fileURLToPath(new URL("./fixtures/live/rargb-movies-p1.html", import.meta.url)), "utf8");
    assert.match(fx, /<a href="\/movies\/hevc\+x265\/"><img src="[^"]*cat_new17\.gif"/, "precondition: live rows link their category icon to the subcategory listing");
    const cases = [
        ["/movies/hevc+x265/", "movies"],
        ["/movies/hevc+x265/2/", "movies"],
        ["/movies/hd/", "movies"],
        ["/tv/hd/", "tv"],
        ["/games/pc-game/", "games"],
        ["/xxx/hentai/", "xxx"],
    ];
    for (const [p, want] of cases) assert.equal(ctx.catPageCategory(p, ""), want, p);
});
