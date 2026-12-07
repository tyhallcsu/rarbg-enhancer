import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@antispam-begin");
const b = src.indexOf("// @@antispam-end");
assert.ok(a > -1 && b > a, "antispam markers present");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(
    src.slice(a, b) + "\nthis.api={spamScore,parseSizeBytes,spamCategoryKind,parseSpamKeywords,RB_SPAM_WEIGHTS};",
    ctx
);
const { spamScore, parseSizeBytes, spamCategoryKind, parseSpamKeywords } = ctx.api;

const GB = 1073741824;
const MB = 1048576;
const YEAR = 2026;

// fake fixture rows (titles/uploaders are invented)
const clean = {
    title: "Example.Movie.2024.1080p.WEB-DL.DDP5.1.H.264-FAKEGRP",
    size: 4.2 * GB,
    seeders: 120,
    leechers: 14,
    kind: "movies",
    uploader: "FakeGrp",
};
const spammy = {
    title: "Example.Movie.2029.2160p.1080p.WEB-DL.x265.exe password in www.example-fake.xyz",
    size: 45 * MB,
    seeders: 0,
    leechers: 300,
    kind: "movies",
    uploader: "user8812345",
};

test("clean row scores low (0)", () => {
    const r = spamScore(clean, { year: YEAR });
    assert.equal(r.score, 0, JSON.stringify(r.reasons));
});

test("spammy row scores high and lists every reason", () => {
    const r = spamScore(spammy, { year: YEAR });
    assert.ok(r.score >= 60, `score ${r.score}`);
    assert.equal(r.score, 100, "capped at 100");
    const text = r.reasons.join("|");
    for (const w of ["executable", "bait", "website", "too small", "ratio", "future", "resolutions", "uploader"]) {
        assert.ok(text.includes(w), `missing reason ${w}: ${text}`);
    }
});

test("0 seeders on a huge release is flagged", () => {
    const r = spamScore({ ...clean, title: "Some.Pack.2020", size: 80 * GB, seeders: 0, leechers: 2 }, { year: YEAR });
    assert.ok(
        r.reasons.some((x) => x.startsWith("0 seeders")),
        JSON.stringify(r.reasons)
    );
});

test("software / games are not penalised for .exe or keygen", () => {
    const r = spamScore(
        {
            title: "FakeApp.v1.2.Setup.exe incl keygen",
            size: 80 * MB,
            seeders: 40,
            leechers: 5,
            kind: "software",
            uploader: "x",
        },
        { year: YEAR }
    );
    assert.equal(r.score, 0, JSON.stringify(r.reasons));
});

test("tv season packs may be large", () => {
    const r = spamScore({ ...clean, title: "Fake.Show.S03.2160p.WEB-DL", size: 90 * GB, kind: "tv" }, { year: YEAR });
    assert.equal(r.score, 0, JSON.stringify(r.reasons));
});

test("user keywords add score", () => {
    const kw = parseSpamKeywords(" Free Download , ,x, hdcam ");
    assert.deepEqual([...kw], ["free download", "hdcam"]);
    const r = spamScore({ ...clean, title: clean.title + " HDCAM" }, { year: YEAR, keywords: kw });
    assert.equal(r.score, 25);
});

test("size parser", () => {
    assert.equal(parseSizeBytes("643.3 MB"), 643.3 * MB);
    assert.equal(parseSizeBytes("1.25 GB"), 1.25 * GB);
    assert.equal(parseSizeBytes("2 GiB"), 2 * GB);
    assert.ok(Number.isNaN(parseSizeBytes("--")));
});

test("category kind from rargb hrefs and cat_new codes", () => {
    assert.equal(spamCategoryKind("/movies/hd/ Movies /HEVC/x265"), "movies");
    assert.equal(spamCategoryKind("/static/images/categories/cat_new41.gif"), "tv");
    assert.equal(spamCategoryKind("cat_new33"), "software");
    assert.equal(spamCategoryKind("/music/flac/"), "music");
    assert.equal(spamCategoryKind(""), "other");
});

test("settings, defaults and panel controls are wired", () => {
    const m = src.match(/var DEFAULTS = \{([\s\S]*?)\};/);
    const defaults = vm.runInNewContext("({" + m[1] + "})");
    assert.equal(defaults.spamEnabled, true);
    assert.equal(defaults.spamHide, false, "hiding is opt-in");
    assert.equal(typeof defaults.spamThreshold, "number");
    for (const k of ["spamEnabled", "spamThreshold", "spamHide", "spamKeywords"]) {
        assert.ok(src.includes(`data-key="${k}"`), `panel control ${k}`);
        assert.ok(src.includes(`rbhl_${k}`), `storage key rbhl_${k}`);
    }
    // spam-hidden rows reuse the existing hideBelow mechanism
    assert.match(src, /spamHide && spam >= s\.spamThreshold\)[\s\S]{0,200}data-rb-below/);
});

test("dotted scene names do not trip the url / exe / future checks", () => {
    for (const title of [
        "Kill.Me.Online.2020.1080p.BluRay",
        "The.Bat.Cave.2019.720p",
        "Blade.Runner.2049.2017.2160p",
    ]) {
        const r = spamScore({ ...clean, title }, { year: YEAR });
        assert.equal(r.score, 0, `${title}: ${JSON.stringify(r.reasons)}`);
    }
    const r = spamScore({ ...clean, title: "Some.Movie.2024 [fakesite.com]" }, { year: YEAR });
    assert.equal(r.score, 15);
});
