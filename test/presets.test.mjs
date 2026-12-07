// Unit tests for saved filter presets (#10): the @@presets region (with @@filters, whose
// filterNormalize it uses), run through vm.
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
    region("filters") +
        "\n" +
        region("presets") +
        "\nthis.api={presetsEmpty,presetsLoad,presetCheckName,presetAdd,presetRename,presetDelete,presetFind,presetMatching,filterDefaults};",
    ctx
);
const {
    presetsEmpty,
    presetsLoad,
    presetCheckName,
    presetAdd,
    presetRename,
    presetDelete,
    presetFind,
    presetMatching,
} = ctx.api;
// objects made inside the vm have another realm's prototypes: compare as JSON
const plain = (o) => JSON.parse(JSON.stringify(o));
const T0 = 1765000000000;

const fresh = () => presetsEmpty();
const withTwo = () => {
    let s = presetAdd(fresh(), "Movies 1080p", { include: "1080p", minSeeders: 10 }, T0).store;
    s = presetAdd(s, "TV", { hideCats: ["4"] }, T0 + 1000).store;
    return s;
};

test("presetsLoad: nothing stored is an empty store without a notice", () => {
    for (const raw of [null, undefined, ""]) {
        const r = presetsLoad(raw);
        assert.deepEqual(plain(r), { store: { v: 1, presets: [] }, skipped: 0, error: "" });
    }
});

test("presetsLoad: wrong version / non-object / non-array presets never throw and report an error", () => {
    const bad = [
        { v: 2, presets: [] },
        { presets: [] },
        { v: "1", presets: [] },
        { v: 1 },
        { v: 1, presets: {} },
        { v: 1, presets: "x" },
        [],
        [1, 2],
        42,
        true,
        "not json {",
        '{"v":3,"presets":[]}',
    ];
    for (const raw of bad) {
        let r;
        assert.doesNotThrow(() => (r = presetsLoad(raw)), JSON.stringify(raw));
        assert.ok(r.error, `expected an error for ${JSON.stringify(raw)}`);
        assert.deepEqual(plain(r.store), { v: 1, presets: [] });
    }
    assert.match(presetsLoad({ v: 2, presets: [] }).error, /unsupported version \(2\)/);
});

test("presetsLoad: bad single presets are skipped, good ones kept and normalized", () => {
    const raw = {
        v: 1,
        presets: [
            { id: "pa", name: "  Good  ", filters: { minSeeders: "5", bogus: 1 }, created: T0 },
            null,
            "x",
            [],
            { id: "pb", name: "No filters" },
            { id: "pc", name: "Array filters", filters: [] },
            { id: "", name: "Empty id", filters: {} },
            { id: "bad id!", name: "Bad id", filters: {} },
            { id: 7, name: "Numeric id", filters: {} },
            { id: "pd", name: "   ", filters: {} },
            { id: "pe", name: "x".repeat(41), filters: {} },
            { id: "pa", name: "Duplicate id", filters: {} },
            { id: "pf", name: "GOOD", filters: {} },
            { id: "pg", name: "Second", filters: { include: "720p" } },
        ],
    };
    const r = presetsLoad(raw);
    assert.equal(r.error, "");
    assert.equal(r.skipped, 12);
    assert.deepEqual(
        plain(r.store.presets).map((p) => [p.id, p.name]),
        [
            ["pa", "Good"],
            ["pg", "Second"],
        ]
    );
    const good = plain(r.store.presets[0]);
    assert.equal(good.filters.v, 1);
    assert.equal(good.filters.minSeeders, 5);
    assert.equal(good.filters.bogus, undefined);
    assert.equal(good.created, T0);
    assert.equal(plain(r.store.presets[1]).created, 0, "missing created defaults to 0");
});

test("presetsLoad: accepts a JSON string (GM storage may hand one back)", () => {
    const s = withTwo();
    const r = presetsLoad(JSON.stringify(s));
    assert.equal(r.error, "");
    assert.deepEqual(plain(r.store), plain(s));
});

test("presetCheckName: trimmed, non-empty, <= 40 chars, unique case-insensitively", () => {
    const s = withTwo();
    assert.deepEqual(plain(presetCheckName(s, "  New   one ")), { name: "New one", error: "" });
    assert.match(presetCheckName(s, "   ").error, /Enter a name/);
    assert.match(presetCheckName(s, null).error, /Enter a name/);
    assert.match(presetCheckName(s, "y".repeat(41)).error, /longer than 40/);
    assert.equal(presetCheckName(s, "y".repeat(40)).error, "");
    assert.match(presetCheckName(s, "movies 1080P").error, /already exists/);
    assert.match(presetCheckName(s, " tv ").error, /already exists/);
    const tvId = s.presets[1].id;
    assert.equal(presetCheckName(s, "tv", tvId).error, "", "renaming a preset to its own name (other case) is fine");
});

test("presetAdd: stores a normalized snapshot; ids unique; store not mutated", () => {
    const s0 = fresh();
    const r = presetAdd(s0, " Movies ", { maxSize: "5 GB", junk: "x" }, T0);
    assert.equal(r.error, "");
    assert.equal(s0.presets.length, 0, "input store untouched");
    const p = plain(r.preset);
    assert.equal(p.name, "Movies");
    assert.equal(p.created, T0);
    assert.match(p.id, /^[A-Za-z0-9_-]{1,64}$/);
    assert.equal(p.filters.maxSize, "5 GB");
    assert.equal(p.filters.junk, undefined);
    // same timestamp twice still yields unique ids
    const r2 = presetAdd(r.store, "Other", {}, T0);
    assert.equal(r2.error, "");
    assert.notEqual(r2.preset.id, r.preset.id);
    assert.equal(r2.store.presets.length, 2);
    // snapshot: later edits to the source object do not leak in
    const src2 = { include: "a" };
    const r3 = presetAdd(r2.store, "Snap", src2, T0 + 5);
    src2.include = "b";
    assert.equal(presetFind(r3.store, r3.preset.id).filters.include, "a");
    // duplicates / empty names refused, store returned unchanged
    const dup = presetAdd(r3.store, "movies", {}, T0);
    assert.match(dup.error, /already exists/);
    assert.equal(dup.preset, null);
    assert.equal(dup.store, r3.store);
    // the result reloads cleanly
    const back = presetsLoad(plain(r3.store));
    assert.equal(back.error, "");
    assert.equal(back.skipped, 0);
    assert.equal(back.store.presets.length, 3);
});

test("presetRename / presetDelete: by id, with validation", () => {
    const s = withTwo();
    const [a, b] = s.presets;
    const r = presetRename(s, a.id, "  Films  ");
    assert.equal(r.error, "");
    assert.equal(presetFind(r.store, a.id).name, "Films");
    assert.equal(presetFind(s, a.id).name, "Movies 1080p", "input store untouched");
    assert.deepEqual(plain(presetFind(r.store, a.id).filters), plain(a.filters), "filters kept");
    assert.match(presetRename(s, a.id, "tv").error, /already exists/);
    assert.match(presetRename(s, a.id, "").error, /Enter a name/);
    assert.match(presetRename(s, "nope", "X").error, /not found/);
    const d = presetDelete(s, b.id);
    assert.equal(d.error, "");
    assert.deepEqual(
        plain(d.store.presets).map((p) => p.id),
        [a.id]
    );
    assert.equal(s.presets.length, 2, "input store untouched");
    assert.match(presetDelete(s, "nope").error, /not found/);
});

test("presetMatching: finds the preset equal to the current filter state", () => {
    const s = withTwo();
    const [a, b] = s.presets;
    assert.equal(presetMatching(s, { include: "1080p", minSeeders: "10" }), a.id);
    assert.equal(presetMatching(s, { hideCats: [4] }), b.id);
    assert.equal(presetMatching(s, {}), "");
    assert.equal(presetMatching(fresh(), {}), "");
    assert.equal(presetMatching(null, {}), "");
});

test("functions tolerate garbage stores without throwing", () => {
    for (const s of [null, undefined, {}, { presets: "x" }]) {
        assert.doesNotThrow(() => {
            presetFind(s, "a");
            presetCheckName(s, "a");
            presetAdd(s, "a", {}, T0);
            presetRename(s, "a", "b");
            presetDelete(s, "a");
            presetMatching(s, {});
        });
    }
    assert.equal(presetAdd(null, "a", {}, T0).store.presets.length, 1);
});
