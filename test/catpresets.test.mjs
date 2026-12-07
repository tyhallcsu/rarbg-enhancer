// Unit tests for per-category default presets (#25): the @@catpresets region, run through vm
// on its own (it has no dependency on @@filters / @@presets).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const region = (name) => {
    const a = src.indexOf(`// @@${name}-begin`);
    const b = src.indexOf(`// @@${name}-end`);
    assert.ok(a > -1 && b > a, `${name} markers present`);
    return src.slice(a, b);
};
const ctx = {};
vm.createContext(ctx);
vm.runInContext(
    region("catpresets") +
        "\nthis.api={RB_CATPRESET_CATS,catPageCategory,catPresetCat,catPresetLabel,catPresetsEmpty,catPresetsLoad," +
        "catPresetsSet,catPresetsSetAuto,catPresetsFor,catPresetsPrune,catPresetsHasAny,catPresetsAutoOn,catPresetResolve,catPresetSession};",
    ctx
);
const {
    RB_CATPRESET_CATS,
    catPageCategory,
    catPresetCat,
    catPresetLabel,
    catPresetsEmpty,
    catPresetsLoad,
    catPresetsSet,
    catPresetsSetAuto,
    catPresetsFor,
    catPresetsPrune,
    catPresetsHasAny,
    catPresetsAutoOn,
    catPresetResolve,
    catPresetSession,
} = ctx.api;
// objects made inside the vm have another realm's prototypes: compare as JSON
const plain = (o) => JSON.parse(JSON.stringify(o));
const PRESETS = {
    v: 1,
    presets: [
        { id: "pa", name: "HD movies", filters: { include: "1080p" } },
        { id: "pb", name: "Small", filters: { maxSize: "2 GB" } },
    ],
};

test("category list: the eight supported categories, in UI order", () => {
    assert.deepEqual(
        plain(RB_CATPRESET_CATS).map((c) => c.label),
        ["Movies", "TV", "Games", "Music", "Software", "Anime", "XXX", "Other"]
    );
    assert.equal(catPresetLabel("software"), "Software");
    assert.equal(catPresetLabel("nope"), "");
    assert.equal(catPresetCat("Apps"), "software");
    assert.equal(catPresetCat("TV Shows"), "tv");
    assert.equal(catPresetCat("documentaries"), "other");
    assert.equal(catPresetCat("catalog"), "");
    assert.equal(catPresetCat(null), "");
});

test("catPageCategory: rargb.to listing paths (page 1, page N, with a search query)", () => {
    const cases = [
        ["/movies/", "", "movies"],
        ["/movies/2/", "", "movies"],
        ["/movies", "", "movies"],
        ["/tv/", "", "tv"],
        ["/tv/7/", "?search=foo", "tv"],
        ["/games/", "", "games"],
        ["/music/", "", "music"],
        ["/apps/", "", "software"],
        ["/anime/", "", "anime"],
        ["/xxx/", "", "xxx"],
        ["/other/", "", "other"],
        ["/documentaries/", "", "other"],
        ["/MOVIES/", "", "movies"],
        ["/movies/hevc+x265/", "", "movies"],
        ["/movies/hevc%2Bx265/3/", "", "movies"],
        ["/tv/hd/", "", "tv"],
        ["/games/pc-game/", "", "games"],
    ];
    for (const [p, q, want] of cases) assert.equal(catPageCategory(p, q), want, `${p}${q}`);
});

test("catPageCategory: non-listing pages and unknown paths are not categories", () => {
    for (const p of ["/", "", "/torrents/2/", "/torrent/some-movie-123.html", "/catalog/", "/nonxxx/", "/movies/hd/x/", "/movies/2/3/", "/movies/2/hd/", "/movies/hd/2/3/", "/top100.php"])
        assert.equal(catPageCategory(p, ""), "", p);
    assert.equal(catPageCategory(null, null), "");
    assert.equal(catPageCategory(undefined, undefined), "");
});

test("catPageCategory: torrents.php / search category params (names, ids, arrays, umbrella 2)", () => {
    const cases = [
        ["/torrents.php", "?category=movies", "movies"],
        ["/torrents.php", "?category=2;18;41;49", "tv"],
        ["/torrents.php", "?category=17", "movies"],
        ["/torrents.php", "?category=2;4", "xxx"],
        ["/torrents.php", "?category=2;27;28;29;30;31;53", "games"],
        ["/torrents.php", "?category=2;23;24;25;26", "music"],
        ["/torrents.php", "?category=2;33;34;43", "software"],
        ["/torrents.php", "?category%5B%5D=48&category%5B%5D=17", "movies"],
        ["/search/", "?search=x&category[]=movies", "movies"],
        // mixed categories, the bare umbrella, unknown ids and no params are not one category
        ["/torrents.php", "?category=17;18", ""],
        ["/torrents.php", "?category=2", ""],
        ["/torrents.php", "?category=999", ""],
        ["/torrents.php", "", ""],
        ["/torrents.php", "?search=movies", ""],
        ["/torrents.php", "?category=%E0%A4%A", ""],
    ];
    for (const [p, q, want] of cases) assert.equal(catPageCategory(p, q), want, `${p}${q}`);
});

test("catPresetsLoad: nothing stored -> empty v1 store, auto on, no error", () => {
    for (const raw of [null, undefined, ""]) {
        assert.deepEqual(plain(catPresetsLoad(raw)), { store: { v: 1, auto: true, map: {} }, migrated: false, error: "" });
    }
});

test("catPresetsLoad: v1 store is read; bad keys / ids are dropped, never throws", () => {
    const r = catPresetsLoad({
        v: 1,
        auto: false,
        map: { movies: "pa", TV: "pb", bogus: "pa", games: 5, music: "has space", anime: "" },
    });
    assert.equal(r.error, "");
    assert.equal(r.migrated, false);
    assert.deepEqual(plain(r.store), { v: 1, auto: false, map: { movies: "pa", tv: "pb" } });
    // JSON text works too
    assert.deepEqual(plain(catPresetsLoad(JSON.stringify({ v: 1, map: { xxx: "pa" } })).store), { v: 1, auto: true, map: { xxx: "pa" } });
});

test("catPresetsLoad: old (pre-versioned) schemas are migrated to v1", () => {
    let r = catPresetsLoad({ map: { movies: "pa" }, auto: false });
    assert.equal(r.migrated, true);
    assert.equal(r.error, "");
    assert.deepEqual(plain(r.store), { v: 1, auto: false, map: { movies: "pa" } });
    r = catPresetsLoad({ movies: "pa", apps: "pb" });
    assert.equal(r.migrated, true);
    assert.deepEqual(plain(r.store), { v: 1, auto: true, map: { movies: "pa", software: "pb" } });
    r = catPresetsLoad({ v: 0, map: { tv: "pb" } });
    assert.deepEqual(plain(r.store.map), { tv: "pb" });
});

test("catPresetsLoad: garbage / future versions -> empty store + error, never throws", () => {
    const bad = ["{not json", 42, true, [], ["movies"], { v: 2, map: { movies: "pa" } }, { v: "1", map: {} }, { v: 1, map: [] }];
    for (const raw of bad) {
        let r;
        assert.doesNotThrow(() => (r = catPresetsLoad(raw)), JSON.stringify(raw));
        assert.deepEqual(plain(r.store.map), {}, JSON.stringify(raw));
        assert.equal(r.store.v, 1);
    }
    assert.match(catPresetsLoad("{not json").error, /not valid JSON/);
    assert.match(catPresetsLoad({ v: 2, map: {} }).error, /unsupported version \(2\)/);
    assert.match(catPresetsLoad(42).error, /unknown format/);
    // v:1 with a non-object map is readable (just empty)
    assert.equal(catPresetsLoad({ v: 1, map: [] }).error, "");
});

test("catPresetsSet / SetAuto return new stores; one preset per category, many categories per preset", () => {
    const e = catPresetsEmpty();
    let s = catPresetsSet(e, "movies", "pa");
    s = catPresetsSet(s, "TV", "pa");
    s = catPresetsSet(s, "music", "pb");
    assert.deepEqual(plain(e.map), {}, "input not mutated");
    assert.deepEqual(plain(s.map), { movies: "pa", tv: "pa", music: "pb" });
    assert.deepEqual(plain(catPresetsFor(s, "pa")), ["movies", "tv"]);
    assert.deepEqual(plain(catPresetsFor(s, "pb")), ["music"]);
    assert.deepEqual(plain(catPresetsFor(s, "zz")), []);
    s = catPresetsSet(s, "movies", "pb"); // re-map replaces
    assert.equal(s.map.movies, "pb");
    s = catPresetsSet(s, "movies", ""); // "" removes
    assert.equal(s.map.movies, undefined);
    s = catPresetsSet(s, "nope", "pa"); // unknown category ignored
    assert.deepEqual(plain(s.map), { tv: "pa", music: "pb" });
    s = catPresetsSet(s, "games", "bad id!"); // invalid id removes / ignores
    assert.equal(s.map.games, undefined);
    assert.equal(catPresetsSetAuto(s, false).auto, false);
    assert.equal(s.auto, true, "SetAuto returns a copy");
    // garbage input store never throws
    assert.deepEqual(plain(catPresetsSet(null, "tv", "pa")), { v: 1, auto: true, map: { tv: "pa" } });
});

test("mapping is by preset id: a rename keeps it, a deleted preset is pruned", () => {
    let s = catPresetsSet(catPresetsSet(catPresetsEmpty(), "movies", "pa"), "tv", "pb");
    // renaming "pa" changes only its name in the presets store: the mapping still resolves
    const renamed = { v: 1, presets: [{ ...PRESETS.presets[0], name: "Renamed" }, PRESETS.presets[1]] };
    assert.equal(catPresetResolve(s, "movies", renamed).name, "Renamed");
    s = catPresetsPrune(s, ["pb"]);
    assert.deepEqual(plain(s.map), { tv: "pb" });
    assert.deepEqual(plain(catPresetsPrune(s, []).map), {});
    assert.deepEqual(plain(catPresetsPrune(s, null).map), {});
});

test("auto-apply: default ON only matters once a mapping exists; toggle off -> nothing resolves", () => {
    const e = catPresetsEmpty();
    assert.equal(e.auto, true);
    assert.equal(catPresetsHasAny(e), false);
    assert.equal(catPresetsAutoOn(e), false, "no mappings -> no-op");
    assert.equal(catPresetResolve(e, "movies", PRESETS), null);
    const s = catPresetsSet(e, "movies", "pa");
    assert.equal(catPresetsAutoOn(s), true);
    assert.equal(catPresetResolve(s, "movies", PRESETS).id, "pa");
    assert.equal(catPresetResolve(s, "tv", PRESETS), null, "unmapped category");
    assert.equal(catPresetResolve(s, "", PRESETS), null, "not a category page");
    assert.equal(catPresetResolve(catPresetsSetAuto(s, false), "movies", PRESETS), null, "toggle off");
    assert.equal(catPresetResolve(catPresetsSet(e, "movies", "gone"), "movies", PRESETS), null, "missing preset");
    assert.equal(catPresetResolve(s, "movies", null), null);
    assert.equal(catPresetResolve(s, "movies", { presets: "x" }), null);
});

test("catPresetSession: sanitizes per-tab overrides (of) and never throws; older ov / prev state is dropped", () => {
    for (const raw of [null, "{bad", "[1]", 5, { of: [] }, { of: "x" }]) assert.deepEqual(plain(catPresetSession(raw)), { of: {} }, JSON.stringify(raw));
    const r = catPresetSession(
        JSON.stringify({ ov: { movies: 1, tv: 1 }, prev: { movies: { v: 1, include: "x" } }, of: { movies: { v: 1, maxSize: "9 GB" }, TV: { v: 1 }, nope: { v: 1 }, music: "x", games: [] } })
    );
    assert.deepEqual(plain(r), { of: { movies: { v: 1, maxSize: "9 GB" }, tv: { v: 1 } } });
});

// D4 (review round 3): on live rargb.to every row's category icon links to a subcategory listing
// such as /movies/hevc+x265/ (test/fixtures/live/rargb-movies-p1.html). Those pages list only that
// category, so the category's preset applies there too.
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
        ["/music/mp3/4/", "music"],
        ["/apps/pc-software/", "software"],
    ];
    for (const [p, want] of cases) assert.equal(catPageCategory(p, ""), want, p);
});
