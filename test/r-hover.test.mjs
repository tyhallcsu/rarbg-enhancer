// Unit tests for the row-tooltip content builder between // @@tip-begin and // @@tip-end.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@tip-begin");
const b = src.indexOf("// @@tip-end");
assert.ok(a > -1 && b > a, "tip markers present");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src.slice(a, b) + "\nthis.api={rowTipFields,rowTipLines};", ctx);
const { rowTipFields, rowTipLines } = ctx.api;
const plain = (v) => JSON.parse(JSON.stringify(v));

const cells = [
    { text: "", links: "" }, // cat icon
    { text: " Fake.Title.1080p ", links: "Fake.Title.1080p" },
    { text: "Movies/HEVC", links: "Movies/HEVC" },
    { text: "2026-01-02 03:04:05", links: "" },
    { text: "643.3 MB", links: "" },
    { text: "12\n ", links: "" },
    { text: "3", links: "" },
    { text: "FakeUploader", links: "" },
];

test("fields are classified from a full row", () => {
    const f = plain(rowTipFields("Fake.Title.1080p", cells));
    assert.deepEqual(f, {
        title: "Fake.Title.1080p",
        category: "Movies/HEVC",
        date: "2026-01-02 03:04:05",
        size: "643.3 MB",
        seeders: "12",
        leechers: "3",
        uploader: "FakeUploader",
    });
});

test("lines are ordered and empty fields skipped", () => {
    assert.deepEqual(plain(rowTipLines(rowTipFields("t", cells))), [
        ["Size", "643.3 MB"],
        ["S/L", "12 / 3"],
        ["Category", "Movies/HEVC"],
        ["Uploader", "FakeUploader"],
        ["Date", "2026-01-02 03:04:05"],
    ]);
    assert.deepEqual(plain(rowTipLines(rowTipFields("t", []))), []);
    assert.deepEqual(plain(rowTipLines(rowTipFields("t", undefined))), []);
});

test("markup is kept as inert text (builder never parses HTML)", () => {
    const f = rowTipFields("x", [
        { text: "<img src=x onerror=1>", links: "" },
        { text: "1.0 GB", links: "" },
    ]);
    assert.equal(f.size, "1.0 GB");
    assert.equal(f.category, "");
});
