// D5: issue #12 — with debug off (default), updateSearch() unconditionally emits
// console.debug("regex:", ...). updateSearch() runs automatically after every
// infinite-scroll page append (~line 1096), so routine browsing still spams the console.
// Extracts the real function and runs it under a stub DOM with debug=false; exits 1 if it logs.
const fs = require("fs");
const vm = require("vm");
const path = require("path");
const src = fs.readFileSync(path.join(__dirname, "../../rarbg-enhancer.user.js"), "utf8");
const start = src.indexOf("\n    function updateSearch() {");
if (start < 0) throw new Error("missing updateSearch");
const end = src.indexOf("\n    }\n", start);
const code = src.slice(start, end + 7);
const logged = [];
const rec = (k) => (...a) => logged.push(k + ": " + a.map(String).join(" "));
const ctx = {
    debug: false,
    dlog: () => {},
    searchBox: { value: "" },
    document: { querySelectorAll: () => [] },
    console: { log: rec("log"), debug: rec("debug"), info: rec("info"), group: rec("group"), warn: () => {}, error: () => {} },
};
vm.createContext(ctx);
try {
    vm.runInContext(code + "\nupdateSearch();", ctx);
} catch (e) {
    /* later DOM work may throw under the stub; only logging before that matters */
}
if (logged.length) {
    console.log("debug=false but updateSearch() logged " + logged.length + " line(s):");
    logged.slice(0, 3).forEach((l) => console.log("  " + l));
    process.exit(1);
}
console.log("no routine output with debug off");
