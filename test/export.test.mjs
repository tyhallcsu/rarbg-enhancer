// Export-visible-results serializers (issue #24).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const src = readFileSync(fileURLToPath(new URL("../rarbg-enhancer.user.js", import.meta.url)), "utf8");
const a = src.indexOf("// @@export-begin");
const b = src.indexOf("// @@export-end");
assert.ok(a > -1 && b > a, "export markers present");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(src.slice(a, b) + "\nthis.api={toExportJson,toExportCsv,toExportText,csvEscape,EXPORT_FIELDS};", ctx);
const api = ctx.api;

const rows = [
    {
        title: 'Fake "Movie", 2020\nline2',
        pageUrl: "https://x.test/torrent/a.html",
        magnet: "magnet:?xt=urn:btih:AAA",
        category: "Movies",
        size: "1.5 GB",
        seeders: 12,
        leechers: "3",
        uploader: "fake",
    },
    { title: "Bare", pageUrl: "https://x.test/torrent/b.html", seeders: NaN, leechers: null },
];

test("csvEscape quotes commas, quotes, newlines", () => {
    assert.equal(api.csvEscape("plain"), "plain");
    assert.equal(api.csvEscape("a,b"), '"a,b"');
    assert.equal(api.csvEscape('say "hi"'), '"say ""hi"""');
    assert.equal(api.csvEscape("a\nb"), '"a\nb"');
});

test("JSON is valid, has every field, missing -> empty string", () => {
    const out = JSON.parse(api.toExportJson(rows));
    assert.equal(out.length, 2);
    assert.deepEqual(Object.keys(out[1]), Array.from(api.EXPORT_FIELDS));
    assert.equal(out[1].magnet, "");
    assert.equal(out[1].seeders, "");
    assert.equal(out[0].seeders, "12");
    assert.equal(out[0].title, 'Fake "Movie", 2020 line2');
});

test("CSV has header, CRLF, consistent column counts", () => {
    const csv = api.toExportCsv(rows);
    assert.ok(csv.startsWith("title,pageUrl,magnet,torrent,category,size,seeders,leechers,uploader\r\n"));
    assert.ok(csv.includes('"Fake ""Movie"", 2020 line2"'));
    assert.equal(csv.trimEnd().split("\r\n").length, 3);
    assert.ok(csv.includes("Bare,https://x.test/torrent/b.html,,,,,,,"));
});

test("clipboard text is one concise line per row, magnet preferred", () => {
    const lines = api.toExportText(rows).split("\n");
    assert.equal(lines.length, 2);
    assert.equal(lines[0], 'Fake "Movie", 2020 line2 | 1.5 GB | S:12 L:3 | magnet:?xt=urn:btih:AAA');
    assert.equal(lines[1], "Bare |  | S: L: | https://x.test/torrent/b.html");
});
