// D4: issue #12 — with debug off (default, rbhl_debug=false), torrent-page load still
// emits routine console output from top-level matchSite() (line ~256) and from
// replaceAllImageHosts() (called unconditionally at ~line 928), which logs
// "no images found for ..." once per image host. Extracts the real functions from the
// userscript and runs them under a stub DOM with debug=false; exits 1 if anything logs.
const fs = require("fs");
const vm = require("vm");
const path = require("path");
const src = fs.readFileSync(path.join(__dirname, "../../rarbg-enhancer.user.js"), "utf8");
function extract(name) {
    const start = src.indexOf("\nfunction " + name + "(");
    if (start < 0) throw new Error("missing " + name);
    // top-level function ends at the first "\n}\n" after start
    const end = src.indexOf("\n}\n", start);
    return src.slice(start, end + 3);
}
const code = ["matchSite", "replaceAllImageHosts", "replaceImageHostImageWithOriginal"].map(extract).join("\n");
const logged = [];
const rec = (k) => (...a) => logged.push(k + ": " + a.map(String).join(" "));
const ctx = {
    debug: false,
    BLACKLISTED_IMG_URLS: new Set(),
    location: { href: "https://rarbg.to/torrent/abc123" },
    document: { querySelectorAll: () => [] },
    console: { log: rec("log"), debug: rec("debug"), info: rec("info"), group: rec("group"), warn: () => {}, error: () => {} },
};
vm.createContext(ctx);
vm.runInContext(code + "\nmatchSite(/\\/torrent\\//);\nreplaceAllImageHosts();", ctx);
if (logged.length) {
    console.log("debug=false but page-load path logged " + logged.length + " line(s):");
    logged.slice(0, 5).forEach((l) => console.log("  " + l));
    process.exit(1);
}
console.log("no routine output with debug off");
