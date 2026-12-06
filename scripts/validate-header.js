#!/usr/bin/env node
/**
 * validate-header.js — verify a userscript metadata block.
 *
 * Required: @name, @namespace, @version, @match (or @include), @grant
 * Also asserts the file parses as JavaScript via vm.Script.
 *
 * Exit codes: 0 = ok, 1 = missing field, 2 = parse error, 3 = bad CLI args.
 */

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const REQUIRED = ["name", "namespace", "version", "grant"];
const REQUIRED_EITHER_OF = [["match", "include"]];

function fail(code, msg) {
    console.error("[validate-header] " + msg);
    process.exit(code);
}

function parseHeader(source) {
    const start = source.indexOf("// ==UserScript==");
    const end = source.indexOf("// ==/UserScript==");
    if (start === -1 || end === -1 || end <= start) {
        return null;
    }
    const block = source.slice(start, end);
    const fields = {};
    const re = /^\/\/\s+@(\S+)\s+(.*)$/gm;
    let m;
    while ((m = re.exec(block)) !== null) {
        const key = m[1];
        const val = m[2].trim();
        if (fields[key]) {
            if (!Array.isArray(fields[key])) fields[key] = [fields[key]];
            fields[key].push(val);
        } else {
            fields[key] = val;
        }
    }
    return fields;
}

function main() {
    const arg = process.argv[2];
    if (!arg) fail(3, "usage: validate-header.js <userscript.user.js>");

    const file = path.resolve(process.cwd(), arg);
    if (!fs.existsSync(file)) fail(3, "file not found: " + file);

    const source = fs.readFileSync(file, "utf8");

    // 1) header presence
    const fields = parseHeader(source);
    if (!fields) fail(1, "no // ==UserScript== ... // ==/UserScript== block found");

    const missing = REQUIRED.filter((k) => !fields[k]);
    for (const group of REQUIRED_EITHER_OF) {
        if (!group.some((k) => fields[k])) {
            missing.push(group.join("|"));
        }
    }
    if (missing.length) {
        fail(1, "missing required @ field(s): " + missing.join(", "));
    }

    // 1b) @require pinning: no floating refs, every URL must carry a version/sha
    const reqs = [].concat(fields.require || []);
    const unpinned = reqs.filter((u) => {
        const url = u.split("#")[0];
        if (/\/master\//.test(url) || /\/main\//.test(url) || /@(latest|master|main)\b/.test(url)) return true;
        return !(/@\d+\.\d+\.\d+/.test(url) || /@[0-9a-f]{40}\b/.test(url) || /-\d+\.\d+\.\d+/.test(url) || /\/[0-9a-f]{40}\//.test(url));
    });
    if (unpinned.length) {
        fail(1, "unpinned @require (no version/sha, or uses /master/): " + unpinned.join(", "));
    }

    // 1c) INCLUDES (GM_config "mirrors" default) must mirror the @match list
    const incStart = source.indexOf("const INCLUDES = [");
    if (incStart !== -1) {
        const incEnd = source.indexOf("];", incStart);
        const body = source.slice(incStart + "const INCLUDES = ".length, incEnd + 1);
        const expected = [].concat(fields.match || []).map((m) => m.replace(/\/\*$/, "/"));
        let actual;
        try {
            actual = vm.runInNewContext(body);
        } catch (e) {
            fail(1, "INCLUDES is not a plain array literal: " + e.message);
        }
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
            fail(1, "INCLUDES does not mirror the @match list (expected " + JSON.stringify(expected) + ")");
        }
    }

    // 1d) no hardcoded version badges in UI HTML strings (must derive from GM_info)
    const headerVersion = String(fields.version);
    const badLits = [];
    let inBlock = false;
    source.split("\n").forEach((line, i) => {
        const t = line.trim();
        if (inBlock) {
            if (t.includes("*/")) inBlock = false;
            return;
        }
        if (t.startsWith("/*")) {
            if (!t.includes("*/")) inBlock = true;
            return;
        }
        if (t.startsWith("//") || t.startsWith("*")) return;
        const code = line.replace(/\s\/\/\s.*$/, "");
        const re = /["'>]v?\d+\.\d+\.\d+</g;
        if (re.test(code)) badLits.push((i + 1) + ": " + t.slice(0, 100));
        const re6 = /["'>]v6\.\d+\.\d+["'<]/g;
        let m;
        while ((m = re6.exec(code)) !== null) {
            if (m[0].slice(1, -1) !== "v" + headerVersion) badLits.push((i + 1) + ": " + t.slice(0, 100));
        }
    });
    if (badLits.length) {
        fail(1, "hardcoded version literal in UI HTML string (derive from GM_info): " + badLits.join(" | "));
    }

    // 2) parse check — userscripts use GM_* / unsafeWindow that won't resolve
    // in Node, but vm.Script's parse phase only needs syntactic validity.
    try {
        new vm.Script(source, { filename: path.basename(file) });
    } catch (e) {
        fail(2, "syntax error: " + e.message);
    }

    const summary = {
        name: fields.name,
        namespace: fields.namespace,
        version: fields.version,
        grants: Array.isArray(fields.grant) ? fields.grant.length : 1,
        matches: (Array.isArray(fields.match) ? fields.match.length : fields.match ? 1 : 0),
        includes: (Array.isArray(fields.include) ? fields.include.length : fields.include ? 1 : 0),
    };
    console.log("[validate-header] OK", JSON.stringify(summary));
    process.exit(0);
}

main();
