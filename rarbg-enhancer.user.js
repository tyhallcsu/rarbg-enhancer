// ==UserScript==
// @name         RARBG Enhancer + Highlighter (Merged)
// @namespace    https://github.com/tyhallcsu/rarbg-enhancer
// @version      6.6.0
// @description  Fork of RARBG Enhancer 6 merged with the v5 Dynamic Column Highlighting script. Auto-solve CAPTCHA, infinite scroll, magnet shortcuts, thumbnails, image search links, plus seeder-based row highlighting, hide-below-threshold, and a floating modal settings panel.
// @author       tyhallcsu
// @contributor  Faris Hijazi (original author)
// @contributor  darkred (some code from https://greasyfork.org/en/users/2160-darkred)
// @contributor  sharmanhall (v5 Dynamic Column Highlighting logic — https://greasyfork.org/scripts/493324)
// @contributor  Cisco (original "add magnet link" idea — https://greasyfork.org/en/users/16455-cisco)
// @homepageURL  https://github.com/tyhallcsu/rarbg-enhancer
// @supportURL   https://github.com/tyhallcsu/rarbg-enhancer/issues
// @grant        unsafeWindow
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_download
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @icon         https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://rarbg.to&size=16
// @run-at       document-idle
// @updateURL    https://github.com/tyhallcsu/rarbg-enhancer/raw/main/rarbg-enhancer.user.js
// @downloadURL  https://github.com/tyhallcsu/rarbg-enhancer/raw/main/rarbg-enhancer.user.js
// @require      https://cdn.jsdelivr.net/npm/jquery@3.7.1/dist/jquery.min.js#sha256=/JqT3SQfawRcv/BIHPThkBvs0OEvtFFmqPF/lYI/Cxo=
// @require      https://cdn.jsdelivr.net/npm/infinite-scroll@3.0.5/dist/infinite-scroll.pkgd.min.js#sha256=6sIH3o3ICeWJWdij0GY3kzEvYEH4wljnk7rCaycfASg=
// @require      https://cdn.jsdelivr.net/npm/mousetrap@1.6.5/mousetrap.min.js#sha256=2saPjkUr3g4fEnQtPpdCpBLSnYd9L+qC5SXQUGQQv8E=
// @require      https://cdn.jsdelivr.net/gh/mitchellmebane/GM_fetch@e9f8aa00af862665625500e2c2459840084226b4/GM_fetch.js#sha256=mtXgULg760+eA8fget8WqKOl1lQO3cIg4PfPj0NgONc=
// @require      https://cdn.jsdelivr.net/gh/antimatter15/ocrad.js@41daf0d2c2d0fc46db0633a6c6516af779b9f0bc/ocrad.js#sha256=78qhKeUkIX/9Ib0m29mgkcMLez4g7pq3e+TEqfP7nbg=
// @require      https://cdn.jsdelivr.net/gh/sizzlemctwizzle/GM_config@2207c5c1322ebb56e401f03c2e581719f909762a/gm_config.js#sha256=62okEFLTPQ7qrjZBaAXW+AG2kcZ8mjvlh/ERUkm/K2k=
// @match        https://rarbg.to/*
// @match        https://www.rarbg.to/*
// @match        https://rarbgproxy.to/*
// @match        https://www.rarbgproxy.to/*
// @match        https://rarbgmirror.com/*
// @match        https://www.rarbgmirror.com/*
// @match        https://rarbgget.org/*
// @match        https://www.rarbgget.org/*
// @match        https://rarbg2018.org/*
// @match        https://www.rarbg2018.org/*
// @match        https://rargb.to/*
// @match        https://www.rargb.to/*
// @match        https://rarbgunblock.com/*
// @match        https://www.rarbgunblock.com/*
// @match        https://proxyrarbg.org/*
// @match        https://www.proxyrarbg.org/*
// @match        https://rarbgaccess.org/*
// @match        https://www.rarbgaccess.org/*
// @match        https://rarbg.is/*
// @match        https://www.rarbg.is/*
// @match        https://rarbggo.to/*
// @match        https://www.rarbggo.to/*
// @match        https://proxyrarbg.to/*
// @match        https://www.proxyrarbg.to/*
// @match        https://unblockedrarbg.org/*
// @match        https://www.unblockedrarbg.org/*
// @include      /^https?:\/\/([a-z0-9-]+\.)*[a-z0-9-]*(rarbg|rargb)[a-z0-9-]*(\.[a-z0-9-]+)*\.[a-z]{2,63}(:\d+)?\/.*$/
// @noframes
// ==/UserScript==

/* Per-version history lives in CHANGELOG.md (Keep-a-Changelog format).
 * This file is the single deliverable; CHANGELOG.md is the source of truth
 * for what changed when. The original "Merged build 6.2.0" notes that used
 * to live here are preserved in the v6.2.0 entry of CHANGELOG.md. */

// Mirror list used as the GM_config "mirrors" default. Must mirror the @match
// lines in the ==UserScript== header above exactly (each "https://host/*" becomes
// "https://host/"); scripts/validate-header.js enforces this.
const INCLUDES = [
    "https://rarbg.to/",
    "https://www.rarbg.to/",
    "https://rarbgproxy.to/",
    "https://www.rarbgproxy.to/",
    "https://rarbgmirror.com/",
    "https://www.rarbgmirror.com/",
    "https://rarbgget.org/",
    "https://www.rarbgget.org/",
    "https://rarbg2018.org/",
    "https://www.rarbg2018.org/",
    "https://rargb.to/",
    "https://www.rargb.to/",
    "https://rarbgunblock.com/",
    "https://www.rarbgunblock.com/",
    "https://proxyrarbg.org/",
    "https://www.proxyrarbg.org/",
    "https://rarbgaccess.org/",
    "https://www.rarbgaccess.org/",
    "https://rarbg.is/",
    "https://www.rarbg.is/",
    "https://rarbggo.to/",
    "https://www.rarbggo.to/",
    "https://proxyrarbg.to/",
    "https://www.proxyrarbg.to/",
    "https://unblockedrarbg.org/",
    "https://www.unblockedrarbg.org/",
];
if (typeof unsafeWindow === "undefined") {
    var unsafeWindow = window;
}
// Debug logging: off by default; toggle via the "Rarbg options" modal (Debug section)
// or the userscript menu ("Toggle debug logging"). Both write "rbhl_debug".
const debug = !!GM_getValue("rbhl_debug", false);
function dlog(...a) {
    if (debug) console.log(...a);
}
// @@export-begin
const EXPORT_FIELDS = ["title", "pageUrl", "magnet", "torrent", "category", "size", "seeders", "leechers", "uploader"];
/**
 * Normalise one cell value: null/undefined/NaN -> "", everything else trimmed string.
 * @param {*} v
 * @returns {string}
 */
function exportCell(v) {
    if (v === null || v === undefined) return "";
    if (typeof v === "number" && !isFinite(v)) return "";
    return String(v).replace(/\s+/g, " ").trim();
}
/**
 * Escape one CSV field per RFC 4180 (quote when it holds ", comma, CR or LF).
 * @param {*} v
 * @returns {string}
 */
function csvEscape(v) {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
/**
 * @param {Object[]} records - objects keyed by EXPORT_FIELDS (missing keys allowed)
 * @returns {string} JSON array; every field present, missing values are ""
 */
function toExportJson(records) {
    return JSON.stringify(
        records.map((r) => {
            const o = {};
            EXPORT_FIELDS.forEach((f) => (o[f] = exportCell(r[f])));
            return o;
        }),
        null,
        2
    );
}
/**
 * @param {Object[]} records
 * @returns {string} RFC 4180 CSV with header row, CRLF line endings
 */
function toExportCsv(records) {
    const lines = [EXPORT_FIELDS.join(",")];
    records.forEach((r) => lines.push(EXPORT_FIELDS.map((f) => csvEscape(exportCell(r[f]))).join(",")));
    return lines.join("\r\n") + "\r\n";
}
/**
 * Concise clipboard text: one line per row, "title | size | S:seeders L:leechers | link".
 * @param {Object[]} records
 * @returns {string}
 */
function toExportText(records) {
    return records
        .map((r) => {
            const link = exportCell(r.magnet) || exportCell(r.pageUrl);
            return [exportCell(r.title), exportCell(r.size), "S:" + exportCell(r.seeders) + " L:" + exportCell(r.leechers), link].join(" | ");
        })
        .join("\n");
}
// @@export-end

if (typeof GM_registerMenuCommand !== "undefined") {
    GM_registerMenuCommand("Toggle debug logging", () => {
        const next = !GM_getValue("rbhl_debug", false);
        GM_setValue("rbhl_debug", next);
        alert("Debug logging " + (next ? "enabled" : "disabled") + ". Reload the page to apply.");
    });
}
dlog("Script:", typeof GM_info !== "undefined" && GM_info.script ? GM_info.script.name : "rarbg-enhancer");

// AddColumn() and add magnetLinks() code taken from:      https://greasyfork.org/en/scripts/23493-rarbg-torrent-and-magnet-links/code

/**
 * Sequence of function calls
 *
 * appendColumn()
 *  -> appendColumnSingle()
 *      -> addDlAndMl()
 * observeDocument(dealWithTorrents)
 * */

// pollyfill for Element.before() and Element.after(): (since some browsers like MS Edge don't already have them)
if (Element.prototype.before === undefined) {
    Element.prototype.before = function (newNode) {
        if (this.parentElement) {
            return this.parentElement.insertBefore(newNode, this);
        }
    };
}
if (Element.prototype.after === undefined) {
    Element.prototype.after = function (newNode) {
        if (this.parentElement) {
            return this.parentElement.insertBefore(newNode, this.nextSibling);
        }
    };
}
// "Set" operations
/** this - other
 * @param other
 * @returns {Set} containing what this has but other doesn't */
Set.prototype.difference = function (other) {
    if (!other.has) other = new Set(other);
    return new Set(Array.from(this).filter((x) => !other.has(x)));
};

/**
 * {}
 */
let titleGroups = {};

const catCodeMap = {
    Movies: "48;17;44;45;47;50;51;52;42;46".split(";"),
    XXX: "4".split(";"),
    Music: "23;24;25;26".split(";"),
    "TV shows": "18;41;49".split(";"),
    Software: "33;34;43".split(";"),
    Games: "27;28;29;30;31;32;40;53".split(";"),
    "Non XXX":
        "2;14;15;16;17;21;22;42;18;19;41;27;28;29;30;31;32;40;23;24;25;26;33;34;43;44;45;46;47;48;49;50;51;52;54".split(
            ";"
        ),
};
// categories map, given the category number (in the URL), returns the name of it
const codeToCatMap = reverseMapping(catCodeMap);
// converts key to a category code (number in URL)
const catKeyMap = {
    v: "Movies",
    s: "TV shows",
    u: "Music",
    w: "Software",
    x: "XXX",
    g: "Games",
    n: "Non XXX",
};

const ICON_DESCRIPTION_WIDE = "https://i.imgur.com/xreLTXq.gif";
const ICON_DESCRIPTION_TALL = "https://i.imgur.com/6gG2QGj.gif";
const ICON_THUMBNAILS_WIDE = "https://i.imgur.com/9xh3vuU.gif";
const ICON_THUMBNAILS_TALL = "https://i.imgur.com/XMV45fY.gif";
const ICON_THUMBNAILS = "https://i.imgur.com/nA2dRWu.gif";
const ICON_DESCRIPTION = "https://i.imgur.com/UxbSq2o.gif";
const ICON_MORE_BLUE = "https://i.imgur.com/FGwOuVT.gif";
const ICON_EXTRA_GREEN = "https://i.imgur.com/HU6J9kS.gif";

const BLACKLISTED_IMG_URLS = new Set([
    "https://shotcan.com/images/finalec40346aca02aa34.png",
    "https://img.trafficimage.club/content/images/system/logo_1575804241329_3ec4e4.png",
    "https://pacific.picturedent.org/images/archive/galaxxxylogo.png",
    "https://worldmkv.com/wp-content/uploads/2017/10/Icon.jpg",
]);

/**
 * Per-mirror markup overrides. Keys are hostname regex sources (tested against
 * location.hostname); the first match wins, "default" is the fallback.
 * Selector fields: table (torrent list), row, pager, nextLink, thumbAttr
 * (attribute holding the hover-thumbnail markup).
 * TODO: consumed by pagination (InfiniteScroll next-link/pager/table selection)
 * and thumbnail code (extractThumbnailSrc / setThumbnail) once those lanes land.
 */
const MIRROR_PROFILES = {
    default: {
        table: ".lista2t",
        row: "tr.lista2",
        pager: "#pager_links",
        nextLink: "#pager_links a[title='next page']",
        thumbAttr: "onmouseover",
    },
};

function getMirrorProfile(hostname) {
    const host = String(hostname || "").toLowerCase();
    for (const key of Object.keys(MIRROR_PROFILES)) {
        if (key === "default") continue;
        try {
            if (new RegExp(key, "i").test(host)) {
                return Object.assign({}, MIRROR_PROFILES.default, MIRROR_PROFILES[key]);
            }
        } catch (e) {
            /* ignore invalid pattern */
        }
    }
    return Object.assign({}, MIRROR_PROFILES.default);
}

const SearchEngines = {
    google: {
        name: "Google",
        imageSearchUrl: (q) => `https://www.google.com/search?&hl=en&tbm=isch&q=${encodeURIComponent(q)}`,
    },
    ddg: {
        name: "DuckDuckGo",
        imageSearchUrl: (q) =>
            `https://duckduckgo.com/?q=${encodeURIComponent(q)}&atb=v73-5__&iar=images&iax=images&ia=images`,
    },
    yandex: {
        name: "Yandex",
        imageSearchUrl: (q) => `https://yandex.com/images/search?text=${encodeURIComponent(q)}`,
    },
};


// main
(function () {
    "use strict";

    // inline icons: no remote fallback in the thumbnail path (dyncdn.me is dead)
    const TORRENT_ICO =
        "data:image/svg+xml," +
        encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M7 1h2v8.6l3.3-3.3 1.4 1.4L8 13.4 2.3 7.7l1.4-1.4L7 9.6z" fill="#2a7ab0"/><rect x="2" y="14" width="12" height="1.6" fill="#2a7ab0"/></svg>'
        );
    const MAGNET_ICO =
        "data:image/svg+xml," +
        encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M2 2h4v6a2 2 0 0 0 4 0V2h4v6a6 6 0 0 1-12 0z" fill="#c62828"/><path d="M2 2h4v2.5H2zM10 2h4v2.5h-4z" fill="#9e9e9e"/></svg>'
        );
    const trackers =
        "http%3A%2F%2Ftracker.trackerfix.com%3A80%2Fannounce&tr=udp%3A%2F%2F9.rarbg.me%3A2710&tr=udp%3A%2F%2F9.rarbg.to%3A2710";

    const isOnSingleTorrentPage = !!matchSite(/\/torrent\//);
    const isOnThreatDefencePage = /threat_defence/i.test(location.href);

    var title = createElement(
        '<div><div><a href="https://github.com/FarisHijazi/Rarbg-Enhancer-UserScript">Rarbg-Enhancer-UserScript Settings</a><pre style=" font-size: medium; ">You can get to this options page by pressing "ctrl+/" or by navigating to the menu as shown bellow</pre></div><img src="https://github.com/FarisHijazi/Rarbg-Enhancer-UserScript/raw/master/screenshots/rarbg-options.png"></div>'
    );

    // Restyles the legacy GM_config panel to match the floating Shadow-DOM
    // modal's look (#34 + #45). Always dark theme — matches the modal.
    // Native checkboxes get a custom toggle-switch appearance via
    // `appearance: none`. The CSS below lands INSIDE GM_config's iframe.
    // The iframe ELEMENT itself is restyled separately via addCss() in the
    // outer document — see "GM_config iframe element restyle" lower down.
    const GM_CONFIG_CSS = [
        "/* ===== legacy GM_config panel — dark redesign matching the modal ===== */",
        "html, body, #GM_config {",
        "  background: #1a1a1a !important; color: #e8e8e8 !important;",
        "  margin: 0 !important;",
        "}",
        "#GM_config {",
        "  font: 13px/1.5 -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;",
        "  padding: 18px 22px 14px !important;",
        "}",
        "#GM_config, #GM_config * { box-sizing: border-box; }",
        "::-webkit-scrollbar { width: 8px; height: 8px; }",
        "::-webkit-scrollbar-track { background: transparent; }",
        "::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }",
        "::-webkit-scrollbar-thumb:hover { background: #444; }",
        // Header (title + screenshot)
        "#GM_config .config_header {",
        "  font-size: 17px !important; font-weight: 600;",
        "  color: #fff !important; text-align: center;",
        "  margin: 0 0 14px !important; padding: 6px 0 14px !important;",
        "  border-bottom: 1px solid #2a2a2a !important;",
        "}",
        "#GM_config .config_header a {",
        "  color: #66bb6a !important; text-decoration: none !important;",
        "  font-weight: 600;",
        "}",
        "#GM_config .config_header a:hover { text-decoration: underline !important; }",
        "#GM_config .config_header img {",
        "  max-width: 100%; border-radius: 8px; margin-top: 10px;",
        "  box-shadow: 0 4px 12px rgba(0,0,0,0.4);",
        "}",
        "#GM_config .config_header pre {",
        "  background: #2a2a2a !important; color: #ccc !important;",
        "  padding: 10px 12px !important; border-radius: 6px;",
        "  font: 12px/1.45 ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace !important;",
        "  text-align: left !important; white-space: pre-wrap;",
        "  border: 1px solid #333;",
        "}",
        // Section headers (matches the modal's section-title styling)
        "#GM_config .section_header_holder { margin: 16px 0 4px !important; }",
        "#GM_config .section_header {",
        "  background: linear-gradient(180deg, #222, #1a1a1a) !important;",
        "  color: #9ec5d4 !important; font-size: 11px !important;",
        "  font-weight: 600 !important; text-transform: uppercase;",
        "  letter-spacing: 0.08em;",
        "  padding: 12px 14px !important; margin: 0 !important;",
        "  border: 1px solid #2a2a2a !important; border-bottom: 0 !important;",
        "  border-radius: 8px 8px 0 0 !important; text-align: left !important;",
        "}",
        "#GM_config .section_desc {",
        "  background: #161616 !important; color: #888 !important;",
        "  font-size: 12px !important; padding: 8px 14px !important;",
        "  margin: 0 0 6px !important; border: 1px solid #2a2a2a !important;",
        "  border-top: 0 !important; border-radius: 0 0 8px 8px !important;",
        "  border-left: 3px solid #2e7d32 !important; text-align: left !important;",
        "}",
        // Field rows
        "#GM_config .config_var {",
        "  display: flex !important; align-items: center;",
        "  gap: 14px !important; padding: 10px 4px !important; margin: 0 !important;",
        "  border-bottom: 1px solid #232323 !important;",
        "}",
        "#GM_config .config_var:hover { background: rgba(255,255,255,0.02); }",
        "#GM_config .config_var .field_label {",
        "  flex: 0 0 220px !important; font-weight: 500 !important;",
        "  color: #ddd !important; cursor: pointer; font-size: 13px !important;",
        "  margin: 0 !important;",
        "}",
        "#GM_config .radio_label, #GM_config label {",
        "  display: inline-flex !important; align-items: center; gap: 6px;",
        "  margin: 0 14px 0 0 !important; cursor: pointer !important;",
        "  font-size: 13px !important; color: #ddd !important;",
        "}",
        // Custom toggle switches via styled native checkboxes
        "#GM_config input[type='checkbox'] {",
        "  appearance: none !important; -webkit-appearance: none !important;",
        "  width: 38px !important; height: 22px !important;",
        "  background: #3a3a3a !important; border: 0 !important;",
        "  border-radius: 22px !important; position: relative !important;",
        "  cursor: pointer !important; margin: 0 4px 0 0 !important;",
        "  transition: background 0.18s ease;",
        "  flex-shrink: 0; vertical-align: middle;",
        "}",
        "#GM_config input[type='checkbox']:checked { background: #2e7d32 !important; }",
        "#GM_config input[type='checkbox']::after {",
        "  content: ''; position: absolute;",
        "  top: 3px; left: 3px; width: 16px; height: 16px;",
        "  background: #fff; border-radius: 50%;",
        "  box-shadow: 0 1px 3px rgba(0,0,0,0.4);",
        "  transition: transform 0.18s ease;",
        "}",
        "#GM_config input[type='checkbox']:checked::after { transform: translateX(16px); }",
        // Custom radio buttons
        "#GM_config input[type='radio'] {",
        "  appearance: none !important; -webkit-appearance: none !important;",
        "  width: 18px !important; height: 18px !important;",
        "  border: 2px solid #444 !important; border-radius: 50% !important;",
        "  background: transparent !important;",
        "  cursor: pointer !important; position: relative;",
        "  margin: 0 4px 0 0 !important; transition: border-color 0.15s ease;",
        "  flex-shrink: 0; vertical-align: middle;",
        "}",
        "#GM_config input[type='radio']:checked { border-color: #66bb6a !important; }",
        "#GM_config input[type='radio']::after {",
        "  content: ''; position: absolute;",
        "  top: 3px; left: 3px; width: 8px; height: 8px;",
        "  background: #66bb6a; border-radius: 50%; opacity: 0;",
        "  transition: opacity 0.15s ease;",
        "}",
        "#GM_config input[type='radio']:checked::after { opacity: 1; }",
        // Text/number/color inputs
        "#GM_config input[type='text'], #GM_config input[type='number'], #GM_config input[type='color'] {",
        "  padding: 7px 9px !important;",
        "  border: 1px solid #333 !important; border-radius: 6px !important;",
        "  background: #111 !important; color: #fff !important;",
        "  font: inherit !important; flex: 0 1 auto !important;",
        "  max-width: 220px;",
        "  transition: border-color 0.15s ease, box-shadow 0.15s ease;",
        "}",
        "#GM_config input[type='number'] { max-width: 110px !important; text-align: right; }",
        "#GM_config input[type='color'] { padding: 2px !important; height: 30px; width: 44px; }",
        "#GM_config input:focus, #GM_config textarea:focus, #GM_config select:focus {",
        "  outline: none !important; border-color: #66bb6a !important;",
        "  box-shadow: 0 0 0 3px rgba(102, 187, 106, 0.2) !important;",
        "}",
        // Textarea (mirrors)
        "#GM_config textarea {",
        "  flex: 1 !important; min-height: 12em !important;",
        "  padding: 10px !important; width: auto !important;",
        "  border: 1px solid #333 !important; border-radius: 6px !important;",
        "  background: #0e0e0e !important; color: #e8e8e8 !important;",
        "  font: 12px/1.5 ui-monospace, 'Cascadia Code', 'Source Code Pro', Menlo, Consolas, monospace !important;",
        "  resize: vertical;",
        "}",
        // Select
        "#GM_config select {",
        "  padding: 7px 9px !important; border: 1px solid #333 !important;",
        "  border-radius: 6px !important; background: #111 !important;",
        "  color: #fff !important; font: inherit !important; cursor: pointer;",
        "}",
        // Buttons (Save / Close at bottom)
        "#GM_config_buttons_holder {",
        "  display: flex !important; gap: 10px; justify-content: flex-end;",
        "  padding: 16px 0 4px !important; margin: 18px 0 0 !important;",
        "  border-top: 1px solid #2a2a2a !important;",
        "}",
        "#GM_config .saveclose_buttons {",
        "  background: linear-gradient(135deg, #2e7d32, #388e3c) !important;",
        "  color: #fff !important; border: 0 !important;",
        "  padding: 9px 18px !important; border-radius: 7px !important;",
        "  font: 500 13px/1 -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;",
        "  cursor: pointer !important;",
        "  transition: background 0.15s ease, transform 0.1s ease;",
        "  box-shadow: 0 2px 8px rgba(46, 125, 50, 0.3);",
        "}",
        "#GM_config .saveclose_buttons:hover {",
        "  background: linear-gradient(135deg, #388e3c, #43a047) !important;",
        "}",
        "#GM_config .saveclose_buttons:active { transform: translateY(1px); }",
        // Reset link (top + bottom)
        "#GM_config .reset_holder { margin: 6px 0 0 !important; padding: 0 !important; }",
        "#GM_config .reset, #GM_config a.reset {",
        "  background: #2a2a2a !important; color: #ccc !important;",
        "  border: 1px solid #3a3a3a !important;",
        "  padding: 8px 14px !important; border-radius: 6px !important;",
        "  font: 13px/1 inherit !important; cursor: pointer !important;",
        "  text-decoration: none !important; display: inline-block;",
        "  transition: background 0.15s ease;",
        "}",
        "#GM_config .reset:hover, #GM_config a.reset:hover {",
        "  background: #333 !important; color: #fff !important;",
        "}",
        // Tooltip-style title attributes (browser-native)
        "#GM_config .field_label[title] { cursor: help; }",
    ].join("\n");

    GM_config.init({
        id: "GM_config",
        title: title,
        css: GM_CONFIG_CSS,
        fields: {
            thumbnailLink: {
                section: [
                    GM_config.create("Rarbg Settings"),
                    "here you can configure settings for the rarbg-enhancer-userscript. Be aware that the page will reload after saving",
                ],
                label: "thumbnailLink",
                default: "torrentPageLink",
                title: "where should clicking the thumbnail take you",
                options: ["magnetLink", "torrentLink", "torrentPageLink", "img"],
                type: "radio",
            },
            addThumbnails: {
                label: "addThumbnails",
                default: true,
                title: "if set to false, the content thumbnails will not be used, magnet or torrent thumbnails will be used isntead",
                type: "checkbox",
            },
            showGeneratedSearchQuery: {
                label: "showGeneratedSearchQuery",
                default: false,
                title: "",
                type: "checkbox",
            },
            addCategoryWithSearch: {
                label: "addCategoryWithSearch",
                default: true,
                title: 'when searching for a movie title like "X-men", will become "X-men movie"',
                type: "checkbox",
            },
            showTorrentDownloadIcon: {
                label: "showTorrentDownloadIcon",
                default: false,
                title: "show the .torrent file download icon next to the magnet link (this doesn't really work anymore)",
                type: "checkbox",
            },
            largeThumbnails: {
                label: "largeThumbnails",
                default: true,
                title: "",
                type: "checkbox",
            },
            alwaysFetchExtraThumbnails: {
                label: "alwaysFetchExtraThumbnails",
                title: "automatically press fetch extra thumbnails",
                type: "checkbox",
                default: true,
            },
            ImageSearchEngine: {
                label: "ImageSearchEngine",
                default: "google",
                title: "",
                options: Array.from(Object.keys(SearchEngines)),
                type: "radio",
            },
            infiniteScrolling: {
                label: "infiniteScrolling",
                default: true,
                title: "",
                type: "checkbox",
            },
            mirrors: {
                label: "mirrors",
                default: INCLUDES.join("\n"),
                title: "",
                type: "textarea",
            },
            imgScale: {
                label: "imgScale",
                default: 50,
                title: "",
                type: "float",
            },
            imgHoverPopupScale: {
                label: "imgHoverPopupScale",
                default: 3.0,
                title: "",
                type: "float",
            },
            hideRecommendedTorrents: {
                label: "hideRecommendedTorrents",
                default: false,
                title: "",
                type: "checkbox",
            },
            autoExitIndexPhp: {
                label: "autoExitIndexPhp",
                default: true,
                title: "",
                type: "checkbox",
            },
            deduplicateTorrents: {
                label: "deduplicateTorrents",
                default: false,
                title: "attempt to remove duplicates when there are multiple torrents of the same item",
                type: "checkbox",
            },
            staticSearchbar: {
                label: "staticSearchbar",
                default: false,
                title: "",
                type: "checkbox",
            },
            includeDescriptionsButton: {
                label: "includeDescriptionsButton",
                default: true,
                title: "add a link for each row to search for getting the description thumbnails",
                type: "checkbox",
            },
            includeSearchForImagesButton: {
                label: "includeSearchForImagesButton",
                default: true,
                title: "add a link for each row to search for images using a search engine (google, ddg, yandex..)",
                type: "checkbox",
            },
            isFirstVisit: {
                type: "hidden",
                default: true,
            },
            thumbnailHoverSound: {
                label: "thumbnailHoverSound",
                type: "checkbox",
                title: "play sound when hovering over thumbnail",
                default: true,
            },
            ENABLE_IMAGE_PROXY: {
                label: "Enable Image Proxy",
                type: "checkbox",
                title: "Enabling this might help unblocking some images",
                default: false,
            },
            hoverScrub: {
                label: "hoverScrub",
                type: "checkbox",
                title: "move the cursor across a thumbnail to flip through all of the torrent's description images",
                default: true,
            },
            hoverPreview: {
                label: "hoverPreview",
                type: "checkbox",
                title: "show a large full-resolution preview next to the cursor while hovering a thumbnail",
                default: true,
            },
            rowTooltip: {
                label: "rowTooltip",
                type: "checkbox",
                title: "show a small tooltip with size, seeders/leechers, category, uploader and date when hovering or focusing a result title",
                default: true,
            },
            // blocking
            "block Movies": {
                label: "block Movies",
                default: false,
                type: "checkbox",
                title: "Movies",
                section: "Block categories",
            },
            "block TV shows": { label: "block TV shows", default: false, type: "checkbox", title: "TV shows" },
            "block Music": { label: "block Music", default: false, type: "checkbox", title: "Music" },
            "block Software": { label: "block Software", default: false, type: "checkbox", title: "Software" },
            "block XXX": { label: "block XXX", default: false, type: "checkbox", title: "XXX" },
            "block Games": { label: "block Games", default: false, type: "checkbox", title: "Games" },
            hideEmptyTorrentLinks: {
                label: "hide torrents without download or magnet",
                default: true,
                type: "checkbox",
                title: "Removes the row of the torrent that has no magnet link or download link",
            },
            // (#12) Verbose debug logging. Mirrors the "rbhl_debug" value that the
            // "Toggle debug logging" menu command also writes; synced on open/save.
            debugLogging: {
                label: "debug logging (verbose console output)",
                default: false,
                type: "checkbox",
                title: "Log verbose debug output to the browser console. The page reloads on save.",
                section: "Debug",
            },
        },
        events: {
            // (#46 follow-up) Inject a discoverable × close button into the
            // legacy panel header. The native "Close" button is preserved at
            // the bottom for keyboard / muscle memory; this just makes the
            // close action discoverable from the top.
            open: function (doc) {
                // (#12) Reflect the live debug flag (the menu command may have changed it).
                try {
                    var dbgBox = doc && doc.getElementById("GM_config_field_debugLogging");
                    if (dbgBox) dbgBox.checked = !!GM_getValue("rbhl_debug", false);
                } catch (e) {}
                try {
                    if (!doc || doc.getElementById("rbhl-legacy-close")) return;
                    var header = doc.getElementById("GM_config_header") || doc.querySelector(".config_header");
                    if (!header) return;
                    var x = doc.createElement("button");
                    x.id = "rbhl-legacy-close";
                    x.type = "button";
                    x.title = "Close (Esc)";
                    x.setAttribute("aria-label", "Close settings");
                    x.textContent = "×";
                    x.style.cssText = [
                        "position:absolute", "top:10px", "right:14px",
                        "width:32px", "height:32px",
                        "background:transparent", "border:0",
                        "color:#888", "font-size:24px", "line-height:1",
                        "cursor:pointer", "border-radius:8px",
                        "display:flex", "align-items:center", "justify-content:center",
                        "padding:0",
                        "transition:background 0.15s ease, color 0.15s ease",
                    ].join(";") + ";";
                    x.addEventListener("mouseenter", function () {
                        x.style.background = "rgba(255,255,255,0.08)";
                        x.style.color = "#fff";
                    });
                    x.addEventListener("mouseleave", function () {
                        x.style.background = "transparent";
                        x.style.color = "#888";
                    });
                    x.addEventListener("click", function () {
                        try { GM_config.close(); } catch (e) {}
                    });
                    // Position the header relatively so the absolute × anchors to it.
                    var hStyle = doc.defaultView.getComputedStyle(header);
                    if (hStyle.position === "static") header.style.position = "relative";
                    header.appendChild(x);
                } catch (e) {}
            },
            save: function (values) {
                // All the values that aren't saved are passed to this function
                // for (i in values) alert(values[i]);
                try {
                    GM_setValue("rbhl_debug", !!GM_config.get("debugLogging"));
                } catch (e) {}
                location.reload();
            },
        },
    });

    // (#46 follow-up) Esc closes the legacy GM_config panel when it's open.
    // The Esc handler for the floating modal lives inside RBSettingsPanel's
    // bootstrap; this one is parallel for the legacy iframe.
    document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        var ifr = document.getElementById("GM_config");
        if (ifr && ifr.style && ifr.style.display !== "none" && ifr.offsetParent !== null) {
            e.preventDefault();
            try { GM_config.close(); } catch (err) {}
        }
    });

    // override fetching description images
    // FIXME: maybe update this later
    // GM_config.set("alwaysFetchExtraThumbnails", true);

    if (!GM_config.get("mirrors")) {
        GM_config.save();
    }

    if (typeof GM_registerMenuCommand !== "undefined") {
        GM_registerMenuCommand("Rarbg options", () => {
            GM_config.open();
        });
    }

    Math.clamp = function (a, min, max) {
        return a < min ? min : a > max ? max : a;
    };

    let searchEngine = {};
    initSearchEngine();

    // click to verify browser
    document.querySelectorAll('a[href^="/threat_defence.php?defence=1"]').forEach((a) => a.click());

    const searchBox = document.querySelector('#searchinput, input[id="keywords"]');
    const isOnTop10page = location.pathname.startsWith("/top");
    const isOnIndexPage = searchBox !== null || isOnTop10page;
    const isOnWrongTorrentLinkPage =
        getElementsByXPath(
            '(/html/body/table[3]/tbody/tr/td[2]/div/table/tbody/tr[2]/td/div[contains(., "The link you followed is wrong. Please try again!")])'
        ).length > 0;

    var row_others = getElementsByXPath('(//tr[contains(., "Others:")])[last()]').pop();

    if (!!document.querySelector("thead.table1head")) {
        // therarbg: https://the.rarbg.club/get-posts/category:Movies:time:10D/
        var tbodyEls = document.querySelectorAll("tbody");
    } else {
        var tbodyEls =
            isOnSingleTorrentPage && row_others
                ? [row_others.parentElement.querySelector("tbody")]
                : Array.from(document.querySelectorAll("tbody")).filter((tbody) => {
                      const tds = Array.from(tbody.querySelector("tr")?.querySelectorAll("td") || []);
                      return tds.length >= 8 && tds[0].innerText.trim() === "Cat.";
                  });
    }
    if (!tbodyEls.length) console.warn("tbody element not found!");

    var thumbnailsCssBlock = addCss("");
    // language=CSS

    addCss(
        `
a.torrent-ml:not([href^=magnet]) {
    filter: grayscale(0.6);
}

/*this keeps the tableCells in the groups at equal heights*/
table.groupTable > tbody > tr > td {
    height: 10px !important;
}


/*the horsey suggestion thumbnails*/
.suggestion-thumbnail {
    max-width: 100px;
    max-height: 100px;
}

a.torrent-ml, a.torrent-dl {
    display: table-cell;
    padding: 5px;
}

a.torrent-ml > img, a.torrent-dl > img {
    max-width: 30px;
}


/*add margin*/
td.lista > * {
    margin: 10px;
}

a.search:link { color: red; }
a.search:visited { color: green; }
a.search:hover { color: hotpink; }
a.search:active { color: blue; }

.zoom {
    transition: transform .2s; /* Animation */
    margin: 0 auto;
}
.zoom:hover {
    /* (150% zoom - Note: if the zoom is too large, it will go outside of the viewport) */
    transform: scale(${GM_config.get("imgHoverPopupScale")});
}

a.extra-tb {
    background: white;
}

.row{
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    justify-content: space-between;
  }

/* Outer iframe element for the legacy GM_config panel — restyle the
   chrome that GM_config sets via inline JS. (Inner contents styled via
   GM_config.init({ css }) above.)
   v6.2.7: cap height + center the iframe so it actually fits in the
   viewport. GM_config sets height: 75% inline; we override with a
   smaller cap and center via translate. */
iframe#GM_config {
    border: 0 !important;
    border-radius: 14px !important;
    box-shadow: 0 25px 70px rgba(0, 0, 0, 0.7),
                0 0 0 1px rgba(255, 255, 255, 0.04) !important;
    background: #1a1a1a !important;
    overflow: auto !important;
    max-height: min(85vh, 720px) !important;
    max-width: min(90vw, 640px) !important;
    width: 90vw !important;
    height: 85vh !important;
    inset: 50% auto auto 50% !important;
    transform: translate(-50%, -50%) !important;
}
`
    );
    updateCss();

    /** Plays audio
     * @author https://stackoverflow.com/a/17762789/7771202 */
    const PlaySound = (function () {
        const df = document.createDocumentFragment();
        return function Sound(src) {
            var snd = new Audio(src);
            df.appendChild(snd); // keep in fragment until finished playing
            snd.addEventListener("ended", function () {
                if (snd.parentNode === df) df.removeChild(snd);
            });
            // Always attempt playback: the browser decides whether autoplay is allowed
            // (sticky activation, media engagement, site settings). A NotAllowedError
            // rejection is swallowed so it never surfaces as an unhandled rejection.
            try {
                var pr = snd.play();
                if (pr && typeof pr.catch === "function") pr.catch(function () {});
            } catch (e) {}
            return snd;
        };
    })();

    let snd = function () {};
    snd.play = function () {};
    if (GM_config.get("thumbnailHoverSound")) {
        // sound file from: http://freesound.org/data/previews/166/166186_3034894-lq.mp3
        // noinspection JSUnusedAssignment
        snd = PlaySound(
            "data:audio/wav;base64," +
                "//OAxAAAAAAAAAAAAFhpbmcAAAAPAAAABwAABpwAIyMjIyMjIyMjIyMjIyNiYmJiYmJiYmJiYmJiYoaGhoaGhoaGhoaGhoaGs7Ozs7Ozs7Ozs7Ozs7Oz19fX19fX19fX19fX19f7+/v7+/v7+/v7+/v7+///////////////////AAAAOUxBTUUzLjk4cgJuAAAAACxtAAAURiQEPiIAAEYAAAacNLR+MgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/zgMQALgJKEAVceAEvDWSMMdDU1bDzruVPa709biTpr5M/jQ3RMD9vzP38U8LPTe65NBlcxiE041bC8AGAaC7/IYAAAAIAFxGSOmCkAyBIBcB6CcGgoKqxWRIafOc0zTOs6FA8ze+GBDCdlzNND1e/ve9KPGBWKxWMkT0/97v36sVjyJr/FH79+/fv49/e/9KUpS99//5u8eUpTX//+b3vf///+lH78P/+AAAAOAP6HhgB4/APDw98MP////+IAO/MR4ePAwggCEEBhlgu6Yz/87DEC08cMg1xn9gAUFGpgKgI8YZyf4mAmgxxgXaoyfOykqmKxmJhs74sUAAkAyBkZoMB1AejExQ1wwfcDgMFkANDAFQA8FB1g8ALmfoxhjKcxftxg6UudRxoxUmEloGBEyY0Ky6eMNHLJhBGZEMlAKDhGXz4oFOPDkMCoAi0IQoxUSSnBQEh3v+n+3+dH1bbQ+gEOAwcOA8jBgGhSMAOsmPZZ3o9FKV/qf+ylaqOymKmCmzSlAmRrDffwlX7xoeZZWIZxt26tmfdnTuyyIxWCqty1Ko1hzKzv8eYfq7jdzlGGGPc+fnUxoZVXpc6Wkmb1B9qmwtXe/v7mu7/HX8/m+W//D88N/v/5zCtnVxq4Vb1bH8sss8vs/Vwv939q1vWv1+9/++fr9Y6z3v+fy9vDnPta1zWOOt7v/OGusQqIYBGAuGA4gPRgKoCWYIUDPmEzB9Ji+xBObVsQ7GCXgaRgKQKyYHCAXGAeAHZgf/zgMQuOXr6CAPfoAH0AdmAmANJgHwBCAgBVejUn0jsOSx745R34tLB4ICRUug0UiAo2TUumpXNDcsmxUIEBQKQ4c5RJIGyyaKhVIaH6idjE3RQLpifZRiZibSJmJfSnFHHMnMSJJoGNFSa0lOdINrNzibuYOqank2OrW1NSRsmydabOpVMySUi7LXRTTWpjdDuz1JvdJNZrRUs2SspSSS6aFFC6JgepKhgJaH/XfYtMr3+kinu7+vO0SdXtgCRW+T/74ZPIbgEARJQKAaCiYD/85DECznDlgAS8w1xgE4YIIuJiNPGHGH/mYMYzBgohNmCuBaPCQGNGFURBpCwACTSsEgiEAtdcGkbtuS3pbGrbi6EAAI8AnOQ/BsFSmdkk5NxqGhUASH8OROljFy/RSuXxNXhJNyErYUMPvkQ1EMZ2dSJHXWIomnSqv7z+Gry3NuboB23/L5NIkblFlTkefY88Xc+hrCq+7A+U6Vq5X2NXyxE/FzzIHk8pGki6Nge+WGRqyoUSpUsovx9LRpJp0tMu2jWQrcO7RbT287sQ/+p0/Zn2P8K2ah68b8iYfeuva7yTjP08JiMFkFACA8A2HAqGDWCCUCamT2NodzfBxmwhkmIIFT/84DEHDesQfgC8w0dGBoDIYLYXpiaBLgACJpbMILcppb034fmaHGWtdh1/pfDENM+GgElJ/CvOENQbQH1C2GZNiZWR9H1/4zWO+7dc8SvOkbZqnb3sWxLfe1Ly3W1jcFfflePRRge3ptHW7TlLTq3Zd1pmO5drPOW+lt+lLM525XBdGHwPQHBoK0CtE6dIrjlRBmRm3KEuXic5/OsuMt6qsiOYW+PFNuo1pC0TWqinrGLw8qU23L7s05+zIvSCntp1ethSHTNMtKlT4SLhsk6//OAxAAweyXsPOpHHAkpzAEKjBoHSUAzFoVTEUgjNKmz5rGTUQxjLsQTD8GzBkmjI8IjA4BZUiawV3ZI7LWXFvSqNRqm3TWspqHo6JaohZpZEiRPFK5LFDHyksqz1UPvP/GlmpETUUKGMc8UOkJKzZC6V7KSKVbREQikUoWVmsAYMikUoYoSUsKmZXGJCSoWf5LSjiyIhCopIUOfVvVQESq0qqqqr6qq5dVS/+qq////qsDCn9NYLB0jIkSz6sqCoNAUBBUFn56DRpKgaeSX8f/zEMQBATgFEAAARgCCws02TEFNRTMuOTgu"
        );
    }

    /** Version badge text, always derived from the running script's metadata (never a literal). */
    function rbhlBadgeText() {
        let v = "";
        try {
            if (typeof GM_info !== "undefined" && GM_info) {
                v = (GM_info.script && GM_info.script.version) || "";
                if (!v && GM_info.scriptMetaStr) {
                    const m = /@version\s+(\S+)/.exec(GM_info.scriptMetaStr);
                    if (m) v = m[1];
                }
            }
        } catch (e) {}
        return v ? "v" + v : "";
    }

    // === end of variable declarations ===

    function decrementImageSize(e) {
        GM_config.set("imgScale", Math.max(GM_config.get("imgScale") - 50, 0));
        toggleThumbnailSize("update only");
    }
    function incrementImageSize(e) {
        GM_config.set("imgScale", Math.min(GM_config.get("imgScale") + 50, 400));
        toggleThumbnailSize("update only");
    }

    $(document).ready(function main() {
        if (isOnThreatDefencePage) {
            // OnThreatDefencePage: check for captcha
            if (document.querySelector("#solve_string")) {
                console.log("Rarbg threat defence page");

                try {
                    // solveCaptcha(OCRAD);
                    unsafeEval(solveCaptcha, OCRAD);
                } catch (e) {
                    console.error("Error occurred while trying to solve captcha:\n", e);

                    const container = document.querySelector("tbody > :nth-child(2)");
                    const img = container.querySelector("img");
                    const captcha = document.querySelector("#solve_string");
                    const submitBtn = document.querySelector("#button_submit");
                    const textEl = img.previousElementSibling.previousElementSibling.previousElementSibling;
                    textEl.innerText += "Could not auto-solve capthca";

                    // prettier-ignore
                    /* tesseract.js
                     * https://tesseract.projectnaptha.com/
                     * https://cdn.jsdelivr.net/gh/naptha/tesseract.js@v1.0.14/dist/tesseract.min.js
                     */
/* eslint-disable */
                    (function(f){if(typeof exports==="object"&&typeof module!=="undefined"){module.exports=f()}else if(typeof define==="function"&&define.amd){define([],f)}else{var g;if(typeof window!=="undefined"){g=window}else if(typeof global!=="undefined"){g=global}else if(typeof self!=="undefined"){g=self}else{g=this}g.Tesseract=f()}})(function(){var define,module,exports;return function e(t,n,r){function s(o,u){if(!n[o]){if(!t[o]){var a=typeof require=="function"&&require;if(!u&&a)return a(o,!0);if(i)return i(o,!0);var f=new Error("Cannot find module '"+o+"'");throw f.code="MODULE_NOT_FOUND",f}var l=n[o]={exports:{}};t[o][0].call(l.exports,function(e){var n=t[o][1][e];return s(n?n:e)},l,l.exports,e,t,n,r)}return n[o].exports}var i=typeof require=="function"&&require;for(var o=0;o<r.length;o++)s(r[o]);return s}({1:[function(require,module,exports){var process=module.exports={};var cachedSetTimeout;var cachedClearTimeout;function defaultSetTimout(){throw new Error("setTimeout has not been defined")}function defaultClearTimeout(){throw new Error("clearTimeout has not been defined")}(function(){try{if(typeof setTimeout==="function"){cachedSetTimeout=setTimeout}else{cachedSetTimeout=defaultSetTimout}}catch(e){cachedSetTimeout=defaultSetTimout}try{if(typeof clearTimeout==="function"){cachedClearTimeout=clearTimeout}else{cachedClearTimeout=defaultClearTimeout}}catch(e){cachedClearTimeout=defaultClearTimeout}})();function runTimeout(fun){if(cachedSetTimeout===setTimeout){return setTimeout(fun,0)}if((cachedSetTimeout===defaultSetTimout||!cachedSetTimeout)&&setTimeout){cachedSetTimeout=setTimeout;return setTimeout(fun,0)}try{return cachedSetTimeout(fun,0)}catch(e){try{return cachedSetTimeout.call(null,fun,0)}catch(e){return cachedSetTimeout.call(this,fun,0)}}}function runClearTimeout(marker){if(cachedClearTimeout===clearTimeout){return clearTimeout(marker)}if((cachedClearTimeout===defaultClearTimeout||!cachedClearTimeout)&&clearTimeout){cachedClearTimeout=clearTimeout;return clearTimeout(marker)}try{return cachedClearTimeout(marker)}catch(e){try{return cachedClearTimeout.call(null,marker)}catch(e){return cachedClearTimeout.call(this,marker)}}}var queue=[];var draining=false;var currentQueue;var queueIndex=-1;function cleanUpNextTick(){if(!draining||!currentQueue){return}draining=false;if(currentQueue.length){queue=currentQueue.concat(queue)}else{queueIndex=-1}if(queue.length){drainQueue()}}function drainQueue(){if(draining){return}var timeout=runTimeout(cleanUpNextTick);draining=true;var len=queue.length;while(len){currentQueue=queue;queue=[];while(++queueIndex<len){if(currentQueue){currentQueue[queueIndex].run()}}queueIndex=-1;len=queue.length}currentQueue=null;draining=false;runClearTimeout(timeout)}process.nextTick=function(fun){var args=new Array(arguments.length-1);if(arguments.length>1){for(var i=1;i<arguments.length;i++){args[i-1]=arguments[i]}}queue.push(new Item(fun,args));if(queue.length===1&&!draining){runTimeout(drainQueue)}};function Item(fun,array){this.fun=fun;this.array=array}Item.prototype.run=function(){this.fun.apply(null,this.array)};process.title="browser";process.browser=true;process.env={};process.argv=[];process.version="";process.versions={};function noop(){}process.on=noop;process.addListener=noop;process.once=noop;process.off=noop;process.removeListener=noop;process.removeAllListeners=noop;process.emit=noop;process.prependListener=noop;process.prependOnceListener=noop;process.listeners=function(name){return[]};process.binding=function(name){throw new Error("process.binding is not supported")};process.cwd=function(){return"/"};process.chdir=function(dir){throw new Error("process.chdir is not supported")};process.umask=function(){return 0}},{}],2:[function(require,module,exports){module.exports={name:"tesseract.js",version:"1.0.13",description:"Pure Javascript Multilingual OCR",main:"src/index.js",scripts:{start:'concurrently --kill-others "watchify src/index.js  -t [ envify --NODE_ENV development ] -t [ babelify --presets [ es2015 ] ] -o dist/tesseract.dev.js --standalone Tesseract" "watchify src/browser/worker.js  -t [ envify --NODE_ENV development ] -t [ babelify --presets [ es2015 ] ] -o dist/worker.dev.js" "http-server -p 7355"',build:"browserify src/index.js -t [ babelify --presets [ es2015 ] ] -o dist/tesseract.js --standalone Tesseract && browserify src/browser/worker.js -t [ babelify --presets [ es2015 ] ] -o dist/worker.js && uglifyjs dist/tesseract.js --source-map -o dist/tesseract.min.js && uglifyjs dist/worker.js --source-map -o dist/worker.min.js",release:"npm run build && git commit -am 'new release' && git push && git tag `jq -r '.version' package.json` && git push origin --tags && npm publish"},browser:{"./src/node/index.js":"./src/browser/index.js"},author:"",license:"Apache-2.0",devDependencies:{"babel-preset-es2015":"^6.16.0",babelify:"^7.3.0",browserify:"^13.1.0",concurrently:"^3.1.0",envify:"^3.4.1","http-server":"^0.9.0",pako:"^1.0.3","uglify-js":"^3.4.9",watchify:"^3.7.0"},dependencies:{"file-type":"^3.8.0","isomorphic-fetch":"^2.2.1","is-url":"1.2.2","jpeg-js":"^0.2.0","level-js":"^2.2.4","node-fetch":"^1.6.3","object-assign":"^4.1.0","png.js":"^0.2.1","tesseract.js-core":"^1.0.2"},repository:{type:"git",url:"https://github.com/naptha/tesseract.js.git"},bugs:{url:"https://github.com/naptha/tesseract.js/issues"},homepage:"https://github.com/naptha/tesseract.js"}},{}],3:[function(require,module,exports){(function(process){"use strict";var defaultOptions={corePath:"https://cdn.jsdelivr.net/gh/naptha/tesseract.js-core@0.1.0/index.js",langPath:"https://tessdata.projectnaptha.com/3.02/"};if(process.env.NODE_ENV==="development"){console.debug("Using Development Configuration");defaultOptions.workerPath=location.protocol+"//"+location.host+"/dist/worker.dev.js?nocache="+Math.random().toString(36).slice(3)}else{var version=require("../../package.json").version;defaultOptions.workerPath="https://cdn.jsdelivr.net/gh/naptha/tesseract.js@"+version+"/dist/worker.js"}exports.defaultOptions=defaultOptions;exports.spawnWorker=function spawnWorker(instance,workerOptions){if(window.Blob&&window.URL){var blob=new Blob(['importScripts("'+workerOptions.workerPath+'");']);var worker=new Worker(window.URL.createObjectURL(blob))}else{var worker=new Worker(workerOptions.workerPath)}worker.onmessage=function(e){var packet=e.data;instance._recv(packet)};return worker};exports.terminateWorker=function(instance){instance.worker.terminate()};exports.sendPacket=function sendPacket(instance,packet){loadImage(packet.payload.image,function(img){packet.payload.image=img;instance.worker.postMessage(packet)})};function loadImage(image,cb){if(typeof image==="string"){if(/^\#/.test(image)){return loadImage(document.querySelector(image),cb)}else if(/(blob|data)\:/.test(image)){var im=new Image;im.src=image;im.onload=function(e){return loadImage(im,cb)};return}else{var xhr=new XMLHttpRequest;xhr.open("GET",image,true);xhr.responseType="blob";xhr.onload=function(e){return loadImage(xhr.response,cb)};xhr.onerror=function(e){if(/^https?:\/\//.test(image)&&!/^https:\/\/crossorigin.me/.test(image)){console.debug("Attempting to load image with CORS proxy");loadImage("https://crossorigin.me/"+image,cb)}};xhr.send(null);return}}else if(image instanceof File){var fr=new FileReader;fr.onload=function(e){return loadImage(fr.result,cb)};fr.readAsDataURL(image);return}else if(image instanceof Blob){return loadImage(URL.createObjectURL(image),cb)}else if(image.getContext){return loadImage(image.getContext("2d"),cb)}else if(image.tagName==="IMG"||image.tagName==="VIDEO"){var c=document.createElement("canvas");c.width=image.naturalWidth||image.videoWidth;c.height=image.naturalHeight||image.videoHeight;var ctx=c.getContext("2d");ctx.drawImage(image,0,0);return loadImage(ctx,cb)}else if(image.getImageData){var data=image.getImageData(0,0,image.canvas.width,image.canvas.height);return loadImage(data,cb)}else{return cb(image)}throw new Error("Missing return in loadImage cascade")}}).call(this,require("_process"))},{"../../package.json":2,_process:1}],4:[function(require,module,exports){"use strict";module.exports=function circularize(page){page.paragraphs=[];page.lines=[];page.words=[];page.symbols=[];page.blocks.forEach(function(block){block.page=page;block.lines=[];block.words=[];block.symbols=[];block.paragraphs.forEach(function(para){para.block=block;para.page=page;para.words=[];para.symbols=[];para.lines.forEach(function(line){line.paragraph=para;line.block=block;line.page=page;line.symbols=[];line.words.forEach(function(word){word.line=line;word.paragraph=para;word.block=block;word.page=page;word.symbols.forEach(function(sym){sym.word=word;sym.line=line;sym.paragraph=para;sym.block=block;sym.page=page;sym.line.symbols.push(sym);sym.paragraph.symbols.push(sym);sym.block.symbols.push(sym);sym.page.symbols.push(sym)});word.paragraph.words.push(word);word.block.words.push(word);word.page.words.push(word)});line.block.lines.push(line);line.page.lines.push(line)});para.page.paragraphs.push(para)})});return page}},{}],5:[function(require,module,exports){"use strict";var _createClass=function(){function defineProperties(target,props){for(var i=0;i<props.length;i++){var descriptor=props[i];descriptor.enumerable=descriptor.enumerable||false;descriptor.configurable=true;if("value"in descriptor)descriptor.writable=true;Object.defineProperty(target,descriptor.key,descriptor)}}return function(Constructor,protoProps,staticProps){if(protoProps)defineProperties(Constructor.prototype,protoProps);if(staticProps)defineProperties(Constructor,staticProps);return Constructor}}();function _classCallCheck(instance,Constructor){if(!(instance instanceof Constructor)){throw new TypeError("Cannot call a class as a function")}}var adapter=require("../node/index.js");var jobCounter=0;module.exports=function(){function TesseractJob(instance){_classCallCheck(this,TesseractJob);this.id="Job-"+ ++jobCounter+"-"+Math.random().toString(16).slice(3,8);this._instance=instance;this._resolve=[];this._reject=[];this._progress=[];this._finally=[]}_createClass(TesseractJob,[{key:"then",value:function then(resolve,reject){if(this._resolve.push){this._resolve.push(resolve)}else{resolve(this._resolve)}if(reject)this.catch(reject);return this}},{key:"catch",value:function _catch(reject){if(this._reject.push){this._reject.push(reject)}else{reject(this._reject)}return this}},{key:"progress",value:function progress(fn){this._progress.push(fn);return this}},{key:"finally",value:function _finally(fn){this._finally.push(fn);return this}},{key:"_send",value:function _send(action,payload){adapter.sendPacket(this._instance,{jobId:this.id,action:action,payload:payload})}},{key:"_handle",value:function _handle(packet){var data=packet.data;var runFinallyCbs=false;if(packet.status==="resolve"){if(this._resolve.length===0)console.log(data);this._resolve.forEach(function(fn){var ret=fn(data);if(ret&&typeof ret.then=="function"){console.warn("TesseractJob instances do not chain like ES6 Promises. To convert it into a real promise, use Promise.resolve.")}});this._resolve=data;this._instance._dequeue();runFinallyCbs=true}else if(packet.status==="reject"){if(this._reject.length===0)console.error(data);this._reject.forEach(function(fn){return fn(data)});this._reject=data;this._instance._dequeue();runFinallyCbs=true}else if(packet.status==="progress"){this._progress.forEach(function(fn){return fn(data)})}else{console.warn("Message type unknown",packet.status)}if(runFinallyCbs){this._finally.forEach(function(fn){return fn(data)})}}}]);return TesseractJob}()},{"../node/index.js":3}],6:[function(require,module,exports){"use strict";var _createClass=function(){function defineProperties(target,props){for(var i=0;i<props.length;i++){var descriptor=props[i];descriptor.enumerable=descriptor.enumerable||false;descriptor.configurable=true;if("value"in descriptor)descriptor.writable=true;Object.defineProperty(target,descriptor.key,descriptor)}}return function(Constructor,protoProps,staticProps){if(protoProps)defineProperties(Constructor.prototype,protoProps);if(staticProps)defineProperties(Constructor,staticProps);return Constructor}}();function _classCallCheck(instance,Constructor){if(!(instance instanceof Constructor)){throw new TypeError("Cannot call a class as a function")}}var adapter=require("./node/index.js");var circularize=require("./common/circularize.js");var TesseractJob=require("./common/job");var version=require("../package.json").version;var create=function create(){var workerOptions=arguments.length>0&&arguments[0]!==undefined?arguments[0]:{};var worker=new TesseractWorker(Object.assign({},adapter.defaultOptions,workerOptions));worker.create=create;worker.version=version;return worker};var TesseractWorker=function(){function TesseractWorker(workerOptions){_classCallCheck(this,TesseractWorker);this.worker=null;this.workerOptions=workerOptions;this._currentJob=null;this._queue=[]}_createClass(TesseractWorker,[{key:"recognize",value:function recognize(image){var _this=this;var options=arguments.length>1&&arguments[1]!==undefined?arguments[1]:{};return this._delay(function(job){if(typeof options==="string")options={lang:options};options.lang=options.lang||"eng";job._send("recognize",{image:image,options:options,workerOptions:_this.workerOptions})})}},{key:"detect",value:function detect(image){var _this2=this;var options=arguments.length>1&&arguments[1]!==undefined?arguments[1]:{};return this._delay(function(job){job._send("detect",{image:image,options:options,workerOptions:_this2.workerOptions})})}},{key:"terminate",value:function terminate(){if(this.worker)adapter.terminateWorker(this);this.worker=null;this._currentJob=null;this._queue=[]}},{key:"_delay",value:function _delay(fn){var _this3=this;if(!this.worker)this.worker=adapter.spawnWorker(this,this.workerOptions);var job=new TesseractJob(this);this._queue.push(function(e){_this3._queue.shift();_this3._currentJob=job;fn(job)});if(!this._currentJob)this._dequeue();return job}},{key:"_dequeue",value:function _dequeue(){this._currentJob=null;if(this._queue.length){this._queue[0]()}}},{key:"_recv",value:function _recv(packet){if(packet.status==="resolve"&&packet.action==="recognize"){packet.data=circularize(packet.data)}if(this._currentJob.id===packet.jobId){this._currentJob._handle(packet)}else{console.warn("Job ID "+packet.jobId+" not known.")}}}]);return TesseractWorker}();module.exports=create()},{"../package.json":2,"./common/circularize.js":4,"./common/job":5,"./node/index.js":3}]},{},[6])(6)});
/* eslint-enable */

                    function solveCaptchaTesseract(Tesseract) {
                        Tesseract.recognize(container.querySelector("img"), {
                            tessedit_char_whitelist: "123456789" + "ABCDEFGHIJKLMNOPQRSTUVWXY",
                        }).then(function (result) {
                            console.log("result", result, "\n", result.text);
                            document.querySelector("#solve_string").value = result;
                            return result;
                        });
                    }

                    unsafeEval(solveCaptchaTesseract, Tesseract);
                }
            }
        } else {
            // on torrent(s) page
            if (isOnSingleTorrentPage) {
                const mainTorrentLink = document.querySelector(
                    "body > table:nth-child(6) > tbody > tr > td:nth-child(2) > div > table > tbody > tr:nth-child(2) > td > div > table > tbody > tr:nth-child(1) > td.lista > a:nth-child(2)"
                );
                addImageSearchAnchor(mainTorrentLink, mainTorrentLink.innerText);

                const relatedTorrent = document.querySelector(".lista_related");
                if (relatedTorrent) {
                    const tr_tableHeader = relatedTorrent.closest("table").querySelector("tbody > tr");
                    const thumbsHeader = tr_tableHeader.firstElementChild.cloneNode();
                    thumbsHeader.innerText = "thumbnail";
                    tr_tableHeader.firstElementChild.before(thumbsHeader);
                }

                document.querySelectorAll(".js-modal-url").forEach(async function (a) {
                    if (!!a.querySelector("img")) return;
                    if (a.pathname.length < 2) return;
                    new Set(await getImagesFromUrl(a.href)).forEach((url) => {
                        var img = document.createElement("img");
                        img.src = url;
                        img.classList.add("descrimg");
                        var div = document.createElement("div");
                        div.appendChild(img);
                        a.appendChild(div);
                    });
                    replaceAllImageHosts();
                });

                // adding thumbnails
                for (const torrent of document.querySelectorAll('a[href^="/torrent/"]')) {
                    //creating and adding thumbnails
                    const cell = document.createElement("td");
                    const thumbnailLink = document.createElement("a");
                    const thumbnailImg = document.createElement("img");
                    thumbnailLink.href = torrent.href;

                    cell.classList.add("thumbnail-cell");
                    cell.classList.add("preview-image");
                    cell.appendChild(thumbnailLink);

                    // thumbnail
                    thumbnailImg.classList.add("preview-image");

                    const thumb = extractThumbnailSrc(torrent);
                    thumbnailImg.setAttribute("smallSrc", thumb);
                    thumbnailImg.setAttribute("bigSrc", getLargeThumbnail(thumb));

                    setThumbnail(thumbnailImg);
                    thumbnailLink.appendChild(thumbnailImg);

                    torrent.closest("tr").firstElementChild.before(cell);

                    thumbnailImg.style.width = "auto";
                    thumbnailImg.style["max-height"] = "500px";
                    thumbnailImg.style["max-width"] = "400px";
                    // thumbnailImg.style['margin-bottom'] = '20px';
                }

                replaceAllImageHosts();

                // putting the "Description:" row before the "Others:" row
                var poster = getElementsByXPath('(//tr[contains(., "Poster:")])[last()]')[0];
                if (poster) poster.after(getElementsByXPath('(//tr[contains(., "Description:")])[last()]')[0]);

                // remove VPN row
                const vpnR = getElementsByXPath('(//tr[contains(., "VPN:")])[last()]');
                if (vpnR && vpnR[0]) {
                    vpnR[0].remove();
                }

                void 0;
            } else if (isOnIndexPage) {
                if (isOnTop10page) {
                    function removeTop100(catcodes, slash_category) {
                        try {
                            var a = document.querySelector(
                                'body > table:nth-child(6) > tbody > tr > td:nth-child(2) > div > table > tbody > tr:nth-child(2) > td > a[href$="/top100.php?category[]=' +
                                    catcodes.join("&category[]=") +
                                    '"]'
                            );
                            // delete 3 elements before and 3 elements after and delete self
                            a.previousElementSibling.previousElementSibling.previousElementSibling.remove();
                            a.previousElementSibling.previousElementSibling.remove();
                            a.previousElementSibling.remove();
                            a.nextElementSibling.nextElementSibling.nextElementSibling.remove();
                            a.nextElementSibling.nextElementSibling.remove();
                            a.nextElementSibling.remove();
                            a.remove();
                            var h1Rss = document.querySelector(
                                'body > table > tbody > tr > td:nth-child(2) > div > table > tbody > tr:nth-child(2) > td > h1 > a[href$="/rssdd.php?categories=' +
                                    catcodes.join(";") +
                                    '"]'
                            ).parentElement;
                            h1Rss.nextElementSibling.remove();
                            h1Rss.remove();
                        } catch (e) {
                            console.warn(e);
                        }
                    }
                    if (GM_config.get("block Movies"))
                        removeTop100("14;15;16;17;21;22;42;44;45;46;47;48".split(";"), "movies");
                    if (GM_config.get("block XXX")) removeTop100("4".split(";"), "xxx");
                    if (GM_config.get("block TV shows")) removeTop100("18;19;41".split(";"), "tv");
                    if (GM_config.get("block Music")) removeTop100("23;24;25;26".split(";"), "music");
                    if (GM_config.get("block Games")) removeTop100("27;28;29;30;31;32;40".split(";"), "pc-games");
                }

                // if on torrent page (index)
                if (searchBox) {
                    searchBox.onkeyup = updateSearch;
                    const searchContainer = searchBox.closest("form").closest("div");
                    // making checkbox (fixed searchbar)
                    const moreBtn = searchContainer.querySelector(
                        'tr:nth-child(1) > td:nth-child(3), [id="filterBtn"]'
                    );
                    moreBtn &&
                        moreBtn.after(
                            $(
                                '<td><input id="static-checkbox" type="checkbox"><label for="static-checkbox" style="display: block;">fixed searchbar</label></td>'
                            )[0]
                        );

                    const checkbox = document.querySelector("#static-checkbox");
                    checkbox.onchange = function (e) {
                        const searchContainer = searchBox.closest("form").closest("div");

                        if (checkbox.checked) {
                            searchContainer.style.position = "fixed";
                            searchContainer.style.top = "0";
                            searchContainer.style.left = "702px";
                        } else {
                            searchContainer.style.position = "";
                            searchContainer.style.top = "";
                            searchContainer.style.left = "";
                        }
                        GM_config.set("staticSearchbar", checkbox.checked);
                        GM_config.write();
                    };
                }

                if (GM_config.get("staticSearchbar")) {
                    checkbox.click();
                }

                if (GM_getValue("isFirstVisit", true)) {
                    console.log("is first visit");
                    GM_config.open();
                    GM_setValue("isFirstVisit", false);
                }

                for (const tbodyEl of tbodyEls) {
                    const mldlCol = appendColumn(tbodyEl, "ML DL<br>Download all", "File", addDlAndMl);
                    mldlCol.header.addEventListener("click", downloadAllTorrents);
                    const bulk = createElement(
                        '<a class="torrent-mc-all" href="javascript:void(0);" title="Copy all visible magnets" style="cursor:pointer;text-decoration:none">&#128203; Copy all</a>'
                    );
                    bulk.addEventListener("click", (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        copyAllVisibleMagnets();
                    });
                    mldlCol.header.appendChild(document.createElement("br"));
                    mldlCol.header.appendChild(bulk);
                }

                if (GM_config.get("infiniteScrolling") && !isOnTop10page) {
                    // infiniteScrolling
                    /**
                     * Find the "next page" URL inside a (live or fetched) results document.
                     * Re-evaluated against every newly loaded page so page 2+ never reuses
                     * selectors that were computed from page 1's pager positions.
                     * @param {Document} doc
                     * @param {string} baseUrl - URL the document was loaded from (for relative hrefs)
                     * @returns {string|undefined} absolute URL (hash stripped), or undefined on the last page
                     */
                    // @@pager-begin
                    /**
                     * rargb.to's own pager emits /torrents.php/N/ links, which return an empty
                     * "Index page" (0 rows). /torrents/N/ serves the real listing, so rewrite.
                     * @param {string} href - absolute URL
                     * @returns {string} possibly rewritten absolute URL
                     */
                    function rewriteTorrentsPhpPagerUrl(href) {
                        try {
                            const url = new URL(href);
                            const m = /^\/torrents\.php\/(\d+)\/?$/.exec(url.pathname);
                            if (m) url.pathname = "/torrents/" + m[1] + "/";
                            return url.href;
                        } catch (e) {
                            return href;
                        }
                    }
                    // @@pager-end

                    function findNextPageUrl(doc, baseUrl) {
                        if (!doc || !doc.querySelector) return undefined;
                        let nextA = doc.querySelector('a[title="next page"]');
                        const pager = doc.querySelector("#pager_links");
                        if (!nextA && pager) {
                            // the anchor right after the <b> current-page marker
                            const current = Array.from(pager.children).find((el) => el.tagName === "B");
                            let sib = current ? current.nextElementSibling : null;
                            while (sib && sib.tagName !== "A") sib = sib.nextElementSibling;
                            nextA = sib;
                        }
                        if (!nextA && pager) {
                            nextA = Array.from(pager.querySelectorAll("a")).find(
                                (a) => a.textContent.trim() === ">>"
                            );
                        }
                        const href = nextA && nextA.getAttribute("href");
                        if (!href || href.trim().startsWith("javascript:") || href.trim() === "#") return undefined;
                        try {
                            const url = new URL(href, baseUrl || location.href);
                            url.hash = "";
                            return rewriteTorrentsPhpPagerUrl(url.href);
                        } catch (e) {
                            console.warn("[infiniteScroll] bad next-page href:", href, e);
                            return undefined;
                        }
                    }

                    (function makeInfiniteScroll() {
                        const tbody = [
                            "div.content-rounded table.lista-rounded tbody:nth-child(1) tr:nth-child(2) td:nth-child(1) > table.lista2t:nth-child(9) > tbody",
                            ".lista2t > tbody",
                        ];
                        const nav = [
                            "#pager_links",
                            "td:nth-child(2) div.content-rounded table.lista-rounded tbody:nth-child(1) > tr:nth-child(3)",
                        ];

                        const normalizeUrl = (u) => {
                            try {
                                const url = new URL(u, location.href);
                                url.hash = "";
                                return url.href;
                            } catch (e) {
                                return String(u);
                            }
                        };
                        // URLs already loaded (page 1 included) — never load the same page twice
                        const loadedUrls = new Set([normalizeUrl(location.href)]);
                        // most recently loaded document + its URL; the next URL is read from it
                        let lastDoc = document;
                        let lastDocUrl = location.href;
                        let reachedEnd = false;

                        const nextPagePath = function () {
                            const next = findNextPageUrl(lastDoc, lastDocUrl);
                            if (!next || loadedUrls.has(next)) return undefined;
                            return next;
                        };

                        if (!nextPagePath()) {
                            if (debug) console.log("[infiniteScroll] no next page link found, not enabling infinite scroll");
                            return;
                        }

                        const container =
                            tbodyEls[0].parentElement || getElementsByXPath("//table[@class='lista2t']")[0];
                        const infscrollOptions = {
                            path: nextPagePath,
                            append: tbody.join(", "), // the table
                            hideNav: nav.join(", "),
                            responseType: "document",
                            // built-in checkLastPage runs before our 'load' listener (stale lastDoc),
                            // so the last-page check is done in our own 'load' handler instead
                            checkLastPage: false,
                            scrollThreshold: 600,
                        };
                        if (debug) console.log("infinitescroll options:", infscrollOptions);
                        const infScroll = new InfiniteScroll(container, infscrollOptions);

                        // Expose for RBHighlighter.ensureScrollable() — when our
                        // hide-below-threshold filter removes enough rows that the
                        // remaining content is shorter than the viewport, scroll
                        // events stop firing and InfiniteScroll never advances. The
                        // highlighter pokes this handle to force a load when needed.
                        unsafeWindow.__infScroll = infScroll;
                        // RBHighlighter's first pass ran before this instance existed; let it re-check
                        try {
                            window.dispatchEvent(new CustomEvent("rb:infscroll-ready"));
                        } catch (e) {
                            if (debug) console.warn("[infiniteScroll] rb:infscroll-ready dispatch failed", e);
                        }

                        // status messages ("End of results" / "Load more") live in a div right after
                        // the torrents table, so the table only ever holds the header row + torrent rows
                        function addStatusRow(className, contentEl) {
                            const div = document.createElement("div");
                            div.className = className;
                            div.style.textAlign = "center";
                            div.style.padding = "8px";
                            div.appendChild(contentEl);
                            container.insertAdjacentElement("afterend", div);
                            return div;
                        }

                        function addEndRow() {
                            if (document.querySelector(".rb-end-of-results")) return;
                            addStatusRow("rb-end-of-results", document.createTextNode("End of results"));
                        }

                        // track the freshly loaded document so the path function reads page N's pager
                        const emptyRetries = {};
                        infScroll.on("load", function (response, path) {
                            const rowCount =
                                response && response.querySelectorAll
                                    ? response.querySelectorAll("tr.lista2").length
                                    : 0;
                            if (rowCount === 0) {
                                // an empty page is NOT the end of results (e.g. the site's "Index page"):
                                // keep it out of loadedUrls / lastDoc so a retry hits the same URL
                                const key = normalizeUrl(path);
                                if (!emptyRetries[key]) {
                                    emptyRetries[key] = 1;
                                    setTimeout(function () {
                                        infScroll.canLoad = true;
                                        infScroll.isLoading = false;
                                        infScroll.loadNextPage();
                                    }, 500);
                                } else {
                                    showEmptyPage(path);
                                }
                                return;
                            }
                            loadedUrls.add(normalizeUrl(path));
                            if (response && response.URL) loadedUrls.add(normalizeUrl(response.URL));
                            if (response && response.querySelector) {
                                lastDoc = response;
                                lastDocUrl = path;
                            }
                            if (!nextPagePath()) {
                                infScroll.lastPageReached(response, path);
                            }
                        });

                        function showEmptyPage(path) {
                            // every empty result (including a manual retry that is still empty) must stop
                            // scroll-triggered loading and re-offer the retry control; only the notice is deduped
                            infScroll.canLoad = false;
                            if (!document.querySelector(".rb-empty-page")) {
                                const m =
                                    /\/(\d+)\/?(?:\?|$)/.exec(String(path)) || /[?&]page=(\d+)/.exec(String(path));
                                const link = document.createElement("a");
                                link.href = path;
                                link.textContent =
                                    "Page " + (m ? m[1] : "") + " returned no results \u2014 open it directly";
                                addStatusRow("rb-empty-page", link);
                            }
                            // also offer a manual retry
                            showLoadMore();
                        }

                        infScroll.on("last", function () {
                            reachedEnd = true;
                            // if the last page is still being appended, the append handler adds the row
                            if (!infScroll.isLoading) addEndRow();
                        });

                        function showLoadMore() {
                            if (document.querySelector(".rb-load-more")) return;
                            const link = document.createElement("a");
                            link.href = "#";
                            link.textContent = "Load more";
                            const row = addStatusRow("rb-load-more", link);
                            link.addEventListener(
                                "click",
                                function (e) {
                                    e.preventDefault();
                                    row.remove();
                                    infScroll.canLoad = true;
                                    infScroll.loadNextPage();
                                },
                                { once: true }
                            );
                        }

                        infScroll.on("error", function (error, path) {
                            console.warn("[infiniteScroll] failed to load", path, error);
                            showLoadMore();
                        });

                        // upon appending a new page
                        infScroll.on("append", function (response, path, items) {
                            const appendedRows = [];
                            for (const item of Array.from(items || [])) {
                                if (item === tbodyEls[0]) continue;
                                // column index of "File" in the NEW page's own header (rows arrive without our extra columns)
                                let fileIdx = -1;
                                try {
                                    fileIdx = getColumnIndex(item, "File");
                                } catch (error) {
                                    console.warn("[infiniteScroll] could not read header of appended page", error);
                                }
                                if (fileIdx < 0) fileIdx = 1;

                                const rows = Array.from(item.querySelectorAll("tr.lista2"));
                                for (const row of rows) {
                                    tbodyEls[0].appendChild(row);
                                    appendedRows.push(row);
                                    const cells = Array.from(row.children);
                                    const fileCell = cells[fileIdx] || cells[1];
                                    if (fileCell) {
                                        try {
                                            appendColumnCell(fileCell);
                                        } catch (error) {
                                            console.warn("[infiniteScroll] could not add DL/ML cell", error);
                                        }
                                    }
                                }

                                // remove the appended duplicate header table/tbody (only header rows left)
                                if (item.isConnected && !item.querySelector("tr.lista2")) {
                                    const parentTable = item.parentElement;
                                    item.remove();
                                    if (
                                        parentTable &&
                                        parentTable !== container &&
                                        parentTable.tagName === "TABLE" &&
                                        !parentTable.querySelector("tr")
                                    ) {
                                        parentTable.remove();
                                    }
                                }
                            }

                            // thumbnails for the new rows (idempotent; the MutationObserver also covers this)
                            try {
                                appendColumn(tbodyEls[0], "Thumbnails", "Cat.", addThumbnailColumn, appendedRows);
                            } catch (error) {
                                console.warn("[infiniteScroll] could not add thumbnails to new rows", error);
                            }

                            // filter the new torrents that just arrived (the older rows already match the query)
                            updateSearch(appendedRows);

                            if (reachedEnd) addEndRow();
                        });
                    })();
                }
            } else if (isOnWrongTorrentLinkPage) {
                // this torrent link has failed, then we have to go to the torrent page and download it
                const torrentPageUrl = new URL(location.href).searchParams.get("tpageurl"); // get the previously injected page url here
                if (torrentPageUrl) {
                    fetchDoc(torrentPageUrl).then((doc) => {
                        const torrentDownloadLink = doc.querySelector("td.lista a[onmouseover]");
                        location.assign(torrentDownloadLink.href);
                        document.addEventListener("DOMContentLoaded", () => document.close());
                        document.addEventListener("load", () => document.close());
                        setTimeout(() => window.close(), 1000);
                    });
                } else {
                    console.warn('"tpageurl" is not in the location params!');
                    window.close();
                }
            } else if (/\/index\d+\.php/.test(location.pathname)) {
                if (GM_config.get("autoExitIndexPhp")) {
                    location.assign("/torrents.php");
                }
            }

            (function onLoad() {
                dlog("loaded");
                document.body.onclick = null; // remove annoying click listeners

                // remove annoying search description
                const searchDescription = document.querySelector("#SearchDescription");
                if (searchDescription) searchDescription.remove();

                // remove annoying signup form that doesn't work
                const signinForm = document.querySelector('form[action="/login"]');
                if (signinForm) signinForm.remove();
                const signinTab = document.querySelector(
                    "body > table:nth-child(5) > tbody > tr > td > table > tbody > tr > td.header4"
                );
                if (signinTab) signinTab.remove();

                if (GM_config.get("hideRecommendedTorrents")) {
                    // remove recommended torrents
                    const recTor = document.querySelector('tr > [valign="top"] > [onmouseout="return nd();"]');
                    if (recTor) recTor.closest("div").remove();
                }

                // remove "recommended torrents" title
                const recTitle = getElementsByXPath('(//text()[contains(., "Recommended torrents :")])/../../..')[0];
                if (recTitle) recTitle.remove();

                // scroll the table to view (top of screen will be the first torrent)
                const mainTable = document.querySelector(
                    "body > table:nth-child(6) > tbody > tr > td:nth-child(2) > div > table > tbody > tr:nth-child(1) > td > table.lista2t"
                );
                if (mainTable) mainTable.scrollIntoView();

                // adding a dropdown list for mirrors
                (function addMirrorsDropdown() {
                    const blankTab = document.querySelector("td.header:nth-child(1)");
                    if (!blankTab) return;

                    const mirrorsTab = document.createElement("td");
                    mirrorsTab.className = "header3";
                    mirrorsTab.innerText = "Switch to mirror site:";

                    function openAllMirrors() {
                        dlog("opening all mirrors");

                        for (const hostnames of mirrorsTab.querySelectorAll("option.mirrors-option")) {
                            window.open(extractUrlFromMirrorHost(hostnames), "_blank");
                        }
                    }

                    function extractUrlFromMirrorHost(hostnameText) {
                        const split = location.href.split("/").slice(2);
                        split[0] = hostnameText;
                        return split.join("/");
                    }

                    const mirrorsSelect = document.createElement("select");
                    mirrorsSelect.onchange = function () {
                        if (!this.value) return;

                        dlog("this:", this);

                        if (this.value === "Open ALL mirrors") {
                            openAllMirrors();
                        } else {
                            location.assign(extractUrlFromMirrorHost(this.value));
                        }
                    };
                    mirrorsTab.appendChild(mirrorsSelect);

                    for (const mirror of GM_config.get("mirrors").split("\n")) {
                        const option = document.createElement("option");
                        option.className = "mirrors-option";
                        option.value = mirror;
                        try {
                            option.innerText = new URL(mirror).hostname;
                            if (option.innerText !== location.hostname) {
                                mirrorsSelect.appendChild(option);
                            }
                        } catch (e) {}
                    }

                    // adding another last one (which would be THIS hostsname's url)
                    const option_thisHostname = document.createElement("option");
                    option_thisHostname.innerText = location.hostname;
                    option_thisHostname.setAttribute("selected", "");
                    mirrorsSelect.appendChild(option_thisHostname);

                    // another option to open ALL the hostnames in the new tab
                    const option_openAllMirrors = document.createElement("option");
                    option_openAllMirrors.innerText = "Open ALL mirrors";
                    option_openAllMirrors.id = "open-all-mirrors";
                    option_openAllMirrors.setAttribute("selected", "");
                    option_openAllMirrors.onclick = openAllMirrors;
                    mirrorsSelect.appendChild(option_openAllMirrors);

                    mirrorsSelect.selectedIndex--;

                    blankTab.after(mirrorsTab);
                })();

                // create settings tab
                if (!document.querySelector("#settingsTab")) {
                    var lastTab = document.querySelector(
                        "tbody > tr > td > table > tbody > tr > td:last-child[class^='header3']" +
                            ", body > div.topnav > div.postContUp > button:last-child"
                    );
                    var settingsTab = lastTab.cloneNode();
                    settingsTab.id = "settingsTab";
                    settingsTab.onclick = function (e) {
                        GM_config.open();
                    };
                    var a = document.createElement("a");
                    a.innerText = "⚙️ Script Settings";
                    settingsTab.appendChild(a);
                    settingsTab.style["background-color"] = "green";
                    lastTab.after(settingsTab);
                }
            })();

            if (isOnIndexPage) initHoverGallery();
            if (isOnIndexPage) initRowTooltip();

            // batch = { rows: newly added tr.lista2 rows, roots: added subtrees } (see observeDocument)
            observeDocument((batch) => {
                if (isOnIndexPage) {
                    for (const tbodyEl of tbodyEls) {
                        const newCol = appendColumn(tbodyEl, "Thumbnails", "Cat.", addThumbnailColumn, batch.rows);
                        if (!newCol.header.querySelector(".decrementImageSizeBtn")) {
                            var decrementImageSizeBtn = createElement(
                                '<a href="#" style="margin: 2px" class="decrementImageSizeBtn">(-)</a>'
                            );
                            decrementImageSizeBtn.addEventListener("click", decrementImageSize);

                            var incrementImageSizeBtn = createElement(
                                '<a href="#" style="margin: 2px" class="incrementImageSizeBtn">(+)</a>'
                            );
                            incrementImageSizeBtn.addEventListener("click", incrementImageSize);

                            var nobr = document.createElement("nobr");
                            newCol.header.appendChild(nobr);
                            nobr.appendChild(decrementImageSizeBtn);
                            nobr.appendChild(incrementImageSizeBtn);
                        }
                    }
                }

                dealWithTorrents(batch.rows, batch.roots);

                // group torrents (only the groups the new rows joined can have gained a duplicate)
                const touchedGroups = updateTorrentGroups(batch.rows);
                if (GM_config.get("deduplicateTorrents")) {
                    for (const torrentAnchors of touchedGroups) {
                        if (torrentAnchors.length > 1) {
                            Array.from(torrentAnchors)
                                .slice(1)
                                .forEach((el) => el.parentElement.parentElement.remove());
                        }
                    }
                }

                // remove links for adds that cover the screen (they arrive as added nodes)
                const AD_SEL = '[style*="2147483647"], a[href*="https://s4yxaqyq95.com/"]';
                for (const root of batch.roots) {
                    if (!root.isConnected) continue;
                    const found = root.matches && root.matches(AD_SEL) ? [root] : [];
                    for (const x of [...found, ...root.querySelectorAll(AD_SEL)]) {
                        if (debug) console.debug("removed redirect element:", x);
                        x.remove();
                    }
                }
            });
        }
    });

    // (#17) Single-key shortcuts: H toggle hide-below-threshold, M toggle the modal,
    // / focus search, J/K walk visible rows. Pure mapper so it is unit-testable;
    // returns an action name or null. Ignores typing targets and modifier combos.
    function rbhlKeyAction(e) {
        if (!e || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return null;
        // Events from inside the modal's shadow root are retargeted to the host div,
        // so resolve the real origin via composedPath() before the typing check.
        const path = typeof e.composedPath === "function" ? e.composedPath() : null;
        const t = (path && path.length && path[0]) || e.target;
        if (t && t.nodeType === 1) {
            const tag = (t.tagName || "").toUpperCase();
            if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable) return null;
        }
        switch (String(e.key)) {
            case "h":
            case "H":
                return "toggleHide";
            case "m":
            case "M":
                return "togglePanel";
            case "/":
                return "focusSearch";
            case "j":
            case "J":
                return "nextRow";
            case "k":
            case "K":
                return "prevRow";
        }
        return null;
    }

    function rbhlVisibleRows() {
        return Array.from(document.querySelectorAll(".lista2t > tbody > tr.lista2")).filter(
            (r) => r.getAttribute("data-rb-below") !== "1" && r.getClientRects().length > 0
        );
    }

    function rbhlMoveSelection(dir) {
        const rows = rbhlVisibleRows();
        if (!rows.length) return;
        if (!document.getElementById("rbhl-kb-style")) {
            const st = document.createElement("style");
            st.id = "rbhl-kb-style";
            st.textContent = "tr.rbhl-kb-sel { outline: 2px solid #4a9eff !important; outline-offset: -2px; }";
            (document.head || document.documentElement).appendChild(st);
        }
        const cur = document.querySelector("tr.rbhl-kb-sel");
        let i = cur ? rows.indexOf(cur) : -1;
        if (cur) cur.classList.remove("rbhl-kb-sel");
        i = i === -1 ? (dir > 0 ? 0 : rows.length - 1) : Math.max(0, Math.min(rows.length - 1, i + dir));
        rows[i].classList.add("rbhl-kb-sel");
        rows[i].scrollIntoView({ block: "center" });
    }

    function rbhlRunKeyAction(action) {
        if (action === "toggleHide") {
            const hl = unsafeWindow.__rbhl;
            if (!hl) return false;
            if (unsafeWindow.__rbhlPanel && unsafeWindow.__rbhlPanel.setHideBelow) {
                unsafeWindow.__rbhlPanel.setHideBelow(!hl.settings.hideBelow);
            } else {
                hl.settings.hideBelow = !hl.settings.hideBelow;
                hl.apply();
            }
        } else if (action === "togglePanel") {
            if (!unsafeWindow.__rbhlPanel) return false;
            unsafeWindow.__rbhlPanel.toggle();
        } else if (action === "focusSearch") {
            const bar = document.querySelector("#searchinput");
            if (!bar) return false;
            bar.click();
            bar.scrollIntoView();
            bar.select();
            bar.setSelectionRange(bar.value.length, bar.value.length);
        } else if (action === "nextRow") rbhlMoveSelection(1);
        else if (action === "prevRow") rbhlMoveSelection(-1);
        else return false;
        return true;
    }

    document.addEventListener("keydown", function (e) {
        const action = rbhlKeyAction(e);
        if (action && rbhlRunKeyAction(action)) e.preventDefault();
    });
    try {
        unsafeWindow.__rbhlKeys = { action: rbhlKeyAction, run: rbhlRunKeyAction };
    } catch (err) {}

    (function bindKeys() {
        if (typeof Mousetrap === "undefined") return;
        Mousetrap.bind(["space"], (e) => {
            solveCaptcha(); // TODO: remove this, this is just for debugging
        });

        Mousetrap.bind("ctrl+/", function (e) {
            // Toggle the new floating settings modal (was: open legacy GM_config).
            // The legacy panel is still reachable via the modal's "Open full
            // settings…" button, the green "⚙ Script Settings" navbar tab, or
            // the Tampermonkey menu command. Falls back to GM_config.open()
            // only if the modal toggle isn't available yet.
            try {
                if (unsafeWindow.__rbhlPanel && typeof unsafeWindow.__rbhlPanel.toggle === "function") {
                    unsafeWindow.__rbhlPanel.toggle();
                    if (e && e.preventDefault) e.preventDefault();
                    return false;
                }
            } catch (err) {}
            GM_config.open();
        });
        // "/" (focus search) now lives in the shared keydown dispatcher above (rbhlKeyAction).

        Mousetrap.bind(["`"], (e) => toggleThumbnailSize());

        // saves an html and json file for all torrents on page
        Mousetrap.bind(["ctrl+s"], (e) => {
            document
                .querySelectorAll("body > table > tbody > tr > td:nth-child(4) > a.torrent-ml")
                .forEach((a) => (a.protocol = "magnet:"));

            document.querySelectorAll("a").forEach(
                (a) => a.setAttribute("href", relativeToAbsoluteURL(a.getAttribute("href"), "https://rarbgprx.org/"))
                // TODO: remove rarbgprx.org and put something more general
            );

            // converting image URLs to base64 (so they'd be saved in the page)
            Promise.all(
                Array.from(document.querySelectorAll("img")).map(
                    (img) =>
                        new Promise((resolve, reject) => {
                            fetchB64ImgUrl(img.src)
                                .then((bin) => resolve((img.src = bin || img.src)))
                                .catch(reject);

                            setTimeout(resolve, 2000);
                        })
                )
            )
                .then((promises) => {
                    dlog("SUCCESSFULLY converted image urls to base64", promises);
                })
                .finally(function (promises) {
                    const rows = document.querySelectorAll("table > tbody > tr.lista2");
                    const torrentJsons = Array.from(rows).map((row) => {
                        try {
                            const a = row.querySelector("a[onmouseover]");
                            const thumbnail = row.querySelector("td.thumbnail-cell > a > img.preview-image ");
                            const ml = row.querySelector(".torrent-ml");
                            const torrentLink = row.querySelector(".torrent-dl");
                            return {
                                title: a.title || a.innerText,
                                page: a.href,
                                torrentLink: torrentLink ? torrentLink.href : "",
                                magnetLink: ml ? encodeURI(ml.href) : "",
                                thumbnailSrc: thumbnail ? thumbnail.src : "",
                            };
                        } catch (e) {}
                    });
                    const torrentsObject = {
                        documentTitle: document.title,
                        date: Date.now(),
                        torrents: torrentJsons,
                    };

                    const tableOuterHTML = document.querySelector("table.lista2t, table.lista").outerHTML;
                    const summaryHTML = `<html lang="en">${document.head.outerHTML}<body>${tableOuterHTML}</body></html>`;

                    anchorClick(
                        makeTextFile(JSON.stringify(torrentsObject, null, 4)),
                        document.title + " [" + rows.length + "]" + " info.json"
                    );
                    anchorClick(makeTextFile(summaryHTML), document.title + " [" + rows.length + "]" + " summary.html");
                });
        });
        Mousetrap.bind(["d a"], function (e) {
            document.querySelectorAll(`img[src="${ICON_DESCRIPTION}"]`).forEach((img) => img.parentElement.click());
        });

        // increase thumbnail size
        Mousetrap.bind("=", incrementImageSize);
        // decrease thumbnail size
        Mousetrap.bind("-", decrementImageSize);

        // binding each key to a category
        // then you can change categories by pressing that key (like "m" for (M)ovie)
        if (debug) console.group("Binding keys to categories:");
        for (const [key, catName] of Object.entries(catKeyMap)) {
            dlog(`"${key}": "${catName}"`);
            Mousetrap.bind(key, function (e) {
                const catCode = catCodeMap[catName].join(";");

                if (typeof URL !== "undefined") {
                    const url = new URL(location.href);
                    url.searchParams.set("category", catCode);
                    url.pathname = "/torrents.php";
                    location.assign(url.toString());
                } else {
                    location.assign("/torrents.php?category=" + catCode);
                }
            });
        }
        if (debug) console.groupEnd();
    })();

    function addThumbnailColumn(cell, torrent, row) {
        // = Creating and adding thumbnail cell
        // var cell = document.createElement('td');
        const thumbnailLink = document.createElement("a");
        const thumbnailImg = document.createElement("img");

        cell.classList.add("thumbnail-cell");
        cell.appendChild(thumbnailLink);
        thumbnailLink.appendChild(thumbnailImg);

        const dllink = row.querySelector("a.torrent-dl");
        const ml = row.querySelector("a.torrent-ml");
        const dlurl = dllink ? dllink.href : extractTorrentDL(torrent);

        // thumbnail link
        (function setLinkHref() {
            switch (GM_config.get("thumbnailLink")) {
                case "magnetLink":
                    try {
                        thumbnailLink.href = ml;
                        if (!/^magnet:\?/.test(thumbnailLink.href))
                            // noinspection ExceptionCaughtLocallyJS
                            throw new Error("Not a magnet link");
                    } catch (e) {
                        thumbnailLink.href = dlurl;
                    }
                    break;
                case "torrentLink":
                    try {
                        thumbnailLink.href = dlurl;
                    } catch (e) {
                        thumbnailLink.href = ml;
                        if (debug) console.debug("Using MagnetLink for torrent thumbnail since torrent failed:", ml);
                    }
                    break;
                case "torrentPageLink":
                    thumbnailLink.href = torrent.href;
                    break;
            }
        })();

        if (thumbnailLink.href.indexOf("undefined") >= 0)
            console.warn("thumbnail Link:", thumbnailLink, "torrent:", torrent.innerText, "dl", dlurl);

        // thumbnail
        thumbnailImg.onmouseover = function playSound() {
            if (GM_config.get("thumbnailHoverSound")) {
                try {
                    var snd = PlaySound(
                        "data:audio/wav;base64," +
                            "//OAxAAAAAAAAAAAAFhpbmcAAAAPAAAABwAABpwAIyMjIyMjIyMjIyMjIyNiYmJiYmJiYmJiYmJiYoaGhoaGhoaGhoaGhoaGs7Ozs7Ozs7Ozs7Ozs7Oz19fX19fX19fX19fX19f7+/v7+/v7+/v7+/v7+///////////////////AAAAOUxBTUUzLjk4cgJuAAAAACxtAAAURiQEPiIAAEYAAAacNLR+MgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/zgMQALgJKEAVceAEvDWSMMdDU1bDzruVPa709biTpr5M/jQ3RMD9vzP38U8LPTe65NBlcxiE041bC8AGAaC7/IYAAAAIAFxGSOmCkAyBIBcB6CcGgoKqxWRIafOc0zTOs6FA8ze+GBDCdlzNND1e/ve9KPGBWKxWMkT0/97v36sVjyJr/FH79+/fv49/e/9KUpS99//5u8eUpTX//+b3vf///+lH78P/+AAAAOAP6HhgB4/APDw98MP////+IAO/MR4ePAwggCEEBhlgu6Yz/87DEC08cMg1xn9gAUFGpgKgI8YZyf4mAmgxxgXaoyfOykqmKxmJhs74sUAAkAyBkZoMB1AejExQ1wwfcDgMFkANDAFQA8FB1g8ALmfoxhjKcxftxg6UudRxoxUmEloGBEyY0Ky6eMNHLJhBGZEMlAKDhGXz4oFOPDkMCoAi0IQoxUSSnBQEh3v+n+3+dH1bbQ+gEOAwcOA8jBgGhSMAOsmPZZ3o9FKV/qf+ylaqOymKmCmzSlAmRrDffwlX7xoeZZWIZxt26tmfdnTuyyIxWCqty1Ko1hzKzv8eYfq7jdzlGGGPc+fnUxoZVXpc6Wkmb1B9qmwtXe/v7mu7/HX8/m+W//D88N/v/5zCtnVxq4Vb1bH8sss8vs/Vwv939q1vWv1+9/++fr9Y6z3v+fy9vDnPta1zWOOt7v/OGusQqIYBGAuGA4gPRgKoCWYIUDPmEzB9Ji+xBObVsQ7GCXgaRgKQKyYHCAXGAeAHZgf/zgMQuOXr6CAPfoAH0AdmAmANJgHwBCAgBVejUn0jsOSx745R34tLB4ICRUug0UiAo2TUumpXNDcsmxUIEBQKQ4c5RJIGyyaKhVIaH6idjE3RQLpifZRiZibSJmJfSnFHHMnMSJJoGNFSa0lOdINrNzibuYOqank2OrW1NSRsmydabOpVMySUi7LXRTTWpjdDuz1JvdJNZrRUs2SspSSS6aFFC6JgepKhgJaH/XfYtMr3+kinu7+vO0SdXtgCRW+T/74ZPIbgEARJQKAaCiYD/85DECznDlgAS8w1xgE4YIIuJiNPGHGH/mYMYzBgohNmCuBaPCQGNGFURBpCwACTSsEgiEAtdcGkbtuS3pbGrbi6EAAI8AnOQ/BsFSmdkk5NxqGhUASH8OROljFy/RSuXxNXhJNyErYUMPvkQ1EMZ2dSJHXWIomnSqv7z+Gry3NuboB23/L5NIkblFlTkefY88Xc+hrCq+7A+U6Vq5X2NXyxE/FzzIHk8pGki6Nge+WGRqyoUSpUsovx9LRpJp0tMu2jWQrcO7RbT287sQ/+p0/Zn2P8K2ah68b8iYfeuva7yTjP08JiMFkFACA8A2HAqGDWCCUCamT2NodzfBxmwhkmIIFT/84DEHDesQfgC8w0dGBoDIYLYXpiaBLgACJpbMILcppb034fmaHGWtdh1/pfDENM+GgElJ/CvOENQbQH1C2GZNiZWR9H1/4zWO+7dc8SvOkbZqnb3sWxLfe1Ly3W1jcFfflePRRge3ptHW7TlLTq3Zd1pmO5drPOW+lt+lLM525XBdGHwPQHBoK0CtE6dIrjlRBmRm3KEuXic5/OsuMt6qsiOYW+PFNuo1pC0TWqinrGLw8qU23L7s05+zIvSCntp1ethSHTNMtKlT4SLhsk6//OAxAAweyXsPOpHHAkpzAEKjBoHSUAzFoVTEUgjNKmz5rGTUQxjLsQTD8GzBkmjI8IjA4BZUiawV3ZI7LWXFvSqNRqm3TWspqHo6JaohZpZEiRPFK5LFDHyksqz1UPvP/GlmpETUUKGMc8UOkJKzZC6V7KSKVbREQikUoWVmsAYMikUoYoSUsKmZXGJCSoWf5LSjiyIhCopIUOfVvVQESq0qqqqr6qq5dVS/+qq////qsDCn9NYLB0jIkSz6sqCoNAUBBUFn56DRpKgaeSX8f/zEMQBATgFEAAARgCCws02TEFNRTMuOTgu"
                    );
                } catch (e) {}
            }
        };
        thumbnailImg.classList.add("preview-image");
        thumbnailImg.classList.add("zoom");
        const src = extractThumbnailSrc(torrent);
        thumbnailImg.setAttribute("smallSrc", src);
        thumbnailImg.setAttribute("bigSrc", getLargeThumbnail(src));
        setThumbnail(thumbnailImg);
    }

    function solveCaptcha(OCRAD) {
        console.log("solving captcha...");
        const container = document.querySelector("tbody > :nth-child(2)");
        const img = container.querySelector("img");
        const captcha = document.querySelector("#solve_string");
        const submitBtn = document.querySelector("#button_submit");
        const url = new URL(location.href);

        function uriToImageData(uri) {
            return new Promise(function (resolve, reject) {
                if (uri == null) return reject();
                var canvas = document.createElement("canvas"),
                    context = canvas.getContext("2d"),
                    image = new Image();
                image.addEventListener(
                    "load",
                    function () {
                        canvas.width = image.width;
                        canvas.height = image.height;
                        context.drawImage(image, 0, 0, canvas.width, canvas.height);
                        resolve(context.getImageData(0, 0, canvas.width, canvas.height));
                    },
                    false
                );
                image.src = uri;
            });
        }

        function getBase64Image(img, excludeUrlProtocol = false) {
            // Create an empty canvas element
            var canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;

            // Copy the image contents to the canvas
            var ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0);

            // Get the data-URL formatted image
            // Firefox supports PNG and JPEG. You could check img.src to
            // guess the original format, but be aware the using "image/jpg"
            // will re-encode the image.
            var dataURL = canvas.toDataURL("image/png");

            return (excludeUrlProtocol && dataURL.replace(/^data:image\/(png|jpg);base64,/, "")) || dataURL;
        }

        console.log("solveCAPTHA fetching image ...");

        return new Promise((resolve) => {
            // wait for image to load
            if (img.complete) {
                return resolve();
            }
            img.onload = resolve;
        })
            .then(() =>
                uriToImageData(getBase64Image(img)).then((imageData) => {
                    if (img.naturalHeight === 0 && img.naturalWidth === 0) {
                        console.warn("image hasn't loaded, refreshing to new captha page");
                        url.searchParams.set("defence", "1");
                        location.assign(url.toString());
                        return;
                    }

                    console.log("feeding image to OCR ...");
                    var imageText = OCRAD(imageData);
                    console.log("OCRAD result:", imageText);
                    if (!imageText) {
                        throw Error("OCRAD result is empty");
                    }
                    captcha.value = imageText;
                    submitBtn.display = "";
                    submitBtn.click();
                })
            )
            .catch((e) => {
                console.error(e);
                url.searchParams.set("defence", "1");
                location.assign(url.toString());
            });
    }

    /**
     * hides all torrents that do not match the search query
     * TODO:maybe generalize this function to just return the resulting score for each item,
     *      this way it can be portable and made as a library and use elsewhere
     *      and then you can iterate and hide them later
     */
    /**
     * Show/hide rows for the search box query.
     * @param {HTMLTableRowElement[]=} rows - only filter these (newly appended) rows; the other rows
     *  already reflect the current query. Without an array (e.g. called as a keyup handler) every row is filtered.
     */
    // @@qhl-begin
    // Pure search-term highlight helpers (no DOM / GM access) so test/qhl.test.mjs can eval them.
    // Positive terms only: "-term" excludes are skipped. Terms are matched literally (regex-escaped).
    function qhlTerms(query) {
        const seen = {};
        const out = [];
        String(query || "")
            .split(/[\s!$%^&*()_+|~=`{}\[\]:";'<>?,.\/]+/)
            .forEach((t) => {
                if (!t || t.charAt(0) === "-") return;
                const k = t.toLowerCase();
                if (seen[k]) return;
                seen[k] = true;
                out.push(t);
            });
        return out.sort((a, b) => b.length - a.length);
    }
    // Split text into [{ text, hit }] segments. Output is plain text (never HTML), so injection-safe.
    function qhlSegments(text, terms) {
        text = String(text == null ? "" : text);
        if (!terms || !terms.length || !text) return [{ text: text, hit: false }];
        const re = new RegExp(terms.map((t) => t.replace(/[.*+?^${}()|[\]\\\-]/g, "\\$&")).join("|"), "ig");
        const segs = [];
        let last = 0;
        let m;
        while ((m = re.exec(text))) {
            if (!m[0]) {
                re.lastIndex++;
                continue;
            }
            if (m.index > last) segs.push({ text: text.slice(last, m.index), hit: false });
            segs.push({ text: m[0], hit: true });
            last = m.index + m[0].length;
        }
        if (last < text.length) segs.push({ text: text.slice(last), hit: false });
        return segs;
    }
    // @@qhl-end

    // Highlight positive search terms inside a title link without touching its markup beyond text nodes.
    function applyQueryHighlight(a, terms) {
        a.querySelectorAll("mark.rbhl-q").forEach((m) => m.replaceWith(document.createTextNode(m.textContent)));
        a.normalize();
        if (!terms.length) return;
        const walker = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        for (const node of nodes) {
            const segs = qhlSegments(node.nodeValue, terms);
            if (!segs.some((g) => g.hit)) continue;
            const frag = document.createDocumentFragment();
            for (const g of segs) {
                if (!g.hit) frag.appendChild(document.createTextNode(g.text));
                else {
                    const mk = document.createElement("mark");
                    mk.className = "rbhl-q";
                    mk.style.cssText = "background:#ffe066;color:inherit;font-weight:bold;padding:0";
                    mk.textContent = g.text;
                    frag.appendChild(mk);
                }
            }
            node.replaceWith(frag);
        }
    }

    function updateSearch(rows) {
        if (!searchBox) throw new Error("Search box not found");
        const query = searchBox.value.trim();
        const torrents = Array.isArray(rows)
            ? rows
                  .filter((row) => row.matches("table > tbody > tr.lista2"))
                  .flatMap((row) => Array.from(row.querySelectorAll("a[title]:not(.torrent-mc):not(.torrent-mc-all)")))
            : document.querySelectorAll("table > tbody > tr.lista2 a[title]:not(.torrent-mc):not(.torrent-mc-all)");
        const convertedQuery = query
            .replace(/[!$%^&*()_+|~=`{}\[\]:";'<>?,.\/]+/g, ".")
            .trim()
            .replace(/\s+/, "|");

        const completelyNegativeQuery = (function () {
            for (const term of convertedQuery.split("|").filter((str) => str.length !== 0)) {
                // if a positive search term
                if (term.indexOf("-") === -1) return false;
            }
            return true;
        })();

        const qhlOn = !!GM_getValue("rbhl_highlightTerms", true);
        const qhlList = qhlOn ? qhlTerms(query) : [];

        const regex = new RegExp(
            convertedQuery.replace(/-/g, "|").replace(/\|\|/g, "|").replace(/^\|/, ""), // '|' that is at the beginning of a word
            "ig"
        );

        if (debug) console.debug(
            "regex:",
            regex,
            "\nconverted query:",
            convertedQuery,
            "\ncompletelyNegativeQuery:",
            completelyNegativeQuery
        );

        for (const a of torrents) {
            var match = (a.title || a.innerText).match(regex);
            if (match) {
                const matches = !!match ? Array.from(match) : [];
                var negativeMatches = matches.filter(
                    (
                        group // tests if it's a negative match (if there is a '-' before the search term)
                    ) => group && new RegExp("-" + group, "ig").test(query)
                );
                var positiveMatches = matches.filter(
                    (
                        group // tests if it's a negative match (if there is a '-' before the search term)
                    ) => group && !new RegExp("-" + group, "ig").test(query)
                );
                const hideCondition =
                    query &&
                    (completelyNegativeQuery
                        ? negativeMatches.length
                        : negativeMatches.length || !positiveMatches.length);
                a.closest(".lista2").style.display = hideCondition ? "none" : "";
            } // skip if empty title
            applyQueryHighlight(a, qhlOn ? qhlList : []);

            // DONE: make it so that it doesn't just check if "query" starts with '-', rather, check each match and check if each word starts with '-'
        }
        // rows shown / hidden by the filter change the visible count (#11): one coalesced refresh
        const panelApi = unsafeWindow.__rbhlPanel;
        if (panelApi && panelApi.scheduleRefresh) panelApi.scheduleRefresh();
    }

    function updateCss() {
        thumbnailsCssBlock.innerText = `td.thumbnail-cell > a > img.preview-image, a.extra-tb > img {
                max-width: ${GM_config.get("imgScale")}px;
                max-height: ${GM_config.get("imgScale")}px;
            }`;
    }

    /**
     * Calls callback({ rows, roots }) once for the initial document and then once per
     * MutationObserver batch that added element nodes (never once per mutation record):
     *   rows  - tr.lista2 rows that are new in this batch (connected, in document order)
     *   roots - the added element subtrees (connected), for checks that must see every added node
     * Nodes added while the callback runs are not observed (the observer is disconnected).
     */
    function observeDocument(callback) {
        const TORRENT_ROW = "tr.lista2";
        callback({ rows: Array.from(document.querySelectorAll(TORRENT_ROW)), roots: [document.body] });
        new MutationObserver(function (mutations, me) {
            const roots = [];
            const rowSet = new Set();
            for (const m of mutations) {
                for (const node of m.addedNodes) {
                    if (node.nodeType !== 1 || !node.isConnected) continue;
                    roots.push(node);
                    if (node.matches(TORRENT_ROW)) rowSet.add(node);
                    else if (node.firstElementChild) for (const r of node.querySelectorAll(TORRENT_ROW)) rowSet.add(r);
                }
            }
            if (!roots.length) return;
            const rows = Array.from(rowSet).filter((r) => r.isConnected);
            if (rows.length > 1) {
                rows.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
            }
            me.disconnect();
            try {
                callback({ rows, roots });
            } finally {
                me.observe(document.body, {
                    childList: true,
                    subtree: true,
                    attributes: false,
                    characterData: false,
                });
            }
        }).observe(document.body, {
            childList: true,
            subtree: true,
            attributes: false,
            characterData: false,
        });
    }

    /**
     * grouping similar torrents together
     * this is useful when you have 3 torrents of the same movie but different resolutions, there's no need to see it 3 times
     * Incremental: only the a[title] links of `rows` are added to the global titleGroups map.
     * @param {HTMLTableRowElement[]} rows - newly added tr.lista2 rows
     * @returns {HTMLAnchorElement[][]} the groups the new links joined (pruned of links no longer in the page)
     */
    function updateTorrentGroups(rows) {
        const FILLER_WORDS = new Set([
            "THE",
            "SD",
            "AND",
            "2160P",
            "MP4",
            "THE",
            "COM",
            "WEIRD",
            "IN",
            "YAPG",
            "A",
            "TRASHBIN",
            "FOR",
            "TO",
            "WITH",
            "HER",
            "MY",
            "ON",
            "PART",
            "X264",
            "OF",
            "720P",
            "SEX",
            "XXX",
            "MP4",
            "KTR",
            "1080P",
            "SD",
            "KLEENEX",
        ]);

        const extractCleanTitle = (a) =>
            Array.from(
                new Set(
                    (a.title || a.innerText)
                        .toUpperCase()
                        .replace(/\d{1,3}\.\d{1,3}\.\d{1,3}\.?/, "") // remove dates like 02.11.2019
                        .split(/[\s._\-\[\]]/g) // split on dots and dashes and spaces...
                        .filter((word) => word) // remove empty words
                ).difference(FILLER_WORDS) // remove filler words
            )
                .sort() // sort to maximize conflicts (we want the same title with different word orderings to be in the same group)
                .join(" ");

        const titleToLinkEntries = rows
            .filter((row) => row.matches("table > tbody > tr.lista2"))
            .flatMap((row) => Array.from(row.querySelectorAll("a[title]:not(.torrent-mc):not(.torrent-mc-all)")))
            .filter((a) => !a.rbGrouped)
            .map((a) => {
                a.rbGrouped = true;
                return [(a.cleanTitle = a.cleanTitle || extractCleanTitle(a)), a];
            });
        /*
         * looks like:
         *
         * 0: (2) ["HOPE ION10 S04 SAVING WEBRIP", a.modded]
         * 1: (2) ["ALASKA ION10 RAILROAD S01 WEBRIP", a.modded]
         * 2: (2) ["ION10 RULES S08E11 VANDERPUMP WEBRIP", a.modded]
         * 3: (2) ["ION10 RESIDENT S03E18 WEBRIP", a.modded]
         */

        /**
         * clusters: titles to words
         * {key: value}  {title: array of links that belong to that same title}
         * @typedef {string: Element[]}
         */
        const touched = new Set();
        for (const [title, a] of titleToLinkEntries) {
            if (!Object.prototype.hasOwnProperty.call(titleGroups, title)) titleGroups[title] = [];
            titleGroups[title].push(a);
            touched.add(title);
        }
        const touchedGroups = [];
        for (const title of touched) {
            // links whose rows were removed (dedupe, blocked categories) leave their group
            const group = titleGroups[title].filter((a) => a.isConnected);
            if (group.length > 1) {
                group.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
            }
            titleGroups[title] = group;
            touchedGroups.push(group);
        }
        /*
         * looks something like:
         *
         * HOPE ION10 S04 SAVING WEBRIP: [a.modded]
         * ALASKA ION10 RAILROAD S01 WEBRIP: [a.modded]
         * ION10 RULES S08E11 VANDERPUMP WEBRIP: [a.modded]
         * ION10 RESIDENT S03E18 WEBRIP: [a.modded]
         * ION10 NAMASTE S04 WEBRIP YOGA: [a.modded]
         */

        return touchedGroups;
    }

    /**
     * @param {HTMLTableRowElement[]} rows - newly added tr.lista2 rows
     * @param {Element[]} roots - added subtrees (blocked-category rows / menu links are looked up in these)
     */
    function dealWithTorrents(rows, roots) {
        const LINK_SEL = 'tr.lista2 > td > a[title][href^="/torrent/"]:not(.modded)';
        const links = rows.flatMap((row) => Array.from(row.querySelectorAll(":scope > td > a[title]"))).filter((a) =>
            a.matches(LINK_SEL)
        );
        // read every header once per batch (no layout reads inside the per-row write loop)
        const addedIdx = links.length && !isOnTop10page ? tbodyEls.map((tbodyEl) => getColumnIndex(tbodyEl, "Added")) : [];
        for (const torrentLink of links) {
            const row = torrentLink.closest("tr");

            // = adding relative time to columns
            for (let t = 0; t < tbodyEls.length; t++) {
                if (!isOnTop10page)
                    (function changeDateToRelativeTime() {
                        var column_Added = row.querySelector("td:nth-child(" + (addedIdx[t] + 1) + ")");

                        const diffInMinutes = (Date.now() - Date.parse(column_Added.innerHTML)) / (1000 * 60);

                        var diffFinal = Math.round(diffInMinutes) + " minutes";

                        if (diffInMinutes / (60 * 24) >= 365 * 2) {
                            // > 2years
                            diffFinal = Math.round(diffInMinutes / (60 * 24 * 365)) + " years";
                        } else if (diffInMinutes / (60 * 24) >= 2) {
                            // > 2days
                            diffFinal = Math.round(diffInMinutes / (60 * 24)) + " days";
                        } else if (diffInMinutes / 60 >= 2) {
                            diffFinal = Math.round(diffInMinutes / 60) + " hours";
                        }

                        if (debug) console.log("column_Added:", column_Added);
                        column_Added.innerHTML =
                            column_Added.innerHTML + "<br>\n" + (diffFinal + " ago").replace(" ", "&nbsp");
                    })();
            }
            addImageSearchAnchor(torrentLink);

            torrentLink.classList.add("modded");
        }

        var blockCatlist = [];
        if (GM_config.get("block Movies")) blockCatlist.push("/torrents.php?category=movies");
        if (GM_config.get("block XXX")) blockCatlist.push("/torrents.php?category=2;4");
        if (GM_config.get("block TV shows")) blockCatlist.push("/torrents.php?category=2;18;41;49");
        if (GM_config.get("block Games")) blockCatlist.push("/torrents.php?category=2;27;28;29;30;31;53");
        if (GM_config.get("block Music")) blockCatlist.push("/torrents.php?category=2;23;24;25;26");
        if (GM_config.get("block Software")) blockCatlist.push("/torrents.php?category=2;33;34;43");
        var selectorMenu = blockCatlist.map((c) => `tr > td > a.anal[href$="${c}"]`).join(", ");
        const inRoots = (selector) => {
            const out = [];
            for (const root of roots) {
                if (!root.isConnected) continue;
                if (root.matches(selector)) out.push(root);
                out.push(...root.querySelectorAll(selector));
            }
            return out;
        };
        try {
            if (selectorMenu) inRoots(selectorMenu).forEach((a) => a.closest("tr") && a.closest("tr").remove());
        } catch (e) {}

        var blocklist = [];
        if (GM_config.get("block Movies")) blocklist = blocklist.concat(catCodeMap["Movies"]);
        if (GM_config.get("block XXX")) blocklist = blocklist.concat(catCodeMap["XXX"]);
        if (GM_config.get("block TV shows")) blocklist = blocklist.concat(catCodeMap["TV shows"]);
        if (GM_config.get("block Games")) blocklist = blocklist.concat(catCodeMap["Games"]);
        if (GM_config.get("block Music")) blocklist = blocklist.concat(catCodeMap["Music"]);
        if (GM_config.get("block Software")) blocklist = blocklist.concat(catCodeMap["Software"]);
        var selector = blocklist.map((c) => `img[src$="/cat_new${c}.gif"]`).join(", ");
        try {
            if (selector) inRoots(selector).forEach((img) => img.closest("tr") && img.closest("tr").remove());
        } catch (e) {}
    }

    function setThumbnail(thumbnail) {
        // toggleThumbnailSize() also hits the wrapper cell that shares the .preview-image class; only <img> is handled
        if (!thumbnail || thumbnail.tagName !== "IMG") return;

        const icon = () => {
            const a = thumbnail.closest("a");
            return a && a.href && a.href.indexOf("magnet:?") === 0 ? MAGNET_ICO : TORRENT_ICO;
        };
        const valid = (u) => !!u && !BLACKLISTED_IMG_URLS.has(u);

        thumbnail.loading = "lazy";
        thumbnail.decoding = "async";
        thumbnail.referrerPolicy = "no-referrer";

        // candidate chain, tried in order: big -> small -> icon (or small -> icon)
        const small = thumbnail.getAttribute("smallSrc");
        const big = thumbnail.getAttribute("bigSrc");
        let chain = [];
        const addThumbs = !!GM_config.get("addThumbnails");
        if (addThumbs) {
            if (GM_config.get("largeThumbnails") && valid(big)) chain.push(big);
            if (valid(small)) chain.push(small);
            // list rows on current mirrors carry no thumbnail: resolve lazily from the detail page
            else if (!thumbnail.hasAttribute("data-thumb-detail")) {
                thumbnail.setAttribute("data-thumb-detail", "pending");
                thumbnail.setAttribute("data-thumb-state", "loading");
                scheduleDetailThumb(thumbnail);
            }
        } else if (!valid(small)) {
            thumbnail.setAttribute("data-thumb-state", "icon");
        }
        chain.push(icon());
        chain = chain.filter((u, i) => chain.indexOf(u) === i);

        // already showing the first candidate for this mode: don't restart the load
        const mode = chain.join("|");
        if (thumbnail.getAttribute("data-thumb-mode") === mode && thumbnail.getAttribute("src")) return;
        thumbnail.setAttribute("data-thumb-mode", mode);

        let i = 0;
        const tryNext = () => {
            thumbnail.onload = () => {
                if (i < chain.length - 1) thumbnail.setAttribute("data-thumb-state", "loaded");
                else if (chain.length > 1) thumbnail.setAttribute("data-thumb-state", "error");
                else if (!/^(loading|none|error)$/.test(thumbnail.getAttribute("data-thumb-state") || ""))
                    thumbnail.setAttribute("data-thumb-state", "icon");
                thumbnail.onload = thumbnail.onerror = null;
            };
            thumbnail.onerror = () => {
                if (i < chain.length - 1) {
                    i++;
                    tryNext();
                } else {
                    thumbnail.setAttribute("data-thumb-state", "error");
                    thumbnail.onload = thumbnail.onerror = null;
                }
            };
            thumbnail.src = chain[i];
        };
        // a newer setThumbnail() run replaces these handlers, so stale chains can't clobber it
        tryNext();
    }

    function toggleThumbnailSize(newSize = "toggle") {
        if (newSize === "large") {
            GM_config.set("largeThumbnails", true);
        } else if (newSize === "small") {
            GM_config.set("largeThumbnails", false);
        } else if (newSize === "toggle") {
            GM_config.set("largeThumbnails", !GM_config.get("largeThumbnails"));
        }
        GM_config.write();

        console.log("toggleThumbnailSize(" + newSize + ")");
        document.querySelectorAll(".preview-image").forEach(setThumbnail);
        updateCss();
        if (debug)
            console.log(
                "toggling thumbnail sizes. GM_config.set(largeThumbnails,",
                GM_config.get("largeThumbnails"),
                ")"
            );
    }

    // gets the large thumbnail from the small thumbnail (works for rarbg thumbnails)
    function getLargeThumbnail(smallThumbUrl) {
        if (!smallThumbUrl || typeof smallThumbUrl !== "string") return "";
        // Movie example
        // Small pic:   http://dyncdn.me/mimages/316661/over_opt.jpg
        // Big pic:     http://dyncdn.me/mimages/316661/poster_opt.jpg
        return (
            smallThumbUrl
                .replace("over_opt", "poster_opt") // movie thumbnail replacement
                // other thumbnail replacement
                .replace("static/over", "posters2/" + smallThumbUrl.replace(/(.*?)over\//, "").charAt(0)) //put "posters2" + the first character after the '/'
                // image-host rules ported from upstream (#36)
                .replace(".com/i-1/", ".com/1/")
                .replace("/1s/", "/1/")
        );
    }

    /** @Return returns the extracted source url from the 'onmouseover' attribute ("" when none is valid) */
    function extractThumbnailSrc(torrentAnchor) {
        if (!torrentAnchor) {
            console.warn("null torrent anchor:", torrentAnchor);
            return "";
        }
        const isValid = (u) => {
            if (!u) return false;
            try {
                const url = new URL(u, location.href);
                return url.protocol === "http:" || url.protocol === "https:" || url.protocol === "data:";
            } catch (e) {
                return false;
            }
        };
        let thumbnailSrc = "";
        try {
            const candidates = [];
            // onmouseover="return overlib('<img src=\'URL\' border=0>')" -- quotes may be single, double or escaped
            const m = (torrentAnchor.getAttribute("onmouseover") || "").match(/<img[^>]+src=\\?['"]?([^'"\\\s>]+)/i);
            if (m) candidates.push(m[1]);
            candidates.push(torrentAnchor.getAttribute("data-src"));
            const inline = torrentAnchor.querySelector("img[data-src], img[src]");
            if (inline && !inline.classList.contains("preview-image")) {
                candidates.push(inline.getAttribute("data-src"), inline.getAttribute("src"));
            }
            thumbnailSrc = candidates.find(isValid) || "";
            if (thumbnailSrc.indexOf("//") === 0) thumbnailSrc = location.protocol + thumbnailSrc;
        } catch (r) {
            thumbnailSrc = "";
            console.error("extractThumbnailSrc error:", r);
        }
        if (debug) console.debug("extractThumbnailSrc(", torrentAnchor, ")->", thumbnailSrc);
        return thumbnailSrc;
    }

    // ---- detail-page thumbnails ----------------------------------------------------------
    // List rows on rargb.to carry no thumbnail data; the poster/screenshot lives on the
    // same-origin detail page (td.lista img.descrimg). Resolve lazily, max 3 fetches at a time,
    // cache torrent id -> url ("" = none) in GM storage.

    // @@thumb-begin
    const THUMB_CACHE_CAP = 2000;
    const THUMB_PREFERRED_HOSTS = /(^|\.)(image\.tmdb\.org|artworks\.thetvdb\.com)$/i;

    /** torrent id = digits right before ".html" ("/torrent/some-name-123456.html" -> "123456") */
    function thumbTorrentId(href) {
        const m = String(href || "").match(/(\d+)\.html?(?:[?#]|$)/i);
        return m ? m[1] : "";
    }

    /** pick a thumbnail from absolute candidate urls: tmdb / thetvdb first, else the first valid one */
    function thumbPickCandidate(urls) {
        const ok = (urls || []).filter((u) => typeof u === "string" && /^https?:\/\//i.test(u));
        const host = (u) => {
            const m = u.match(/^https?:\/\/([^/:?#]+)/i);
            return m ? m[1] : "";
        };
        return ok.find((u) => THUMB_PREFERRED_HOSTS.test(host(u))) || ok[0] || "";
    }

    /** small/big pair for a detail-page image (tmdb: w185 small, w500 big; "x.th.jpg" -> "x.jpg" big) */
    function thumbSizes(url) {
        if (!url) return { small: "", big: "" };
        if (/^https?:\/\/image\.tmdb\.org\/t\/p\/[^/]+\//i.test(url)) {
            return {
                small: url.replace(/\/t\/p\/[^/]+\//, "/t/p/w185/"),
                big: url.replace(/\/t\/p\/[^/]+\//, "/t/p/w500/"),
            };
        }
        return { small: url, big: url.replace(/\.th\.(jpe?g|png|gif|webp)(?=$|[?#])/i, ".$1") };
    }

    /**
     * cache lookup: first url, "" for a known miss, undefined when unknown.
     * Entries are [urls[], ts] (v6.4 schema) or [url, ts] (v6.3 schema, read as a 1-item list).
     */
    function thumbCacheGet(cache, id) {
        const e = cache && id ? cache[id] : undefined;
        if (!Array.isArray(e)) return undefined;
        if (typeof e[0] === "string") return e[0];
        if (Array.isArray(e[0])) return e[0].find((u) => typeof u === "string" && u) || "";
        return undefined;
    }

    /** cache insert (url string or url list); evicts the oldest entries (by timestamp) beyond cap. Mutates and returns cache */
    function thumbCacheSet(cache, id, urls, ts, cap) {
        const list = Array.isArray(urls) ? urls.filter((u) => typeof u === "string" && u) : urls ? [urls] : [];
        cache[id] = [list, ts];
        const keys = Object.keys(cache);
        const max = cap || THUMB_CACHE_CAP;
        if (keys.length > max) {
            keys.sort((a, b) => (cache[a][1] || 0) - (cache[b][1] || 0));
            for (let k = 0; k < keys.length - max; k++) delete cache[keys[k]];
        }
        return cache;
    }
    // @@thumb-end

    // ---- magnet copy helpers (pure; unit-tested in test/magnet.test.mjs) ------------------
    // @@magnet-begin
    /** the href when it is a real magnet URI, else "" */
    function magnetUriOf(href) {
        const h = typeof href === "string" ? href.trim() : "";
        return /^magnet:\?/i.test(h) ? h : "";
    }

    /** bulk text: valid magnet URIs only, deduped, one per line */
    function joinMagnets(list) {
        const seen = new Set();
        const out = [];
        for (const item of list || []) {
            const m = magnetUriOf(item);
            if (m && !seen.has(m)) {
                seen.add(m);
                out.push(m);
            }
        }
        return out.join("\n");
    }
    // @@magnet-end

    // ---- hover gallery helpers (pure; unit-tested in test/hover.test.mjs) ----------------
    // @@hover-begin
    const HOVER_POSTER_HOSTS = /(^|\.)(image\.tmdb\.org|artworks\.thetvdb\.com)$/i;

    /** gallery order for detail-page image urls: http(s) only, deduped, tmdb/thetvdb posters first, rest in page order */
    function hoverOrderUrls(urls) {
        const seen = new Set();
        const posters = [];
        const rest = [];
        for (const u of urls || []) {
            if (typeof u !== "string" || !/^https?:\/\//i.test(u) || seen.has(u)) continue;
            seen.add(u);
            const m = u.match(/^https?:\/\/([^/:?#]+)/i);
            (m && HOVER_POSTER_HOSTS.test(m[1]) ? posters : rest).push(u);
        }
        return posters.concat(rest);
    }

    /**
     * thumb-cache entry as a url list. v6.4 entries are [urls[], ts]. v6.3 entries are
     * [url, ts]: a known miss ("") stays an empty list, but a hit only kept one url of the
     * page's gallery, so it reads as unknown and the detail page is re-resolved (and the
     * entry rewritten in the v6.4 schema). undefined = unknown.
     */
    function hoverCacheList(cache, id) {
        const e = cache && id ? cache[id] : undefined;
        if (!Array.isArray(e)) return undefined;
        if (typeof e[0] === "string") return e[0] ? undefined : [];
        if (Array.isArray(e[0])) return e[0].filter((u) => typeof u === "string" && u);
        return undefined;
    }

    /** which of n images the cursor is over: the element's width split into n equal bands */
    function hoverIndexFromX(x, left, width, n) {
        if (!(n > 1) || !(width > 0)) return 0;
        const i = Math.floor((x - left) / (width / n));
        return Math.min(n - 1, Math.max(0, isFinite(i) ? i : 0));
    }

    /**
     * full-resolution candidates for an image url, best first, ending with the url itself
     * (so a wrong guess degrades to the image we already know loads).
     */
    function hoverFullResChain(url) {
        if (!url || typeof url !== "string") return [];
        const out = [];
        const tmdb = /^(https?:\/\/image\.tmdb\.org\/t\/p\/)[^/]+\//i;
        if (tmdb.test(url)) {
            for (const size of ["original", "w780", "w500"]) out.push(url.replace(tmdb, "$1" + size + "/"));
            return out.filter((u, i) => out.indexOf(u) === i);
        }
        let host = "";
        try {
            host = new URL(url).hostname.toLowerCase();
        } catch (e) {
            return [url];
        }
        const on = (h) => host === h || host.endsWith("." + h);
        let full = url
            // Chevereto hosts (lookmyimg, orangepix, ...): name.th.ext / name.md.ext -> name.ext
            .replace(/\.(th|md)\.(jpe?g|png|gif|webp)(?=$|[?#])/i, ".$2");
        // imgbox: thumbsN|imagesN.imgbox.com/aa/bb/ID_t.ext -> imagesN.imgbox.com/aa/bb/ID_o.ext
        full = full.replace(
            /^(https?:\/\/)(?:thumbs|images)(\d*)\.imgbox\.com\/(.+)_t\.(jpe?g|png|gif|webp)(?=$|[?#])/i,
            "$1images$2.imgbox.com/$3_o.$4"
        );
        if (on("thumbsnap.com")) {
            // thumb /t/ID.ext is a 160px crop; the original is /i/ID.png (/i/ID.<ext> does not exist), /s/ID.<ext> is a 720px medium
            const m = /^(https?:\/\/[^/]+)\/t\/([^/.?#]+)\.([a-z0-9]+)(?=$|[?#])/i.exec(url);
            if (m) {
                const chain = [
                    m[1] + "/i/" + m[2] + ".png",
                    m[1] + "/i/" + m[2] + "." + m[3],
                    m[1] + "/s/" + m[2] + "." + m[3],
                    url,
                ];
                return chain.filter((u, i) => chain.indexOf(u) === i);
            }
        }
        // rules ported from replaceAllImageHosts()
        if (on("imgprime.com")) full = full.replace("imga-", "").replace(".html", "").replace("/small/", "/big/").replace("/u/s/", "/u/b/");
        if (on("imagecurl.com")) full = full.replace("_thumb", "");
        if (on("22pixx.xyz"))
            full = full.replace("/os/", "/o/").replace("/s/", "/i/").replace("/rs/", "/r/").replace("/as/", "/a/");
        if (on("trueimg.xyz")) full = full.replace("/s/", "/b/");
        full = full
            .replace("/tn/t", "/tn/i")
            .replace("/images/small/", "/images/big/")
            .replace("/upload/small/", "/upload/big/")
            .replace(".com/i-1/", ".com/1/")
            .replace("/1s/", "/1/");
        if (full !== url) out.push(full);
        out.push(url);
        return out;
    }

    /** preview box position: right/below the cursor, flipped left/up near edges, clamped inside the viewport */
    function hoverPlace(x, y, w, h, vw, vh, gap) {
        const g = gap == null ? 16 : gap;
        let left = x + g;
        if (left + w > vw) left = x - g - w;
        let top = y + g;
        if (top + h > vh) top = y - g - h;
        left = Math.max(0, Math.min(left, vw - w));
        top = Math.max(0, Math.min(top, vh - h));
        return { left: Math.round(left), top: Math.round(top) };
    }
    // @@hover-end

    const thumbState = {
        cache: null,
        saveTimer: 0,
        queue: [],
        active: 0,
        pausedUntil: 0,
        inflight: new Map(), // torrent id -> [img, ...]
        observer: null,
        targets: new WeakMap(), // observed element -> img
    };

    function thumbCache() {
        if (!thumbState.cache) {
            let c = null;
            try {
                c = GM_getValue("rbhl_thumb_cache", null);
                if (typeof c === "string") c = JSON.parse(c);
            } catch (e) {
                c = null;
            }
            thumbState.cache = c && typeof c === "object" && !Array.isArray(c) ? c : {};
        }
        return thumbState.cache;
    }

    function thumbCacheStore(id, url) {
        if (!id) return;
        thumbCacheSet(thumbCache(), id, url, Date.now(), THUMB_CACHE_CAP);
        clearTimeout(thumbState.saveTimer);
        thumbState.saveTimer = setTimeout(() => {
            try {
                GM_setValue("rbhl_thumb_cache", thumbState.cache);
            } catch (e) {
                if (debug) console.warn("thumb cache write failed", e);
            }
        }, 1000);
    }

    /** the row's same-origin detail page link (/torrent/<slug>-<id>.html) */
    function thumbDetailHref(img) {
        const row = img.closest("tr");
        const scope = row || img.parentElement;
        if (!scope) return "";
        for (const a of scope.querySelectorAll('a[href*="/torrent/"]')) {
            try {
                const u = new URL(a.getAttribute("href"), location.href);
                if (u.origin === location.origin && /^\/torrent\//.test(u.pathname)) return u.href;
            } catch (e) {}
        }
        return "";
    }

    /** apply a detail-page image list (or a single url) to a Thumbnails-column img */
    function thumbApply(img, urls) {
        const list = Array.isArray(urls) ? urls : urls ? [urls] : [];
        if (!list.length) {
            img.setAttribute("data-thumb-detail", "none");
            img.setAttribute("data-thumb-state", "none");
            return;
        }
        const sizes = thumbSizes(list[0]);
        img.setAttribute("data-thumb-detail", "done");
        img.setAttribute("smallSrc", sizes.small);
        img.setAttribute("bigSrc", sizes.big);
        hoverAttach(img, list);
        setThumbnail(img);
    }

    function thumbFail(img) {
        img.setAttribute("data-thumb-detail", "error");
        img.setAttribute("data-thumb-state", "error");
    }

    // called from setThumbnail(); the img may not be in the DOM yet (list loop appends it afterwards)
    function scheduleDetailThumb(img, tries = 0) {
        (tries ? (f) => setTimeout(f, 250) : queueMicrotask)(() => {
            if (!img.isConnected) {
                if (tries < 8) scheduleDetailThumb(img, tries + 1);
                return;
            }
            const href = thumbDetailHref(img);
            if (!href) {
                thumbApply(img, "");
                return;
            }
            const id = thumbTorrentId(href) || new URL(href).pathname;
            const cached = hoverCacheList(thumbCache(), id);
            if (cached !== undefined) {
                thumbApply(img, cached);
                return;
            }
            img.__rbhlThumbJob = { href, id };
            const target = img.closest("td") || img;
            if (typeof IntersectionObserver === "undefined") {
                fetchDetailThumb(img);
                return;
            }
            if (!thumbState.observer) {
                thumbState.observer = new IntersectionObserver(
                    (entries) => {
                        for (const en of entries) {
                            if (!en.isIntersecting) continue;
                            thumbState.observer.unobserve(en.target);
                            const t = thumbState.targets.get(en.target);
                            thumbState.targets.delete(en.target);
                            if (t) fetchDetailThumb(t);
                        }
                    },
                    { rootMargin: "400px" }
                );
            }
            thumbState.targets.set(target, img);
            thumbState.observer.observe(target);
        });
    }

    /** enqueue a detail-page lookup for img (job set by scheduleDetailThumb) */
    function fetchDetailThumb(img) {
        const job = img.__rbhlThumbJob;
        if (!job) return;
        if (!GM_config.get("addThumbnails")) {
            img.removeAttribute("data-thumb-detail"); // retry if thumbnails get re-enabled
            img.setAttribute("data-thumb-state", "icon");
            return;
        }
        thumbRequest(job.href, job.id, (urls) => (urls === null ? thumbFail(img) : thumbApply(img, urls)));
    }

    /**
     * Resolve a torrent's detail-page image list through the shared cache + queue
     * (max 3 same-origin fetches, 429/403 backoff). cb(urls[]) - [] when the page has none -
     * or cb(null) on a transient failure. Concurrent requests for one torrent share a fetch.
     */
    function thumbRequest(href, id, cb) {
        const cached = hoverCacheList(thumbCache(), id);
        if (cached !== undefined) {
            cb(cached);
            return;
        }
        if (Date.now() < thumbState.pausedUntil) {
            cb(null);
            return;
        }
        const waiting = thumbState.inflight.get(id);
        if (waiting) {
            waiting.push(cb);
            return;
        }
        thumbState.inflight.set(id, [cb]);
        thumbState.queue.push({ href, id });
        thumbPump();
    }

    /** promise form of thumbRequest for a /torrent/...html href */
    function thumbRequestList(href) {
        let id = thumbTorrentId(href);
        if (!id) {
            try {
                id = new URL(href, location.href).pathname;
            } catch (e) {
                return Promise.resolve(null);
            }
        }
        return new Promise((resolve) => thumbRequest(href, id, resolve));
    }

    function thumbPump() {
        while (thumbState.active < 3 && thumbState.queue.length) {
            if (Date.now() < thumbState.pausedUntil) {
                thumbAbortQueue();
                return;
            }
            const job = thumbState.queue.shift();
            thumbState.active++;
            thumbRun(job).finally(() => {
                thumbState.active--;
                thumbPump();
            });
        }
    }

    /** hand urls (list, or null = transient failure) to every waiter for this torrent */
    function thumbFinish(id, urls) {
        const cbs = thumbState.inflight.get(id) || [];
        thumbState.inflight.delete(id);
        for (const cb of cbs) {
            try {
                cb(urls);
            } catch (e) {
                if (debug) console.warn("thumb waiter failed", e);
            }
        }
    }

    function thumbAbortQueue() {
        const pending = thumbState.queue.splice(0);
        pending.forEach((job) => thumbFinish(job.id, null));
    }

    async function thumbRun(job) {
        let res;
        try {
            res = await fetch(job.href, { credentials: "same-origin" });
        } catch (e) {
            if (debug) console.warn("detail thumb fetch failed", job.href, e);
            thumbFinish(job.id, null);
            return;
        }
        if (res.status === 429 || res.status === 403 || res.status >= 500) {
            // back off: stop the queue for 60s and fail everything pending, never retry in a loop
            thumbState.pausedUntil = Date.now() + 60000;
            dlog("detail thumb: HTTP", res.status, "- pausing thumbnail fetches for 60s");
            thumbFinish(job.id, null);
            thumbAbortQueue();
            return;
        }
        if (!res.ok) {
            const gone = res.status === 404 || res.status === 410;
            if (gone) thumbCacheStore(job.id, []);
            thumbFinish(job.id, gone ? [] : null);
            return;
        }
        let urls = [];
        try {
            const doc = new DOMParser().parseFromString(await res.text(), "text/html");
            // A 200 that is not a detail page (threat-defence redirect, captcha, login wall) is
            // transient: never negative-cache it. Back off like a 429 so the queue stops hammering.
            if (/threat_defence/i.test(res.url || "") || doc.querySelector("#solve_string")) {
                thumbState.pausedUntil = Date.now() + 60000;
                dlog("detail thumb: threat-defence page - pausing thumbnail fetches for 60s");
                thumbFinish(job.id, null);
                thumbAbortQueue();
                return;
            }
            if (!doc.querySelector('img.descrimg, a[href^="magnet:"], a[href*="download.php"]')) {
                dlog("detail thumb: response is not a detail page", job.href);
                thumbFinish(job.id, null);
                return;
            }
            let imgs = doc.querySelectorAll("td.lista img.descrimg");
            if (!imgs.length) imgs = doc.querySelectorAll("img.descrimg");
            const cands = [];
            imgs.forEach((im) => {
                const s = im.getAttribute("src") || im.getAttribute("data-src");
                if (!s) return;
                try {
                    cands.push(new URL(s, job.href).href);
                } catch (e) {}
            });
            // every candidate, poster first then screenshots (the hover gallery scrubs through them)
            urls = hoverOrderUrls(cands.filter((u) => !BLACKLISTED_IMG_URLS.has(u)));
        } catch (e) {
            if (debug) console.warn("detail thumb parse failed", job.href, e);
            thumbFinish(job.id, null);
            return;
        }
        thumbCacheStore(job.id, urls);
        thumbFinish(job.id, urls);
    }

    // ---- row tooltip content builder (pure; unit-tested in test/r-hover.test.mjs) ---------
    // @@tip-begin
    /**
     * Classify a result row's cells (plain text, in DOM order) into tooltip fields.
     * Pattern-based, so it survives the extra columns this script inserts.
     * cells: [{ text, links }] where links = joined link text of the cell (category cell).
     */
    function rowTipFields(title, cells) {
        const f = {
            title: String(title || "").trim(),
            category: "",
            date: "",
            size: "",
            seeders: "",
            leechers: "",
            uploader: "",
        };
        let sizeAt = -1;
        let dateAt = -1;
        const list = Array.isArray(cells) ? cells : [];
        list.forEach((c, i) => {
            const t = String((c && c.text) || "").replace(/\s+/g, " ").trim();
            if (!f.date && /^\d{4}-\d{2}-\d{2}(?:\s+\d{2}:\d{2}(?::\d{2})?)?$/.test(t)) {
                f.date = t;
                dateAt = i;
            } else if (!f.size && /^\d+(?:[.,]\d+)?\s*[KMGT]i?B$/i.test(t)) {
                f.size = t;
                sizeAt = i;
            }
        });
        // the category cell sits right before the date cell
        if (dateAt > 0 && list[dateAt - 1] && list[dateAt - 1].links) f.category = String(list[dateAt - 1].links).trim();
        if (sizeAt >= 0) {
            const txt = (i) => String((list[i] && list[i].text) || "").replace(/\s+/g, " ").trim();
            const num = (t) => /^\d+$/.test(t);
            if (num(txt(sizeAt + 1))) f.seeders = txt(sizeAt + 1);
            if (f.seeders && num(txt(sizeAt + 2))) f.leechers = txt(sizeAt + 2);
            if (f.leechers) f.uploader = txt(sizeAt + 3);
        }
        return f;
    }

    /** ordered [label, value] pairs for the tooltip body; empty fields are skipped */
    function rowTipLines(f) {
        const out = [];
        if (f.size) out.push(["Size", f.size]);
        if (f.seeders || f.leechers) out.push(["S/L", (f.seeders || "0") + " / " + (f.leechers || "0")]);
        if (f.category) out.push(["Category", f.category]);
        if (f.uploader) out.push(["Uploader", f.uploader]);
        if (f.date) out.push(["Date", f.date]);
        return out;
    }
    // @@tip-end

    // ---- row tooltip: details already in the row markup, no network ----------------------
    const rowTipState = { el: null, timer: 0, anchor: null, inited: false };

    function rowTipAnchorOf(el) {
        const a = el && el.closest && el.closest('tr.lista2 a[href^="/torrent/"]');
        return a && a.closest("tr.lista2") ? a : null;
    }

    function rowTipHide() {
        clearTimeout(rowTipState.timer);
        rowTipState.timer = 0;
        rowTipState.anchor = null;
        if (rowTipState.el) rowTipState.el.style.display = "none";
    }

    function rowTipShow(a) {
        const row = a.closest("tr.lista2");
        if (!row) return;
        const cells = Array.from(row.cells).map((c) => ({
            text: c.textContent,
            links: c.querySelector("img") ? "" : Array.from(c.querySelectorAll("a")).map((x) => x.textContent).join(""),
        }));
        const lines = rowTipLines(rowTipFields(a.getAttribute("title") || a.textContent, cells));
        if (!lines.length) return;
        let el = rowTipState.el;
        if (!el) {
            el = rowTipState.el = document.createElement("div");
            el.id = "rbhl-row-tip";
            el.setAttribute("role", "tooltip");
            document.body.appendChild(el);
        }
        // textContent only: row text is never parsed as HTML
        el.textContent = "";
        for (const [k, v] of lines) {
            const d = document.createElement("div");
            const b = document.createElement("b");
            b.textContent = k + ": ";
            d.appendChild(b);
            d.appendChild(document.createTextNode(v));
            el.appendChild(d);
        }
        el.style.visibility = "hidden";
        el.style.display = "block";
        const r = a.getBoundingClientRect();
        const pos = hoverPlace(r.left, r.bottom, el.offsetWidth, el.offsetHeight, window.innerWidth, window.innerHeight, 6);
        el.style.left = pos.left + "px";
        el.style.top = pos.top + "px";
        el.style.visibility = "";
        rowTipState.anchor = a;
    }

    function initRowTooltip() {
        if (rowTipState.inited || !GM_config.get("rowTooltip")) return;
        rowTipState.inited = true;
        addCss(
            [
                "#rbhl-row-tip { position: fixed; left: 0; top: 0; z-index: 2147482998; pointer-events: none; display: none;",
                "  max-width: 360px; padding: 6px 8px; background: #111; color: #eee; font: 12px/1.45 sans-serif;",
                "  border-radius: 6px; box-shadow: 0 6px 24px rgba(0,0,0,.55); animation: rbhl-tip-in .12s ease-out; }",
                "#rbhl-row-tip b { color: #4fc3f7; font-weight: 600; }",
                "@keyframes rbhl-tip-in { from { opacity: 0; } to { opacity: 1; } }",
                "@media (prefers-reduced-motion: reduce) { #rbhl-row-tip { animation: none; } }",
            ].join("\n"),
            "rbhl-row-tip-css"
        );
        const open = (e) => {
            const a = rowTipAnchorOf(e.target);
            if (!a || a === rowTipState.anchor) return;
            rowTipHide();
            rowTipState.anchor = a;
            rowTipState.timer = setTimeout(() => rowTipShow(a), 250);
        };
        const close = (e) => {
            const a = rowTipAnchorOf(e.target);
            if (a && a === rowTipState.anchor) rowTipHide();
        };
        document.addEventListener("mouseover", open, { passive: true });
        document.addEventListener("focusin", open);
        document.addEventListener("mouseout", close, { passive: true });
        document.addEventListener("focusout", close);
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") rowTipHide();
        });
        window.addEventListener("scroll", rowTipHide, { passive: true, capture: true });
        document.addEventListener("click", rowTipHide, true);
    }

    // ---- hover gallery: scrub screenshots + high-res preview -----------------------------
    // One delegated listener set on document (rAF-throttled); no per-row listeners, so
    // 400+ appended rows cost nothing until the cursor is on a thumbnail.
    const hoverState = {
        img: null,
        gallery: null,
        scrub: false,
        preview: false,
        idx: 0,
        orig: "",
        link: null,
        origHref: "",
        x: 0,
        y: 0,
        raf: 0,
        dwell: 0,
        suppressed: false,
        token: 0,
        bar: null,
        box: null,
        boxImg: null,
        preloads: new Map(), // small url -> { ok: undefined | true | false }
        fullResolved: new Map(), // gallery url -> full-res url that loaded
        frozen: null, // img inline size styles to restore after a scrub
    };

    /** remember a torrent's image list on its img (thumbnail or description image) */
    function hoverAttach(img, urls) {
        const list = (urls || []).filter((u) => typeof u === "string" && u);
        img.__rbhlGallery = list;
        if (list.length > 1) img.setAttribute("data-rbhl-gallery", String(list.length));
        else img.removeAttribute("data-rbhl-gallery");
    }

    function hoverGalleryOf(img) {
        if (img.__rbhlGallery && img.__rbhlGallery.length) return img.__rbhlGallery;
        const s = img.getAttribute("smallSrc");
        return s && /^https?:\/\//i.test(s) ? [s] : null;
    }

    const hoverSmall = (u) => thumbSizes(u).small || u;

    function hoverTarget(el) {
        if (!el || el.tagName !== "IMG") return null;
        if (el.classList.contains("rbhl-desc-gallery")) return el;
        return el.classList.contains("preview-image") && el.closest("td.thumbnail-cell") ? el : null;
    }

    function hoverPreload(u) {
        if (!u || hoverState.preloads.has(u)) return;
        if (hoverState.preloads.size > 600) hoverState.preloads.clear();
        const rec = { ok: undefined };
        hoverState.preloads.set(u, rec);
        const im = new Image();
        im.referrerPolicy = "no-referrer";
        im.decoding = "async";
        im.onload = () => (rec.ok = true);
        im.onerror = () => (rec.ok = false);
        im.src = u;
    }

    function initHoverGallery() {
        if (hoverState.inited) return;
        hoverState.inited = true;
        const scrubOn = !!GM_config.get("hoverScrub");
        const previewOn = !!GM_config.get("hoverPreview");
        if (!scrubOn && !previewOn) return;
        addCss(
            [
                "#rbhl-hover-preview { position: fixed; left: 0; top: 0; z-index: 2147483000; pointer-events: none;",
                "  display: none; box-sizing: border-box; padding: 4px; background: #111; border-radius: 6px;",
                "  box-shadow: 0 10px 40px rgba(0,0,0,.6); max-width: 60vw; max-height: 70vh; }",
                "#rbhl-hover-preview > img { display: block; width: auto; height: auto;",
                "  max-width: calc(60vw - 8px); max-height: calc(70vh - 8px); object-fit: contain; }",
                "#rbhl-hover-preview > img.rbhl-lowres { width: min(480px, calc(60vw - 8px)); }",
                "#rbhl-scrub-bar { position: fixed; z-index: 2147482999; pointer-events: none; display: none;",
                "  gap: 2px; height: 4px; }",
                "#rbhl-scrub-bar > span { flex: 1 1 0; background: rgba(255,255,255,.45); border-radius: 2px;",
                "  box-shadow: 0 0 1px #000; }",
                "#rbhl-scrub-bar > span.on { background: #4fc3f7; }",
                scrubOn ? "img.preview-image[data-rbhl-gallery], img.rbhl-desc-gallery[data-rbhl-gallery] { cursor: ew-resize; }" : "",
                // the high-res preview replaces the blurry scale() zoom on Thumbnails-column images
                previewOn ? "img.preview-image.zoom:hover { transform: none; }" : "",
            ].join("\n"),
            "rbhl-hover-css"
        );
        document.addEventListener(
            "mouseover",
            (e) => {
                const t = hoverTarget(e.target);
                if (t && t !== hoverState.img) hoverEnter(t, e);
            },
            { passive: true }
        );
        document.addEventListener(
            "mouseout",
            (e) => {
                const img = hoverState.img;
                if (!img || e.target !== img) return;
                if (e.relatedTarget && img.contains(e.relatedTarget)) return;
                hoverLeave();
            },
            { passive: true }
        );
        document.addEventListener(
            "mousemove",
            (e) => {
                if (!hoverState.img) return;
                hoverState.x = e.clientX;
                hoverState.y = e.clientY;
                hoverSchedule();
            },
            { passive: true }
        );
        window.addEventListener(
            "scroll",
            () => {
                if (!hoverState.img) return;
                hoverHidePreview(true);
                if (hoverState.bar) hoverState.bar.style.display = "none";
            },
            { passive: true, capture: true }
        );
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && hoverState.img) hoverHidePreview(true);
        });
    }

    function hoverEnter(img, e) {
        if (hoverState.img) hoverLeave();
        const gallery = hoverGalleryOf(img);
        if (!gallery) return;
        const isDesc = img.classList.contains("rbhl-desc-gallery");
        // Thumbnails-column img: only once setThumbnail() settled, so its load handlers are gone
        const settled = isDesc || img.getAttribute("data-thumb-state") === "loaded";
        const scrub = settled && gallery.length > 1 && !!GM_config.get("hoverScrub");
        const preview = settled && !isDesc && !!GM_config.get("hoverPreview");
        if (!scrub && !preview) return;
        Object.assign(hoverState, {
            img,
            gallery,
            scrub,
            preview,
            idx: 0,
            orig: img.getAttribute("src") || "",
            // description gallery: the wrapping link follows the scrubbed image (as in v6.3.1)
            link: scrub && isDesc ? img.closest("a[href]") : null,
            origHref: "",
            x: e.clientX,
            y: e.clientY,
            suppressed: false,
        });
        if (hoverState.link) hoverState.origHref = hoverState.link.getAttribute("href") || "";
        if (scrub) {
            hoverFreezeBox(img);
            gallery.slice(1).forEach((u) => hoverPreload(hoverSmall(u)));
        }
        if (preview) {
            hoverState.dwell = setTimeout(() => {
                hoverState.dwell = 0;
                if (hoverState.img === img && !hoverState.suppressed) hoverShowPreview();
            }, 150);
        }
        hoverSchedule();
    }

    function hoverLeave() {
        const img = hoverState.img;
        if (img && hoverState.scrub && hoverState.idx !== 0 && hoverState.orig) img.src = hoverState.orig;
        if (img && hoverState.frozen) {
            const f = hoverState.frozen;
            img.style.width = f.width;
            img.style.height = f.height;
            img.style.boxSizing = f.boxSizing;
            img.style.objectFit = f.objectFit;
        }
        if (hoverState.link && hoverState.origHref) hoverState.link.setAttribute("href", hoverState.origHref);
        hoverHidePreview(false);
        if (hoverState.bar) hoverState.bar.style.display = "none";
        if (hoverState.raf) cancelAnimationFrame(hoverState.raf);
        Object.assign(hoverState, {
            img: null,
            gallery: null,
            scrub: false,
            preview: false,
            idx: 0,
            orig: "",
            link: null,
            origHref: "",
            raf: 0,
            frozen: null,
        });
    }

    /**
     * Pin the img to its current rendered box while scrubbing. Gallery images differ in aspect
     * ratio (portrait poster, landscape screenshots); without this the img would shrink out from
     * under the cursor, fire mouseout, restore the poster, re-enter and swap again (flicker loop).
     */
    function hoverFreezeBox(img) {
        const w = img.offsetWidth;
        const h = img.offsetHeight;
        if (!w || !h) return;
        hoverState.frozen = {
            width: img.style.width,
            height: img.style.height,
            boxSizing: img.style.boxSizing,
            objectFit: img.style.objectFit,
        };
        img.style.boxSizing = "border-box";
        img.style.width = w + "px";
        img.style.height = h + "px";
        img.style.objectFit = "contain";
    }

    function hoverSchedule() {
        if (!hoverState.raf) hoverState.raf = requestAnimationFrame(hoverUpdate);
    }

    function hoverUpdate() {
        hoverState.raf = 0;
        const img = hoverState.img;
        if (!img) return;
        if (!img.isConnected) {
            hoverLeave();
            return;
        }
        const r = img.getBoundingClientRect();
        const previewShown = hoverState.box && hoverState.box.style.display === "block";
        if (hoverState.scrub) {
            const n = hoverState.gallery.length;
            const i = hoverIndexFromX(hoverState.x, r.left, r.width, n);
            if (i !== hoverState.idx) {
                hoverState.idx = i;
                const src = i === 0 ? hoverState.orig : hoverSmall(hoverState.gallery[i]);
                const pre = hoverState.preloads.get(src);
                const shown = src && (i === 0 || !pre || pre.ok !== false);
                if (shown) img.src = src;
                if (hoverState.link) {
                    const href =
                        i === 0 || !shown
                            ? hoverState.origHref
                            : hoverFullResChain(hoverState.gallery[i])[0] || hoverState.gallery[i];
                    if (href) hoverState.link.setAttribute("href", href);
                }
                if (previewShown) hoverSetPreviewImage();
            }
            hoverRenderBar(r, n, i);
        }
        if (previewShown) hoverPositionPreview();
    }

    function hoverRenderBar(r, n, i) {
        let bar = hoverState.bar;
        if (!bar) {
            bar = hoverState.bar = document.createElement("div");
            bar.id = "rbhl-scrub-bar";
            document.body.appendChild(bar);
        }
        if (bar.childElementCount !== n) {
            bar.textContent = "";
            for (let k = 0; k < n; k++) bar.appendChild(document.createElement("span"));
        }
        for (let k = 0; k < n; k++) bar.children[k].classList.toggle("on", k === i);
        bar.style.left = Math.round(r.left) + "px";
        bar.style.top = Math.round(r.bottom - 6) + "px";
        bar.style.width = Math.max(8, Math.round(r.width)) + "px";
        bar.style.display = "flex";
    }

    function hoverShowPreview() {
        if (!hoverState.box) {
            const box = (hoverState.box = document.createElement("div"));
            box.id = "rbhl-hover-preview";
            box.setAttribute("aria-hidden", "true");
            const im = (hoverState.boxImg = document.createElement("img"));
            im.referrerPolicy = "no-referrer";
            im.decoding = "async";
            im.alt = "";
            im.onload = hoverPositionPreview;
            box.appendChild(im);
            document.body.appendChild(box);
        }
        hoverState.box.style.display = "block";
        hoverSetPreviewImage();
        hoverPositionPreview();
    }

    /** show image idx in the preview: the thumbnail scaled up at once, swapped for full-res once loaded */
    function hoverSetPreviewImage() {
        const box = hoverState.box;
        const im = hoverState.boxImg;
        const img = hoverState.img;
        if (!box || !im || !img) return;
        const url = hoverState.gallery[hoverState.idx];
        const token = ++hoverState.token;
        const lowres = img.getAttribute("src") || hoverSmall(url);
        const known = hoverState.fullResolved.get(url);
        if (known) {
            im.classList.remove("rbhl-lowres");
            im.src = known;
            box.setAttribute("data-state", "full");
            return;
        }
        im.classList.add("rbhl-lowres");
        im.src = lowres;
        box.setAttribute("data-state", "loading");
        const chain = hoverFullResChain(url);
        let k = 0;
        const next = () => {
            if (token !== hoverState.token) return;
            if (k >= chain.length) {
                box.setAttribute("data-state", "lowres");
                return;
            }
            const cand = chain[k++];
            const probe = new Image();
            probe.referrerPolicy = "no-referrer";
            probe.onload = () => {
                hoverState.fullResolved.set(url, cand);
                if (token !== hoverState.token) return;
                im.classList.remove("rbhl-lowres");
                im.src = cand;
                box.setAttribute("data-state", "full");
            };
            probe.onerror = next;
            probe.src = cand;
        };
        next();
    }

    function hoverPositionPreview() {
        const box = hoverState.box;
        if (!box || box.style.display !== "block") return;
        const de = document.documentElement;
        const p = hoverPlace(
            hoverState.x,
            hoverState.y,
            box.offsetWidth,
            box.offsetHeight,
            de.clientWidth || window.innerWidth,
            de.clientHeight || window.innerHeight
        );
        box.style.left = p.left + "px";
        box.style.top = p.top + "px";
    }

    function hoverHidePreview(suppress) {
        if (hoverState.dwell) clearTimeout(hoverState.dwell);
        hoverState.dwell = 0;
        hoverState.token++;
        if (hoverState.box) hoverState.box.style.display = "none";
        if (suppress) hoverState.suppressed = true;
    }

    /**
     * Same result as tbody.querySelector('table.lista2t a[href^="/torrents.php?category="]') (the first
     * category link in the table), but rows are only ever searched once: rows are appended at the end,
     * so an earlier match stays the first one, and a miss only needs the rows added since.
     */
    const categoryAnchorCache = new WeakMap();
    function firstCategoryAnchor(tbody) {
        const CATEGORY_SEL = 'table.lista2t a[href^="/torrents.php?category="]';
        let c = categoryAnchorCache.get(tbody);
        if (c && c.anchor && c.anchor.isConnected && tbody.contains(c.anchor)) return c.anchor;
        // nothing cached, the cached link is gone, or the last searched row left the table: start over
        if (!c || c.anchor || (c.lastRow && c.lastRow.parentElement !== tbody)) c = { anchor: null, lastRow: null };
        categoryAnchorCache.set(tbody, c);
        for (let row = c.lastRow ? c.lastRow.nextElementSibling : tbody.firstElementChild; row; row = row.nextElementSibling) {
            c.lastRow = row;
            const found = row.matches(CATEGORY_SEL) ? row : row.querySelector(CATEGORY_SEL);
            if (found) {
                c.anchor = found;
                return found;
            }
        }
        return null;
    }

    function addImageSearchAnchor(torrentAnchor) {
        const searchTd = document.createElement("td"),
            searchLink = document.createElement("a");
        searchTd.classList.add("search");
        // searchTd.style['border-top-width'] = '10px';
        // searchTd.style['padding-top'] = '10px';

        //replacing common useless torrent terms
        const searchQuery = clearSymbolsFromString(torrentAnchor.title || torrentAnchor.innerText)
            .replace(/\s\s+/g, " ") // removes double spaces
            .trim();
        /**
         * @return {string} the category of the torrent (Movies, XXX, TV Shows, Games, Music, Software, Non XXX)
         */
        function getCategory(torrentAnchor) {
            const anchor = firstCategoryAnchor(torrentAnchor.parentElement.parentElement.parentElement);
            /*
             *  extracting the code of the category from the url.
             *  example:
             *    TV shows:   .../torrents.php?category=18
             *    code is:  18
             */
            const categoryCode = anchor.href.split("torrents.php?category=").pop();
            // a map of the
            if (codeToCatMap.hasOwnProperty(categoryCode)) {
                return codeToCatMap[categoryCode];
            } else {
                dlog("Unkown category:", categoryCode);
            }
        }

        searchLink.href = searchEngine.imageSearchUrl(searchQuery);
        try {
            if (GM_config.get("addCategoryWithSearch") && !new RegExp(getCategory(torrentAnchor)).test(searchLink.href))
                searchLink.href += " " + getCategory(torrentAnchor);
        } catch (e) {
            if (debug) console.warn("unable to get category", searchLink);
        }
        dlog("search url:", searchLink.href);
        searchLink.classList.add("search");
        searchLink.target = "_blank";

        var searchEngineText = document.createElement("p5");
        var qText = document.createElement("p6");
        searchEngineText.innerHTML = `${searchEngine.name} Image Search`;
        qText.innerHTML = GM_config.get("showGeneratedSearchQuery") ? ": " + searchQuery : "";

        const searchIcon = document.createElement("img");
        // searchIcon.src = SEARCH_ICON_URL;
        searchIcon.src = "https://www.google.com/s2/favicons?domain=" + searchEngine.name.toLowerCase() + ".com";

        searchIcon.style.height = "15px";
        searchIcon.style.width = "15px";
        // searchLink.style.padding = '20px';
        searchLink.appendChild(searchIcon);
        // searchLink.appendChild(searchEngineText);
        searchLink.appendChild(qText);

        torrentAnchor.after(searchLink);
        if (!GM_config.get("includeSearchForImagesButton")) {
            searchLink.style.display = "none";
        }

        var extraThumbnailsLink = document.createElement("a");
        extraThumbnailsLink.style["cursor"] = "pointer";
        const STR_FETCH_DESCRIPTION_THUMBNAILS = "";
        const STR_FETCH_EXTRA_THUMBNAILS = "";

        var moreIcon = createElement('<img src="' + ICON_DESCRIPTION + '"></img>');
        moreIcon.alt = STR_FETCH_DESCRIPTION_THUMBNAILS;

        extraThumbnailsLink.textContent = STR_FETCH_DESCRIPTION_THUMBNAILS;
        if (isOnSingleTorrentPage) {
            extraThumbnailsLink.textContent = STR_FETCH_EXTRA_THUMBNAILS;
            moreIcon.src = ICON_MORE_BLUE;
            moreIcon.alt = STR_FETCH_EXTRA_THUMBNAILS;
        }
        // extraThumbnailsLink.firstElementChild.src = '';
        searchLink.after(extraThumbnailsLink);
        extraThumbnailsLink.appendChild(moreIcon);
        if (!GM_config.get("includeDescriptionsButton")) {
            moreIcon.style.display = "none";
        }

        var div = document.createElement("div");
        div.classList.add("row");
        torrentAnchor.parentNode.previousElementSibling.append(div);

        async function onclick(e) {
            if (moreIcon.src === ICON_DESCRIPTION) {
                e.preventDefault();
                e.stopImmediatePropagation();
                if (extraThumbnailsLink.__rbhlBusy) return false;
                extraThumbnailsLink.__rbhlBusy = true;
                let urls = null;
                try {
                    // Same-origin fetch through the shared thumbnail cache/queue: GM_fetch gets
                    // Cloudflare's challenge page on rargb.to, and the Thumbnails column has
                    // usually resolved this torrent's list already (no second request then).
                    urls = await thumbRequestList(torrentAnchor.href);
                    if (urls && urls.length && !div.querySelector("a.description-tb")) {
                        const a = document.createElement("a");
                        a.href = hoverFullResChain(urls[0])[0] || urls[0];
                        a.classList.add("description-tb");
                        a.style["font-size"] = "20px";
                        a.style["display"] = "grid";
                        a.target = "_blank";
                        a.rel = "noopener noreferrer";

                        const img = document.createElement("img");
                        img.referrerPolicy = "no-referrer";
                        img.src = urls[0];
                        img.alt = "thumbnail";
                        img.style.maxWidth = GM_config.get("imgScale") + "px";
                        img.classList.add("description", "zoom", "rbhl-desc-gallery");

                        a.append(img);
                        const subdiv = document.createElement("div");
                        subdiv.append(a);
                        div.append(subdiv);
                        div.style["display"] = "grid";
                        div.style["grid-template-columns"] = "1fr 1fr";
                        div.style["grid-gap"] = "10px";

                        replaceAllImageHosts([img]);
                        // hovering scrubs through every image (delegated handler, see initHoverGallery)
                        hoverAttach(img, urls);
                    }
                } catch (ee) {
                    console.error(ee);
                } finally {
                    extraThumbnailsLink.__rbhlBusy = false;
                }
                // a transient failure (backoff, network) keeps the icon so a click can retry
                if (urls === null) return false;
                // extraThumbnailsLink.textContent = STR_FETCH_EXTRA_THUMBNAILS;
                moreIcon.src = ICON_MORE_BLUE;
                moreIcon.alt = STR_FETCH_EXTRA_THUMBNAILS;
                return false;
            } else {
                var query = clearSymbolsFromString(torrentAnchor.innerText)
                    .replace(/\s\s+/g, " ") // removes double spaces
                    .trim();
                getGoogleImages(query).then((metas) => {
                    metas = Object.values(metas);
                    for (const meta of metas) {
                        if (/dyncdn/.test(meta.ou)) {
                            continue; // skip rarbg thumbnails
                        }
                        var a = document.createElement("a");
                        a.href = meta.st;
                        a.innerText = meta.pt;
                        a.classList.add("extra-tb");
                        a.style["font-size"] = "5px";
                        a.style["display"] = "table-caption";
                        a.target = "_blank";

                        var img = document.createElement("img");
                        a.classList.add("zoom");
                        img.src = meta.ou;
                        //https://stackoverflow.com/a/70725756/7771202
                        img.setAttribute(
                            "onerror",
                            "function incrementFallbackSrc(img, srcs) {if (typeof img.fallbackSrcIndex === 'undefined') img.fallbackSrcIndex = 0;img.src = srcs[img.fallbackSrcIndex++];}; incrementFallbackSrc(this, ['" +
                                meta.tu +
                                "'])"
                        );

                        a.append(img);
                        var subdiv = document.createElement("div");
                        subdiv.classList.add("column");
                        subdiv.append(a);
                        div.append(subdiv);
                    }
                });
                extraThumbnailsLink.remove();
            }

            e.preventDefault();
            e.stopImmediatePropagation();
            e.stopPropagation();
            return false;
        }
        extraThumbnailsLink.addEventListener("click", onclick);

        if (GM_config.get("alwaysFetchExtraThumbnails") && !isOnSingleTorrentPage) {
            moreAutoFetch(extraThumbnailsLink, torrentAnchor.closest("tr") || torrentAnchor);
        }
    }

    /** "always fetch" the description image, but only once its row nears the viewport */
    function moreAutoFetch(link, target) {
        if (typeof IntersectionObserver === "undefined") {
            link.click();
            return;
        }
        if (!moreAutoFetch.observer) {
            moreAutoFetch.links = new WeakMap();
            moreAutoFetch.observer = new IntersectionObserver(
                (entries) => {
                    for (const en of entries) {
                        if (!en.isIntersecting) continue;
                        moreAutoFetch.observer.unobserve(en.target);
                        const l = moreAutoFetch.links.get(en.target);
                        moreAutoFetch.links.delete(en.target);
                        if (l && l.isConnected) l.click();
                    }
                },
                { rootMargin: "400px" }
            );
        }
        moreAutoFetch.links.set(target, link);
        moreAutoFetch.observer.observe(target);
    }

    function initSearchEngine() {
        const searchEngineValue = GM_config.get("ImageSearchEngine");
        if (SearchEngines.hasOwnProperty(searchEngineValue)) {
            searchEngine = SearchEngines[searchEngineValue];
            dlog("search engine:", searchEngineValue, searchEngine);
        } else {
            searchEngine = SearchEngines.google;
            console.warn(`Search engine ${searchEngineValue} does not exist, falling back to ${searchEngine.name}`);
        }
    }

    // ---- magnet copy: per-row button + bulk "copy all visible" (DOM side) ----------------
    let magnetToastTimer = 0;
    function magnetToast(msg, ok = true) {
        let t = document.getElementById("rarbg-magnet-toast");
        if (!t) {
            t = document.createElement("div");
            t.id = "rarbg-magnet-toast";
            t.setAttribute("role", "status");
            // z-index one below 2147483647: the ad remover (AD_SEL) deletes any inline
            // style containing that value, which would eat this toast instantly.
            t.style.cssText =
                "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:2147483646;padding:8px 14px;border-radius:6px;color:#fff;font:13px sans-serif;pointer-events:none;";
            document.body.appendChild(t);
        }
        t.style.background = ok ? "#2e7d32" : "#c62828";
        t.textContent = msg;
        t.style.display = "block";
        clearTimeout(magnetToastTimer);
        magnetToastTimer = setTimeout(() => (t.style.display = "none"), 2200);
    }

    function copyText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
        }
        return legacyCopy(text);
    }
    function legacyCopy(text) {
        return new Promise((resolve, reject) => {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.style.cssText = "position:fixed;left:-9999px;top:0;";
            document.body.appendChild(ta);
            ta.select();
            let ok = false;
            try {
                ok = document.execCommand("copy");
            } catch (e) {}
            ta.remove();
            ok ? resolve() : reject(new Error("copy failed"));
        });
    }

    /** resolve a row's magnet URI, fetching the detail page (existing data-href path) when only a placeholder is present */
    function resolveMagnet(ml) {
        const have = magnetUriOf(ml.magnetHref) || magnetUriOf(ml.href);
        if (have) return Promise.resolve(have);
        const tUrl = ml.getAttribute("data-href");
        if (!tUrl) return Promise.resolve("");
        return fetch(tUrl, { credentials: "include" })
            .then((r) => r.text())
            .then((html) => {
                const doc = new DOMParser().parseFromString(html, "text/html");
                const a = doc.querySelector('a[href^="magnet:"]');
                const m = a ? magnetUriOf(a.getAttribute("href")) : "";
                if (m) {
                    ml.href = m;
                    ml.magnetHref = m;
                }
                return m;
            })
            .catch(() => "");
    }

    function copyMagnets(mls, label) {
        if (!mls.length) return magnetToast("No magnets to copy", false);
        return Promise.all(mls.map(resolveMagnet))
            .then((list) => {
                const text = joinMagnets(list);
                if (!text) throw new Error("none resolved");
                const n = text.split("\n").length;
                return copyText(text).then(() => magnetToast(label || `Copied ${n} magnet${n === 1 ? "" : "s"}`));
            })
            .catch(() => magnetToast("Could not copy magnet(s)", false));
    }

    function copyAllVisibleMagnets() {
        const mls = Array.from(document.querySelectorAll("a.torrent-ml")).filter((a) => {
            const tr = a.closest("tr");
            if (a.style.display === "none") return false;
            if (!tr) return true;
            // rows hidden by stylesheet rules (ignore list #18, hide-below / spam-hide data-rb-below)
            // have no inline display:none, so check the rendered box instead
            return tr.style.display !== "none" && tr.getAttribute("data-rb-below") !== "1" && tr.getClientRects().length > 0;
        });
        return copyMagnets(mls);
    }

    function downloadAllTorrents() {
        dlog("downloadAllTorrents()");
        const visibleTorrentAnchors = document.querySelectorAll(
            'body > table:nth-child(6) > tbody > tr > td:nth-child(2) > div > table > tbody > tr:nth-child(1) > td > table.lista2t > tbody > tr.lista2 .torrent-dl:not([style*="display: none;"])'
        );

        if (confirm(`Would you like to download all the torrents on the page? (${visibleTorrentAnchors.length})`)) {
            // click all magnet links
            // document.querySelectorAll("a.torrent-dl").-forEach(a => window.open(a.click(), '_blank'));
            document.querySelectorAll("a.torrent-ml").forEach((a) => {
                // invoke the onmouseover event to get the magnet link
                a.fetchMagnetLink(null, true);
            });
        }
    }

    /**
     * @param {string} headerTitle - td.header6 element
     * @returns {number} the index of the column given the column header text
     */
    function getColumnIndex(tbodyEl, headerTitle) {
        // textContent (whitespace-collapsed) instead of innerText: innerText forces a layout of the
        // whole page, and this runs right after rows were appended
        // the tbody's own first row; the descendant query (which walks every row) only as a fallback
        // (walked directly: a ":scope > tr" selector still visits every cell of the table)
        const firstRow = tbodyEl.firstElementChild;
        let headerCells =
            firstRow && firstRow.tagName === "TR" ? Array.from(firstRow.children).filter((td) => td.tagName === "TD") : [];
        if (!headerCells.length) headerCells = tbodyEl.querySelectorAll("tr:nth-child(1) > td");
        var headerTitles = Array.from(headerCells).map(layoutFreeText);
        if (!headerTitles) {
            console.warn("did not find header titles");
            headerTitles = ["Cat.", "Thumbnails", "File", "ML DL", "Added", "Size", "S.", "L.", "", "Uploader"];
        }

        var idx = headerTitles.indexOf(headerTitle);
        if (idx >= 0) {
            return idx;
        } else {
            console.warn(
                "The passed headerTitle:",
                headerTitle,
                "is not a valid headerTitle, choose from:",
                headerTitles
            );
            const allHeaders = tbodyEl.querySelectorAll("tr > td.header6");
            return [].map.call(allHeaders, layoutFreeText).indexOf(headerTitle);
        }
    }

    /**
     * An element's text without forcing layout (innerText does, which costs a whole-page layout per
     * call right after rows were appended): textContent with <br> as a line break, whitespace collapsed.
     */
    function layoutFreeText(td) {
        let text = "";
        const walk = (node) => {
            for (let n = node.firstChild; n; n = n.nextSibling) {
                if (n.nodeType === 3) text += n.data;
                else if (n.nodeType === 1) {
                    if (n.tagName === "BR") text += "\n";
                    else if (!/^(SCRIPT|STYLE)$/.test(n.tagName)) walk(n);
                }
            }
        };
        walk(td);
        return text
            .split("\n")
            .map((line) => line.replace(/\s+/g, " ").trim())
            .join("\n")
            .trim();
    }

    /**
     * Adds a column to the torrents table. Safe to call this function multiple times for the same column, it will not add duplicate cells to a row that already has this header.
     * @author https://greasyfork.org/en/scripts/23493-rarbg-torrent-and-magnet-links/code
     * @param {string} title -
     * @param {(number|string)=2} colIndex - A number specifying the column index to be inserted after (to the right of) (starts from zero).
     *  or a string of one of the other headers (search will be performed automatically)
     *      So for example, appendColumnGeneral("Between 0 and 1", 1) would come between the first and second columns
     * @param {Function} callback - paremeters: callback(newCell, anchor, row). will be called on the added cells, will not be called on cells that already exist.
     * @param {HTMLTableRowElement[]=} onlyRows - if given, only these rows (those inside tbodyEl) get the cell;
     *  the cost is then independent of how many rows the table already has
     * @returns {HTMLTableDataCellElement[]} - returns the added elements (excluding the header, and excluding)
     */
    function appendColumn(tbodyEl, title, colIndex = 2, callback = (cell, anchor, row) => true, onlyRows) {
        if (typeof colIndex === "string") {
            colIndex = getColumnIndex(tbodyEl, colIndex);
        }

        const sanitizedTitle = $.escapeSelector(title.replace(/\s/g, "")).replace(/\s/g, "");

        /**
         * Make and insert column cell
         * @param {HTMLTableDataCellElement=} oldCell - if provided, new cell will be placed afterend
         * @returns {HTMLElement}
         */
        function makeCell(oldCell) {
            const cell = document.createElement("td");
            // cell.innerText = title;
            cell.classList.add("lista");
            if (sanitizedTitle) cell.classList.add(sanitizedTitle);
            cell.setAttribute("width", "50px");
            cell.setAttribute("align", "center");

            if (oldCell) {
                oldCell.insertAdjacentElement("afterend", cell);
            }
            return cell;
        }

        // header: the first cell (the header cell) of the new column
        var header;
        header = tbodyEl.querySelector("#" + sanitizedTitle + "-head");

        // the initial column, after of which the extra column will be appended
        // let tbodySelector = ".lista2t > tbody";
        // incremental (header already there): td:nth-child(colIndex + 1) of each given row only.
        // The leading null stands in for the header row's cell, which slice(1) below skips.
        const incremental = !!(onlyRows && header);
        const oldColumnEntries = incremental
            ? [null].concat(
                  onlyRows
                      .filter((row) => row.isConnected && tbodyEl.contains(row))
                      .map((row) => row.children[colIndex])
                      .filter((td) => td && td.tagName === "TD")
              )
            : tbodyEl.querySelectorAll("tr > td:nth-child(" + (colIndex + 1) + ")");

        // if this column has already been added
        if (!header) {
            header = document.createElement("td");
            header.innerHTML = title;
            header.setAttribute("align", "center");
            header.classList.add("header6");
            header.id = sanitizedTitle + "-head";
            // header.style.display = 'inline-flex';
            oldColumnEntries[0].insertAdjacentElement("afterend", header);
            if (debug) console.log("header:", header);
        }

        // creation of the extra column
        const newColumn = [].slice
            .call(oldColumnEntries, 1)
            // exclude rows that already have this column
            .filter((oldCol) => {
                const row = oldCol.closest("tr.lista2");
                const selector = "." + $.escapeSelector(sanitizedTitle);
                if (row) return !row.querySelector(selector);
            })
            .map(makeCell);

        // fire callback
        for (const cell of newColumn) {
            const row = cell.closest("tr.lista2");
            const anchor = row.querySelector("a[title]");
            callback(cell, anchor, row);
        }
        newColumn.__defineGetter__("header", () => header);
        return newColumn;
    }

    /**
     * @param prevColCell
     * @return {*}
     */
    function appendColumnCell(prevColCell) {
        if (!prevColCell || !prevColCell.closest("tr.lista2")) {
            console.warn("appendColumnCell: no cell/row to append the DL-ML column to", prevColCell);
            return;
        }
        if (prevColCell.closest("tr.lista2").querySelector(".has-torrent-DL-ML"))
            // check that the same row doesn't already have DL-ML
            return;
        // the initial column 'Files' after of which the extra column will be appended
        // creation of the extra column

        prevColCell.insertAdjacentHTML("afterend", "<td></td>");
        prevColCell.classList.add("has-torrent-DL-ML");

        // the rest cells of the new column
        prevColCell.nextSibling.setAttribute("class", "lista");
        prevColCell.nextSibling.setAttribute("width", "50px");
        prevColCell.nextSibling.setAttribute("align", "center");

        // populate the cells in the new column with DL and ML links
        return addDlAndMl(prevColCell.nextSibling, prevColCell);
    }

    /**
     * The actual function calls have `cell, fileTd` swapped
     * @param cell
     * @param fileTd
     * @returns {string}
     */
    function addDlAndMl(cell, fileTd) {
        var row = fileTd.closest("tr.lista2");

        const anchor = row.querySelector("a[title]");

        if (GM_config.get("showTorrentDownloadIcon")) {
            // language=HTML
            const downloadLink = createElement(
                `<a  data-href="${anchor.href}" href="${extractTorrentDL(
                    anchor
                )}" class="torrent-dl" target="_blank" ><img src="${TORRENT_ICO}" alt="Torrent"></a>`
            );
            cell.appendChild(downloadLink); // torrent download
        }

        // real:
        //     https://rarbgaccess.org/download.php?id=...&h=120&f=...-[rarbg.to].torrent
        //     https://rarbgaccess.org/download.php?id=...&      f=...-[rarbg.com].torrent
        // https://www.rarbgaccess.org/download.php?id=...&h=120&f=...-[rarbg.to].torrent

        // matches anything containing "over/*.jpg" *: anything
        const anchorOuterHTML = anchor.outerHTML;
        const hash = /over\/(.*)\.jpg\\/.test(anchorOuterHTML)
            ? anchorOuterHTML.match(/over\/(.*)\.jpg\\/)[1]
            : undefined;

        const title = layoutFreeText(anchor);

        const magnetUriStr = `magnet:?xt=urn:btih:${hash}&dn=${title}&tr=${trackers}`;

        const ml = createElement(
            `<a class="torrent-ml" data-href="${anchor.href}" href="${magnetUriStr}"><img src="${MAGNET_ICO}" alt=""></a>`
        );
        if (hash === undefined) {
            ml.href = "javascript:void(0);";
            addMouseoverListener(ml, "ml");
        }

        cell.appendChild(ml); // magnet ink

        const mc = createElement(
            '<a class="torrent-mc" href="javascript:void(0);" title="Copy magnet link" style="display:table-cell;padding:5px;cursor:pointer;text-decoration:none">&#128203;</a>'
        );
        mc.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            copyMagnets([ml], "Magnet copied");
        });
        cell.appendChild(mc);

        return magnetUriStr;
    }

    function extractTorrentDL(anchor) {
        return `${anchor.href.replace("torrent/", "download.php?id=")}&f=${encodeURI(
            layoutFreeText(anchor)
        )}-[rarbg.to].torrent&tpageurl=${encodeURIComponent(anchor.href.trim())}`;
    }

    function addMouseoverListener(link, type) {
        function listener(event, openAfterFetching = false) {
            if (event) event.preventDefault();

            if (link.magnetHref) {
                link.href = link.magnetHref;
            }

            if (!link.href.startsWith("magnet:")) {
                if (debug) console.log("actually addMouseoverListener()", link);
                const tUrl = link.getAttribute("data-href");
                dlog("fetching ", tUrl);

                var xhr = new XMLHttpRequest();
                xhr.open("GET", tUrl, true); // XMLHttpRequest.open(method, url, async)
                function onerror() {
                    console.error("Error while fetching magnet link");
                    link.style.display = "none";
                    link.closest("tr").style.filter = "grayscale(1)";
                    if (GM_config.get("hideEmptyTorrentLinks")) {
                        link.closest("tr").style.display = "none";
                    }
                }
                xhr.onload = function () {
                    const container = document.implementation.createHTMLDocument().documentElement;
                    container.innerHTML = xhr.responseText;
                    // console.debug("xhr.responseText", xhr.responseText);

                    const retrievedLink =
                        type === "dl"
                            ? container.querySelector('a[href^="/download.php"]') // download link
                            : container.querySelector('a[href^="magnet:"]'); // magnet link

                    if (retrievedLink) {
                        link.href = retrievedLink.href;
                        link.magnetHref = retrievedLink.href;
                        if (debug) console.debug("retrievedLink.href", retrievedLink.href);
                        if (openAfterFetching) {
                            window.open(link.href, "_blank");
                        }
                    } else {
                        onerror();
                    }
                };
                xhr.onerror = onerror;
                xhr.send();

                if (openAfterFetching) {
                    window.open(link.href, "_blank");
                }
            } else {
                if (openAfterFetching) {
                    window.open(link.href, "_blank");
                }
                return;
            }
        }

        link.fetchMagnetLink = listener;
        link.addEventListener("mouseover", listener, false);
        link.addEventListener(
            "mousedown",
            function (event) {
                // if left mousebutton
                if (event.button !== 0) return;
                listener(event, true); // trigger the mouseover event
            },
            false
        );
        link.fetchMagnetLink();
    }

    // Cat. | File | Added | Size | S. | L. | comments  |   Uploader
    // this is one row
    /*
     * <tr className="lista2">
     *     <td align="left" className="lista" width="48" style="width:48px;">
     *         <a href="/torrents.php?category=45">
     *             <img src="https://dyncdn.me/static/20/images/categories/cat_new45.gif" border="0" alt="">
     *         </a>
     *     </td>
     *     <td align="left" className="lista">
     *         <a onMouseOver="return overlib('<img src=\'https://dyncdn.me/mimages/5975/over_opt.jpg\' border=0>')"
     *         onMouseOut="return nd();" href="/torrent/ifcvj5g" title="">The.Visitor.2007.720p.BluRay.H264.AAC-RARBG</a>
     *         <a href="/torrents.php?imdb=tt0857191">
     *             <img src="https://dyncdn.me/static/20/images/imdb_thumb.gif" border="0" alt=""></a><br>
     *         <span style="color:DarkSlateGray">Drama IMDB: 7.7/10</span>
     *     </td>
     *     <td align="center" width="150px" className="lista">2018-07-25 16:55:06</td>
     *     <td align="center" width="100px" className="lista">1.25 GB</td>
     *     <td align="center" width="50px" className="lista"><font color="#dd0000">1</font></td>
     *     <td align="center" width="50px" className="lista">5</td>
     *     <td align="center" width="50px" className="lista">--</td>
     *     <td align="center" className="lista">Scene</td>
     * </tr>
     */

    // =========================================================================
    // RBHighlighter: ported from RARBG Torrents - Dynamic Column Highlighting v5
    // (sharmanhall, https://greasyfork.org/scripts/493324). All v5 logic lives
    // inside this module; nothing outside this block depends on it.
    //
    // Storage namespace: GM_setValue/GM_getValue keys are all prefixed "rbhl_"
    // so they cannot collide with GM_config's keys.
    // =========================================================================
    (function RBHighlighter() {
        var DEBUG = debug;
        var KEYS = {
            enabled: "rbhl_enabled",
            threshold: "rbhl_threshold",
            color: "rbhl_color",
            hideBelow: "rbhl_hideBelow",
            autoScrollAssist: "rbhl_autoScrollAssist",
            palette: "rbhl_palette",
            spamEnabled: "rbhl_spamEnabled",
            spamHide: "rbhl_spamHide",
            spamThreshold: "rbhl_spamThreshold",
            spamKeywords: "rbhl_spamKeywords",
            highlightTerms: "rbhl_highlightTerms",
            showIgnored: "rbhl_showIgnored",
            seen: "rbhl_seen",
            fabCounter: "rbhl_fabCounter",
            summaryBar: "rbhl_summaryBar",
        };
        var DEFAULTS = {
            enabled: true,
            threshold: 100,
            color: "#c0edc8",
            hideBelow: false,
            autoScrollAssist: true,
            highlightTerms: true,
            // Tiering is opt-in (issue #13); out of the box every highlighted row
            // uses the single configured colour (issue #5: #c0edc8).
            palette: "single",
            // anti-spam scoring (issue #22): badge on by default, hiding opt-in
            spamEnabled: true,
            spamHide: false,
            spamThreshold: 60,
            spamKeywords: "",
            showIgnored: false,
            // live counts outside the modal: tail on the gear button (#45), bar above results (#11)
            fabCounter: true,
            summaryBar: true,
        };

        // @@seen-begin
        // Pure seen/ignore-list logic (no DOM / GM access) so test/r-seen.test.mjs can eval it.
        // The list is a plain map { id: "i" (ignored) | "s" (seen) } keyed by a stable id.
        function seenNorm(v) {
            return String(v == null ? "" : v).toLowerCase().replace(/\s+/g, " ").trim();
        }
        // Stable id from title + size (same release on any mirror -> same id); FNV-1a 32-bit.
        function seenId(title, size) {
            var str = seenNorm(title) + "|" + seenNorm(size);
            var h = 0x811c9dc5;
            for (var i = 0; i < str.length; i++) {
                h ^= str.charCodeAt(i);
                h = (h * 0x01000193) >>> 0;
            }
            return "t" + ("00000000" + h.toString(16)).slice(-8);
        }
        function seenParse(raw) {
            var out = {};
            if (!raw || typeof raw !== "object") return out;
            Object.keys(raw).forEach(function (k) {
                if (raw[k] === "i" || raw[k] === "s") out[k] = raw[k];
            });
            return out;
        }
        function seenSet(map, id, state) {
            if (!id) return map;
            if (state === "i" || state === "s") map[id] = state;
            else delete map[id];
            return map;
        }
        function seenState(map, id) {
            return Object.prototype.hasOwnProperty.call(map, id) ? map[id] : "";
        }
        function seenIsIgnored(map, id) {
            return seenState(map, id) === "i";
        }
        // Clicking a state again clears it.
        function seenToggle(map, id, state) {
            return seenSet(map, id, seenState(map, id) === state ? "" : state);
        }
        function seenCount(map) {
            var n = 0;
            for (var k in map) if (Object.prototype.hasOwnProperty.call(map, k) && map[k] === "i") n++;
            return n;
        }
        // @@seen-end

        // @@color-begin
        // Pure colour math (no DOM / GM access) so test/color.test.mjs can eval it.
        var RB_TIERS = 5;
        // Viridis-like blue->yellow stops (colourblind-safe), tier 0..4.
        var RB_CB_STOPS = ["#440154", "#3b528b", "#21918c", "#5ec962", "#fde725"];
        function hexToRgb(hex) {
            var h = String(hex).replace("#", "");
            if (h.length === 3 || h.length === 4) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
            return [parseInt(h.substr(0, 2), 16) || 0, parseInt(h.substr(2, 2), 16) || 0, parseInt(h.substr(4, 2), 16) || 0];
        }
        function rgbToHex(r, g, b) {
            function x(v) {
                v = Math.max(0, Math.min(255, Math.round(v)));
                return (v < 16 ? "0" : "") + v.toString(16);
            }
            return "#" + x(r) + x(g) + x(b);
        }
        function rgbToHsl(r, g, b) {
            r /= 255; g /= 255; b /= 255;
            var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0;
            if (mx !== mn) {
                var d = mx - mn;
                s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
                if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
                else if (mx === g) h = (b - r) / d + 2;
                else h = (r - g) / d + 4;
                h *= 60;
            }
            return [h, s, l];
        }
        function hslToRgb(h, s, l) {
            h = ((h % 360) + 360) % 360;
            var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2, r = 0, g = 0, b = 0;
            if (h < 60) { r = c; g = x; }
            else if (h < 120) { r = x; g = c; }
            else if (h < 180) { g = c; b = x; }
            else if (h < 240) { g = x; b = c; }
            else if (h < 300) { r = x; b = c; }
            else { r = c; b = x; }
            return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
        }
        function lerpHsl(a, b, t) {
            // shortest-path hue interpolation
            var dh = ((b[0] - a[0] + 540) % 360) - 180;
            return [a[0] + dh * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        }
        // WCAG 2.x relative luminance of "#rrggbb".
        function relLuminance(hex) {
            var c = hexToRgb(hex).map(function (v) {
                v /= 255;
                return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
        }
        function contrastRatio(hexA, hexB) {
            var a = relLuminance(hexA), b = relLuminance(hexB);
            return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        }
        // Black or white, whichever has the higher WCAG contrast on bg.
        function textColorFor(bgHex) {
            return contrastRatio(bgHex, "#000000") >= contrastRatio(bgHex, "#ffffff") ? "#000000" : "#ffffff";
        }
        // Tier 0..RB_TIERS-1: log-scaled position of n between threshold and max.
        function seederTier(n, threshold, max) {
            var lo = Math.max(1, threshold), hi = Math.max(1, max);
            if (!(n >= lo) || hi <= lo) return 0;
            var t = Math.log(n / lo) / Math.log(hi / lo);
            return Math.max(0, Math.min(RB_TIERS - 1, Math.floor(t * RB_TIERS)));
        }
        // Returns { bg: "#rrggbb", fg: "#000000"|"#ffffff", tier: 0..4 }.
        function getHighlightColor(n, threshold, max, baseHex, palette) {
            var tier = seederTier(n, threshold, max);
            var f = tier / (RB_TIERS - 1), bg;
            if (palette === "single") {
                // Single-colour (untiered) mode: every highlighted row uses the configured colour.
                bg = rgbToHex.apply(null, hexToRgb(baseHex));
            } else if (palette === "colorblind") {
                bg = RB_CB_STOPS[tier];
            } else {
                var rgb = hexToRgb(baseHex), base = rgbToHsl(rgb[0], rgb[1], rgb[2]);
                // pale (base) -> saturated mid-tone, same hue family, via HSL.
                // Achromatic bases (grey/white) have no meaningful hue: stay grey, just darken.
                var hiSat = base[1] < 0.05 ? base[1] : Math.min(1, Math.max(base[1], 0.5) + 0.3);
                var hi = [base[0], hiSat, 0.36];
                var c = hslToRgb.apply(null, lerpHsl(base, hi, f));
                bg = rgbToHex(c[0], c[1], c[2]);
            }
            return { bg: bg, fg: textColorFor(bg), tier: tier };
        }
        // Legend entries built from the SAME tier maths the row colouring uses
        // (seederTier + getHighlightColor), so the legend cannot drift.
        // Returns [{ tier, bg, fg, min, max, label }] ; single palette -> one entry.
        function tierLegendEntries(threshold, max, baseHex, palette) {
            var lo = Math.max(1, threshold), hi = Math.max(1, max), out = [], t, n, k, c;
            if (palette === "single") {
                c = getHighlightColor(lo, threshold, max, baseHex, palette);
                return [{ tier: 0, bg: c.bg, fg: c.fg, min: threshold, max: null, label: threshold + "+ seeders" }];
            }
            for (t = 0; t < RB_TIERS; t++) {
                // smallest integer n whose seederTier is >= t (tier 0 starts at the threshold)
                n = t === 0 ? lo : Math.ceil(lo * Math.pow(hi / lo, t / RB_TIERS));
                if (hi > lo) {
                    for (k = 0; k < 3 && seederTier(n, threshold, max) < t; k++) n++;
                    for (k = 0; k < 3 && n > lo && seederTier(n - 1, threshold, max) >= t; k++) n--;
                }
                out.push({ tier: t, min: n });
            }
            out = out.filter(function (e, i) { return i === 0 || e.min > out[i - 1].min; });
            return out.map(function (e, i) {
                var nx = i + 1 < out.length ? out[i + 1].min - 1 : null;
                var col = getHighlightColor(e.min, threshold, max, baseHex, palette);
                return {
                    tier: e.tier, bg: col.bg, fg: col.fg, min: e.min, max: nx,
                    label: nx === null ? e.min + "+ seeders" : e.min + (nx > e.min ? "–" + nx : "") + " seeders",
                };
            });
        }
        // @@color-end

        // @@antispam-begin
        // Local anti-spam / fake-torrent scoring (issue #22). Pure functions, no DOM / GM
        // access, so test/antispam.test.mjs can eval this block. No external reputation
        // service or blocklist is consulted: every signal comes from the row itself.
        //
        // Heuristics and weights (score = sum, capped at 100). These are GUESSES that
        // flag rows for a closer look; legitimate uploads can trip them (false positives),
        // which is why hiding is opt-in and the badge tooltip lists every reason.
        //   exe       +45  executable / shortcut extension ending a word in a non-software title (.exe .scr .lnk ...)
        //   bait      +30  "password", "codec required", "keygen", "activator" outside Software/Games
        //   url       +15  a web address (http://, www., or a bracketed [site.com]) in the title
        //   tiny      +35  video title claiming 720p+ but under 100 MB (or any movie/TV under 20 MB)
        //   huge      +10  oversized for the category (movie > 120 GB, TV ep > 60 GB, music > 25 GB)
        //   deadhuge  +10  0 seeders on a release over 50 GB (fresh uploads often show 0 seeders, so weak)
        //   ratio     +15  0 seeders but 50+ leechers (or leechers > 200x seeders)
        //   future    +20  release year 2-5 years ahead (2049-style sci-fi titles stay unflagged)
        //   multires  +10  several different resolutions claimed in one title
        //   uploader  +10  machine-generated uploader name (letters + 5+ digits, or 14+ mixed letters/digits)
        //   keyword   +25  each user-supplied extra keyword found in the title (settings)
        var RB_SPAM_WEIGHTS = {
            exe: 45,
            bait: 30,
            url: 15,
            tiny: 35,
            huge: 10,
            deadhuge: 10,
            ratio: 15,
            future: 20,
            multires: 10,
            uploader: 10,
            keyword: 25,
        };
        // A badge is drawn only from this score up, so one weak signal alone stays quiet.
        var RB_SPAM_BADGE_MIN = 20;
        var RB_SIZE_UNITS = { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 };
        /** "643.3 MB" -> bytes; NaN when unparsable */
        function parseSizeBytes(text) {
            var m = /([\d.,]+)\s*([KMGT]?i?B)\b/i.exec(String(text || ""));
            if (!m) return NaN;
            var unit = m[2].toUpperCase().replace("IB", "B");
            var mult = RB_SIZE_UNITS[unit];
            var n = parseFloat(m[1].replace(/,/g, ""));
            return mult && !isNaN(n) ? n * mult : NaN;
        }
        /** category hint text (link hrefs, labels, "cat_new17") -> movies|tv|music|games|software|xxx|other */
        function spamCategoryKind(hint) {
            var s = String(hint || "").toLowerCase();
            var code = /cat_new(\d+)/.exec(s);
            if (code) {
                var c = code[1];
                if (["48", "17", "44", "45", "47", "50", "51", "52", "42", "46"].indexOf(c) > -1) return "movies";
                if (["18", "41", "49"].indexOf(c) > -1) return "tv";
                if (["23", "24", "25", "26"].indexOf(c) > -1) return "music";
                if (["27", "28", "29", "30", "31", "32", "40", "53"].indexOf(c) > -1) return "games";
                if (["33", "34", "43"].indexOf(c) > -1) return "software";
                if (c === "4") return "xxx";
            }
            if (/\bxxx\b/.test(s)) return "xxx";
            if (/\b(tv|series)\b/.test(s)) return "tv";
            if (/\bmovies?\b/.test(s)) return "movies";
            if (/\bmusic\b/.test(s)) return "music";
            if (/\bgames?\b/.test(s)) return "games";
            if (/\b(software|apps?)\b/.test(s)) return "software";
            return "other";
        }
        /** "a, b ,,c" -> ["a","b","c"] (lowercased) */
        function parseSpamKeywords(text) {
            return String(text || "")
                .split(",")
                .map(function (k) { return k.trim().toLowerCase(); })
                .filter(function (k) { return k.length > 1; });
        }
        /**
         * @param {{title:string,size:number,seeders:number,leechers:number,kind:string,uploader:string}} t
         * @param {{keywords?:string[], year?:number}} [opts]
         * @return {{score:number, reasons:string[]}}
         */
        function spamScore(t, opts) {
            opts = opts || {};
            var W = RB_SPAM_WEIGHTS;
            var title = String(t.title || "");
            var lt = title.toLowerCase();
            var kind = t.kind || "other";
            var size = typeof t.size === "number" ? t.size : NaN;
            var seeders = typeof t.seeders === "number" ? t.seeders : NaN;
            var leechers = typeof t.leechers === "number" ? t.leechers : NaN;
            var video = kind === "movies" || kind === "tv" || kind === "xxx";
            var appish = kind === "software" || kind === "games";
            var GB = 1073741824;
            var MB = 1048576;
            var score = 0;
            var reasons = [];
            function add(w, why) {
                score += w;
                reasons.push(why + " (+" + w + ")");
            }
            if (!appish && /\.(exe|scr|bat|cmd|msi|lnk|vbs|jar|apk|pif)(\s|$)/.test(lt))
                add(W.exe, "executable file in a " + kind + " title");
            if (!appish && /\b(password|passw(or)?d|codec (pack )?(required|needed)|keygen|activator|serial key)\b/.test(lt))
                add(W.bait, "bait wording (password / codec / keygen)");
            if (/(https?:\/\/|\bwww\.)|[[(][a-z0-9-]+\.(com|net|org|xyz|top|ru|io|cc|me|site|online)[\])]/.test(lt))
                add(W.url, "website address in title");
            if (video && !isNaN(size)) {
                if ((/\b(720p|1080p|2160p|4k|uhd)\b/.test(lt) && size < 100 * MB) || size < 20 * MB)
                    add(W.tiny, "too small for a " + kind + " release");
                else if ((kind === "movies" && size > 120 * GB) || (kind === "tv" && size > 60 * GB && !/\b(s\d{1,2}|season|complete)\b/.test(lt)))
                    add(W.huge, "unusually large for " + kind);
            } else if (kind === "music" && size > 25 * GB) add(W.huge, "unusually large for music");
            if (seeders === 0 && size > 50 * GB) add(W.deadhuge, "0 seeders on a 50 GB+ release");
            if ((seeders === 0 && leechers >= 50) || (seeders > 0 && leechers > seeders * 200))
                add(W.ratio, "extreme leecher/seeder ratio");
            var year = opts.year || new Date().getFullYear();
            var yrs = lt.match(/\b(19[5-9]\d|2\d{3})\b/g) || [];
            for (var i = 0; i < yrs.length; i++) {
                if (parseInt(yrs[i], 10) > year + 1 && parseInt(yrs[i], 10) <= year + 5) {
                    add(W.future, "release year " + yrs[i] + " is in the future");
                    break;
                }
            }
            var res = {};
            (lt.match(/\b(480p|576p|720p|1080p|2160p)\b/g) || []).forEach(function (r) { res[r] = 1; });
            if (Object.keys(res).length > 1) add(W.multires, "several resolutions claimed");
            var up = String(t.uploader || "").trim();
            if (/^[a-z]{1,12}[_-]?\d{5,}$/i.test(up) || /^(?=.*\d)(?=.*[a-z])[a-z0-9]{14,}$/i.test(up))
                add(W.uploader, "machine-generated uploader name");
            (opts.keywords || []).forEach(function (k) {
                if (k && lt.indexOf(k) > -1) add(W.keyword, 'keyword "' + k + '"');
            });
            return { score: Math.min(100, score), reasons: reasons };
        }
        // @@antispam-end

        // @@filters-begin
        // Multi-criteria filter panel (#8): pure logic only (no DOM / GM access), so
        // test/filters.test.mjs can eval it. The whole filter is ONE plain JSON object,
        // stored under rbhl_filters; saved presets (#10) are named snapshots of it.
        var RB_FILTER_VERSION = 1;
        var RB_FILTER_NUM_KEYS = ["minSeeders", "maxSeeders", "minLeechers", "minRatio"];
        var RB_FILTER_TEXT_KEYS = ["minSize", "maxSize", "include", "exclude", "uploaderAllow", "uploaderBlock"];
        var RB_FILTER_SIZE_UNITS = { B: 0, K: 1, KB: 1, KIB: 1, M: 2, MB: 2, MIB: 2, G: 3, GB: 3, GIB: 3, T: 4, TB: 4, TIB: 4 };
        function filterDefaults() {
            return {
                v: RB_FILTER_VERSION,
                minSeeders: null, // numbers: null = no limit
                maxSeeders: null,
                minLeechers: null,
                minRatio: null, // seeders / leechers; 0 leechers = infinite ratio
                minSize: "", // size text, e.g. "700 MB" or "1.5gb" (bare number = MB)
                maxSize: "",
                hideCats: [], // category ids (cat_newN.gif) whose rows are hidden
                include: "", // title regex: keep only matching rows
                exclude: "", // title regex: hide matching rows
                uploaderAllow: "", // comma list: when set, only these uploaders are shown
                uploaderBlock: "", // comma list: these uploaders are hidden
            };
        }
        // "1.5 GB" -> bytes (1024-based, like the site). NaN when the text holds no size.
        // A bare number uses `defaultUnit` (e.g. "MB" for the panel's size inputs), else NaN.
        function filterParseSize(text, defaultUnit) {
            var m = /^\s*(\d+(?:[.,]\d+)?)\s*([KMGT]?I?B|[KMGT])?\s*$/i.exec(String(text == null ? "" : text));
            if (!m) return NaN;
            var u = m[2] ? m[2].toUpperCase() : defaultUnit ? String(defaultUnit).toUpperCase() : "";
            var exp = RB_FILTER_SIZE_UNITS[u];
            if (exp === undefined) return NaN;
            return parseFloat(m[1].replace(",", ".")) * Math.pow(1024, exp);
        }
        function filterNum(v) {
            if (v === null || v === undefined || v === "") return null;
            var n = typeof v === "number" ? v : parseFloat(String(v).replace(",", "."));
            return isFinite(n) && n >= 0 ? n : null;
        }
        function filterList(text) {
            return String(text == null ? "" : text)
                .split(",")
                .map(function (s) { return s.trim().toLowerCase(); })
                .filter(Boolean);
        }
        // Any stored / imported value -> a complete, valid filter object (never throws).
        function filterNormalize(raw) {
            var out = filterDefaults();
            if (typeof raw === "string") {
                try {
                    raw = JSON.parse(raw);
                } catch {
                    raw = null;
                }
            }
            if (!raw || typeof raw !== "object") return out;
            RB_FILTER_NUM_KEYS.forEach(function (k) { out[k] = filterNum(raw[k]); });
            RB_FILTER_TEXT_KEYS.forEach(function (k) {
                if (raw[k] !== null && raw[k] !== undefined) out[k] = String(raw[k]).slice(0, 500);
            });
            if (Array.isArray(raw.hideCats)) {
                var seen = {};
                raw.hideCats.forEach(function (c) {
                    var id = String(c).replace(/\D/g, "");
                    if (id && !seen[id]) {
                        seen[id] = 1;
                        out.hideCats.push(id);
                    }
                });
            }
            return out;
        }
        function filterRegex(src) {
            if (!String(src || "").trim()) return { re: null, error: "" };
            try {
                return { re: new RegExp(src, "i"), error: "" };
            } catch (e) {
                return { re: null, error: "Invalid regex: " + String((e && e.message) || e).replace(/^Invalid regular expression: /, "") };
            }
        }
        // Compile once per state change. `errors` maps field -> message; erroneous fields are ignored.
        function filterCompile(state) {
            var s = filterNormalize(state);
            var errors = {};
            var inc = filterRegex(s.include);
            var exc = filterRegex(s.exclude);
            if (inc.error) errors.include = inc.error;
            if (exc.error) errors.exclude = exc.error;
            var size = {};
            ["minSize", "maxSize"].forEach(function (k) {
                size[k] = NaN;
                if (!s[k].trim()) return;
                size[k] = filterParseSize(s[k], "MB");
                if (isNaN(size[k])) errors[k] = "Not a size (e.g. 700 MB, 4 GB)";
            });
            var hide = {};
            s.hideCats.forEach(function (c) { hide[c] = 1; });
            var c = {
                state: s,
                errors: errors,
                minSeeders: s.minSeeders,
                maxSeeders: s.maxSeeders,
                minLeechers: s.minLeechers,
                minRatio: s.minRatio,
                minSize: size.minSize,
                maxSize: size.maxSize,
                hideCats: hide,
                hasCats: s.hideCats.length > 0,
                include: inc.re,
                exclude: exc.re,
                allow: filterList(s.uploaderAllow),
                block: filterList(s.uploaderBlock),
            };
            c.active = !!(
                c.minSeeders !== null || c.maxSeeders !== null || c.minLeechers !== null || c.minRatio !== null ||
                !isNaN(c.minSize) || !isNaN(c.maxSize) || c.hasCats || c.include || c.exclude || c.allow.length || c.block.length
            );
            return c;
        }
        // info: { title, size (bytes|NaN), seeders, leechers (int|NaN), cat ("17"|""), uploader }
        // A value the row does not expose (NaN / "") never hides it.
        function filterRowPasses(c, info) {
            if (!c || !c.active) return true;
            var se = info.seeders;
            var le = info.leechers;
            if (c.minSeeders !== null && !isNaN(se) && se < c.minSeeders) return false;
            if (c.maxSeeders !== null && !isNaN(se) && se > c.maxSeeders) return false;
            if (c.minLeechers !== null && !isNaN(le) && le < c.minLeechers) return false;
            if (c.minRatio !== null && !isNaN(se) && !isNaN(le) && le > 0 && se / le < c.minRatio) return false;
            if (!isNaN(info.size)) {
                if (!isNaN(c.minSize) && info.size < c.minSize) return false;
                if (!isNaN(c.maxSize) && info.size > c.maxSize) return false;
            }
            if (c.hasCats && info.cat && c.hideCats[info.cat]) return false;
            var title = String(info.title || "");
            if (c.include && !c.include.test(title)) return false;
            if (c.exclude && c.exclude.test(title)) return false;
            var up = String(info.uploader || "").trim().toLowerCase();
            if (up) {
                if (c.allow.length && c.allow.indexOf(up) === -1) return false;
                if (c.block.length && c.block.indexOf(up) !== -1) return false;
            }
            return true;
        }
        // Row cells -> info. `cellTexts` is the row's cell texts in order and `cat` the id from the
        // row's img[src$="/cat_newN.gif"]. The size cell is found by content; seeders, leechers
        // and uploader follow it (stock layout and the enhancer's extra columns alike).
        function filterRowInfo(cellTexts, title, cat) {
            var info = { title: title || "", size: NaN, seeders: NaN, leechers: NaN, cat: cat || "", uploader: "" };
            for (var i = 0; i < cellTexts.length; i++) {
                var sz = filterParseSize(cellTexts[i]);
                if (isNaN(sz) || !/[a-z]/i.test(cellTexts[i])) continue;
                info.size = sz;
                info.seeders = parseInt(String(cellTexts[i + 1] || "").trim(), 10);
                info.leechers = parseInt(String(cellTexts[i + 2] || "").trim(), 10);
                if (i + 3 < cellTexts.length) info.uploader = String(cellTexts[cellTexts.length - 1] || "").trim();
                break;
            }
            return info;
        }
        function filterCatId(src) {
            var m = /\/cat_new(\d+)\.gif$/.exec(String(src || ""));
            return m ? m[1] : "";
        }
        // @@filters-end

        // @@presets-begin
        // Saved filter presets (#10): pure logic only (no DOM / GM access), so test/presets.test.mjs
        // can eval it (together with @@filters, whose filterNormalize it uses). The store is ONE
        // plain JSON object under rbhl_presets: { v: 1, presets: [{ id, name, filters, created }] }.
        // A preset holds the filters object only (not the highlighter threshold / hide-below).
        // Every function returns a NEW store and never throws. #25 (per-category presets) reuses it.
        var RB_PRESET_VERSION = 1;
        var RB_PRESET_NAME_MAX = 40;
        var RB_PRESET_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
        function presetsEmpty() {
            return { v: RB_PRESET_VERSION, presets: [] };
        }
        // Any stored value -> { store, skipped, error }. `error` is set when the whole value is
        // unusable (wrong version, not an object, presets not an array); `skipped` counts single
        // presets dropped for missing / bad fields or duplicate ids / names. Nothing stored = no error.
        function presetsLoad(raw) {
            var res = { store: presetsEmpty(), skipped: 0, error: "" };
            if (raw === null || raw === undefined || raw === "") return res;
            if (typeof raw === "string") {
                try {
                    raw = JSON.parse(raw);
                } catch {
                    res.error = "Saved presets are not valid JSON";
                    return res;
                }
            }
            if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
                res.error = "Saved presets have an unknown format";
                return res;
            }
            if (raw.v !== RB_PRESET_VERSION) {
                res.error = "Saved presets use an unsupported version (" + String(raw.v).slice(0, 20) + ")";
                return res;
            }
            if (!Array.isArray(raw.presets)) {
                res.error = "Saved presets have an unknown format";
                return res;
            }
            var ids = {};
            var names = {};
            raw.presets.forEach(function (p) {
                var ok =
                    p && typeof p === "object" && !Array.isArray(p) &&
                    typeof p.id === "string" && RB_PRESET_ID_RE.test(p.id) &&
                    typeof p.name === "string" &&
                    p.filters && typeof p.filters === "object" && !Array.isArray(p.filters);
                var name = ok ? p.name.trim() : "";
                var lname = name.toLowerCase();
                if (!ok || !name || name.length > RB_PRESET_NAME_MAX || ids[p.id] || names[lname]) {
                    res.skipped++;
                    return;
                }
                ids[p.id] = 1;
                names[lname] = 1;
                res.store.presets.push({
                    id: p.id,
                    name: name,
                    filters: filterNormalize(p.filters),
                    created: typeof p.created === "number" && isFinite(p.created) ? p.created : 0,
                });
            });
            return res;
        }
        function presetsCopy(store) {
            return { v: RB_PRESET_VERSION, presets: (store && Array.isArray(store.presets) ? store.presets : []).slice() };
        }
        function presetFind(store, id) {
            var list = store && Array.isArray(store.presets) ? store.presets : [];
            for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
            return null;
        }
        // -> { name, error }: trimmed, non-empty, <= 40 chars, unique (case-insensitive) except `exceptId`
        function presetCheckName(store, name, exceptId) {
            var n = String(name == null ? "" : name).replace(/\s+/g, " ").trim();
            if (!n) return { name: n, error: "Enter a name" };
            if (n.length > RB_PRESET_NAME_MAX) return { name: n, error: "Name is longer than " + RB_PRESET_NAME_MAX + " characters" };
            var l = n.toLowerCase();
            var dup = (store && Array.isArray(store.presets) ? store.presets : []).some(function (p) {
                return p.id !== exceptId && p.name.toLowerCase() === l;
            });
            return { name: n, error: dup ? 'A preset named "' + n + '" already exists' : "" };
        }
        // -> { store, preset, error }. `now` = Date.now(); the id is derived from it, unique in the store.
        function presetAdd(store, name, filters, now) {
            var chk = presetCheckName(store, name, null);
            if (chk.error) return { store: store, preset: null, error: chk.error };
            var t = typeof now === "number" && isFinite(now) ? now : 0;
            var base = "p" + Math.max(0, Math.floor(t)).toString(36);
            var id = base;
            for (var i = 2; presetFind(store, id); i++) id = base + "-" + i;
            var preset = { id: id, name: chk.name, filters: filterNormalize(filters), created: t };
            var next = presetsCopy(store);
            next.presets.push(preset);
            return { store: next, preset: preset, error: "" };
        }
        // -> { store, error }
        function presetRename(store, id, name) {
            var p = presetFind(store, id);
            if (!p) return { store: store, error: "Preset not found" };
            var chk = presetCheckName(store, name, id);
            if (chk.error) return { store: store, error: chk.error };
            var next = presetsCopy(store);
            next.presets = next.presets.map(function (q) {
                return q.id === id ? { id: q.id, name: chk.name, filters: q.filters, created: q.created } : q;
            });
            return { store: next, error: "" };
        }
        function presetDelete(store, id) {
            if (!presetFind(store, id)) return { store: store, error: "Preset not found" };
            var next = presetsCopy(store);
            next.presets = next.presets.filter(function (q) { return q.id !== id; });
            return { store: next, error: "" };
        }
        // id of the first preset whose filters equal `state` (both normalized), else ""
        function presetMatching(store, state) {
            var key = JSON.stringify(filterNormalize(state));
            var list = store && Array.isArray(store.presets) ? store.presets : [];
            for (var i = 0; i < list.length; i++) {
                if (JSON.stringify(filterNormalize(list[i].filters)) === key) return list[i].id;
            }
            return "";
        }
        // @@presets-end

        // @@catpresets-begin
        // Per-category default presets (#25): pure logic only (no DOM / GM / storage access), so
        // test/catpresets.test.mjs can eval it on its own. Mappings live under ONE GM key,
        // rbhl_catPresets = { v: 1, auto: true, map: { <category>: <preset id> } }. A category
        // has at most one preset; a preset may serve several categories. Mapping by preset id
        // means a rename keeps the mapping; deleting a preset prunes it. Nothing here throws.
        var RB_CATPRESET_VERSION = 1;
        var RB_CATPRESET_CATS = [
            { id: "movies", label: "Movies" },
            { id: "tv", label: "TV" },
            { id: "games", label: "Games" },
            { id: "music", label: "Music" },
            { id: "software", label: "Software" },
            { id: "anime", label: "Anime" },
            { id: "xxx", label: "XXX" },
            { id: "other", label: "Other" },
        ];
        // rargb.to listing paths (/movies/, /movies/2/, /apps/ ...) and names used in ?category=
        var RB_CATPRESET_ALIASES = {
            movies: "movies", movie: "movies",
            tv: "tv", "tv shows": "tv", tvshows: "tv",
            games: "games", game: "games",
            music: "music",
            software: "software", apps: "software", app: "software",
            anime: "anime",
            xxx: "xxx",
            other: "other", documentaries: "other", doc: "other",
        };
        // legacy numeric category ids (torrents.php?category=2;18;41;49); "2" is the non-XXX umbrella
        var RB_CATPRESET_CODES = {
            movies: [14, 17, 42, 44, 45, 46, 47, 48, 50, 51, 52, 54],
            tv: [18, 41, 49],
            games: [27, 28, 29, 30, 31, 32, 40, 53],
            music: [23, 24, 25, 26],
            software: [33, 34, 43],
            xxx: [4],
        };
        var RB_CATPRESET_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
        function catPresetCat(name) {
            var k = String(name == null ? "" : name).trim().toLowerCase();
            return Object.prototype.hasOwnProperty.call(RB_CATPRESET_ALIASES, k) ? RB_CATPRESET_ALIASES[k] : "";
        }
        function catPresetLabel(cat) {
            for (var i = 0; i < RB_CATPRESET_CATS.length; i++) if (RB_CATPRESET_CATS[i].id === cat) return RB_CATPRESET_CATS[i].label;
            return "";
        }
        function catPresetCodeCat(code) {
            var n = parseInt(code, 10);
            for (var k in RB_CATPRESET_CODES) {
                if (Object.prototype.hasOwnProperty.call(RB_CATPRESET_CODES, k) && RB_CATPRESET_CODES[k].indexOf(n) > -1) return k;
            }
            return "";
        }
        // location.pathname / location.search of a LISTING page -> category id, else "".
        // /movies/, /movies/3/, /movies/hevc+x265/2/, /apps/?search=x -> by path; /torrents.php and /search/ -> by the
        // category / category[] params, only when every given category resolves to the same one.
        function catPageCategory(pathname, search) {
            var parts = String(pathname == null ? "" : pathname).split("/").filter(Boolean);
            var seg = (parts[0] || "").toLowerCase();
            var byPath = /^[a-z]+$/.test(seg) ? catPresetCat(seg) : "";
            if (byPath) {
                // /<cat>/, /<cat>/N/, /<cat>/<sub>/, /<cat>/<sub>/N/: a subcategory listing such as
                // /movies/hevc+x265/ or /tv/hd/ (the link on every row's category icon) lists only <cat>.
                var rest = parts.slice(1);
                if (rest.length && /^\d{1,5}$/.test(rest[rest.length - 1])) rest = rest.slice(0, -1);
                if (rest.length === 0) return byPath;
                return rest.length === 1 && !/^\d+$/.test(rest[0]) && /^[a-z0-9][a-z0-9+%._-]{0,63}$/i.test(rest[0]) ? byPath : "";
            }
            if (seg !== "torrents.php" && seg !== "search" && seg !== "search.php") return "";
            var q = String(search == null ? "" : search).replace(/^\?/, "");
            var found = "";
            var mixed = false;
            q.split("&").forEach(function (pair) {
                var eq = pair.indexOf("=");
                if (eq < 0) return;
                var key, val;
                try {
                    key = decodeURIComponent(pair.slice(0, eq).replace(/\+/g, " "));
                    val = decodeURIComponent(pair.slice(eq + 1).replace(/\+/g, " "));
                } catch {
                    return;
                }
                if (key !== "category" && key !== "category[]") return;
                val.split(/[;,]/).forEach(function (tok) {
                    tok = tok.trim();
                    if (!tok || tok === "2") return;
                    var c = /^\d+$/.test(tok) ? catPresetCodeCat(tok) : catPresetCat(tok);
                    if (!c || (found && c !== found)) mixed = true;
                    else found = c;
                });
            });
            return mixed ? "" : found;
        }
        function catPresetsEmpty() {
            return { v: RB_CATPRESET_VERSION, auto: true, map: {} };
        }
        function catPresetsCleanMap(raw) {
            var map = {};
            if (!raw || typeof raw !== "object" || Array.isArray(raw)) return map;
            Object.keys(raw).forEach(function (k) {
                var cat = catPresetCat(k);
                var id = raw[k];
                if (cat && typeof id === "string" && RB_CATPRESET_ID_RE.test(id) && !map[cat]) map[cat] = id;
            });
            return map;
        }
        // Any stored value -> { store, migrated, error }. v1 is read as is; a pre-versioned value
        // ({ map } or a bare { category: id } object) is migrated; anything else (bad JSON, a future
        // version, not an object) yields an empty store plus `error`. Never throws.
        function catPresetsLoad(raw) {
            var res = { store: catPresetsEmpty(), migrated: false, error: "" };
            if (raw === null || raw === undefined || raw === "") return res;
            if (typeof raw === "string") {
                try {
                    raw = JSON.parse(raw);
                } catch {
                    res.error = "Category presets are not valid JSON";
                    return res;
                }
            }
            if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
                res.error = "Category presets have an unknown format";
                return res;
            }
            if (raw.v === RB_CATPRESET_VERSION) {
                res.store.map = catPresetsCleanMap(raw.map);
            } else if (raw.v === undefined || raw.v === 0) {
                res.migrated = true;
                res.store.map = catPresetsCleanMap(raw.map && typeof raw.map === "object" ? raw.map : raw);
            } else {
                res.error = "Category presets use an unsupported version (" + String(raw.v).slice(0, 20) + ")";
                return res;
            }
            if (typeof raw.auto === "boolean") res.store.auto = raw.auto;
            return res;
        }
        function catPresetsCopy(store) {
            var s = store && typeof store === "object" ? store : catPresetsEmpty();
            return { v: RB_CATPRESET_VERSION, auto: s.auto !== false, map: catPresetsCleanMap(s.map) };
        }
        // map `cat` to `presetId` ("" / null removes the mapping); unknown category -> unchanged copy
        function catPresetsSet(store, cat, presetId) {
            var next = catPresetsCopy(store);
            var c = catPresetCat(cat);
            if (!c) return next;
            if (typeof presetId === "string" && RB_CATPRESET_ID_RE.test(presetId)) next.map[c] = presetId;
            else delete next.map[c];
            return next;
        }
        function catPresetsSetAuto(store, on) {
            var next = catPresetsCopy(store);
            next.auto = !!on;
            return next;
        }
        // categories mapped to `presetId`, in RB_CATPRESET_CATS order
        function catPresetsFor(store, presetId) {
            var map = catPresetsCopy(store).map;
            return RB_CATPRESET_CATS.map(function (c) { return c.id; }).filter(function (c) { return map[c] === presetId; });
        }
        // drop mappings whose preset id is not in `presetIds` (a preset was deleted / presets reset)
        function catPresetsPrune(store, presetIds) {
            var keep = {};
            (Array.isArray(presetIds) ? presetIds : []).forEach(function (id) { keep[id] = 1; });
            var next = catPresetsCopy(store);
            Object.keys(next.map).forEach(function (c) {
                if (!keep[next.map[c]]) delete next.map[c];
            });
            return next;
        }
        function catPresetsHasAny(store) {
            return Object.keys(catPresetsCopy(store).map).length > 0;
        }
        // auto-apply is ON by default, but only does anything once a mapping exists
        function catPresetsAutoOn(store) {
            return catPresetsCopy(store).auto && catPresetsHasAny(store);
        }
        // the preset ({ id, name, filters }) to auto-apply on a `cat` page, else null.
        // `presetStore` is a presetsLoad() store: { presets: [...] }.
        function catPresetResolve(store, cat, presetStore) {
            if (!cat || !catPresetsAutoOn(store)) return null;
            var id = catPresetsCopy(store).map[cat];
            var list = presetStore && Array.isArray(presetStore.presets) ? presetStore.presets : [];
            for (var i = 0; i < list.length; i++) if (list[i] && list[i].id === id) return list[i];
            return null;
        }
        // per-tab session state (sessionStorage text) -> { of: { cat: filters } }: the filters the user
        // chose by hand for a category in THIS tab (a manual edit, a saved preset applied, or "undo"
        // = their own filters) while that category's preset is active. Entries of older builds'
        // ov / prev fields are dropped. Never throws.
        function catPresetSession(raw) {
            var out = { of: {} };
            var o = raw;
            if (typeof o === "string") {
                try {
                    o = JSON.parse(o);
                } catch {
                    return out;
                }
            }
            if (!o || typeof o !== "object" || Array.isArray(o)) return out;
            if (o.of && typeof o.of === "object" && !Array.isArray(o.of)) {
                Object.keys(o.of).forEach(function (k) {
                    var c = catPresetCat(k);
                    var f = o.of[k];
                    if (c && !out.of[c] && f && typeof f === "object" && !Array.isArray(f)) out.of[c] = f;
                });
            }
            return out;
        }
        // @@catpresets-end

        // ---- settings I/O ----------------------------------------------------
        function gv(key, fallback) {
            try {
                var v = GM_getValue(key, undefined);
                return v === undefined ? fallback : v;
            } catch (e) {
                return fallback;
            }
        }
        function sv(key, value) {
            try {
                GM_setValue(key, value);
            } catch (e) {}
        }
        var settings = {
            get enabled() { return gv(KEYS.enabled, DEFAULTS.enabled); },
            set enabled(v) { sv(KEYS.enabled, !!v); },
            get threshold() {
                var n = parseInt(gv(KEYS.threshold, DEFAULTS.threshold), 10);
                return isNaN(n) ? DEFAULTS.threshold : n;
            },
            set threshold(v) {
                var n = parseInt(v, 10);
                sv(KEYS.threshold, isNaN(n) ? DEFAULTS.threshold : n);
            },
            get color() {
                var c = gv(KEYS.color, DEFAULTS.color);
                return /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : DEFAULTS.color;
            },
            set color(v) {
                if (/^#[0-9a-fA-F]{3,8}$/.test(v)) sv(KEYS.color, v);
            },
            get palette() {
                var p = gv(KEYS.palette, DEFAULTS.palette);
                return p === "colorblind" || p === "single" || p === "default" ? p : DEFAULTS.palette;
            },
            set palette(v) { sv(KEYS.palette, v === "colorblind" || v === "single" || v === "default" ? v : DEFAULTS.palette); },
            get showIgnored() { return !!gv(KEYS.showIgnored, DEFAULTS.showIgnored); },
            set showIgnored(v) { sv(KEYS.showIgnored, !!v); },
            get hideBelow() { return gv(KEYS.hideBelow, DEFAULTS.hideBelow); },
            set hideBelow(v) { sv(KEYS.hideBelow, !!v); },
            get autoScrollAssist() { return gv(KEYS.autoScrollAssist, DEFAULTS.autoScrollAssist); },
            set autoScrollAssist(v) { sv(KEYS.autoScrollAssist, !!v); },
            get spamEnabled() { return gv(KEYS.spamEnabled, DEFAULTS.spamEnabled); },
            set spamEnabled(v) { sv(KEYS.spamEnabled, !!v); },
            get spamHide() { return gv(KEYS.spamHide, DEFAULTS.spamHide); },
            set spamHide(v) { sv(KEYS.spamHide, !!v); },
            get spamThreshold() {
                var n = parseInt(gv(KEYS.spamThreshold, DEFAULTS.spamThreshold), 10);
                return isNaN(n) ? DEFAULTS.spamThreshold : Math.max(1, Math.min(100, n));
            },
            set spamThreshold(v) {
                var n = parseInt(v, 10);
                sv(KEYS.spamThreshold, isNaN(n) ? DEFAULTS.spamThreshold : Math.max(1, Math.min(100, n)));
            },
            get spamKeywords() { return String(gv(KEYS.spamKeywords, DEFAULTS.spamKeywords) || ""); },
            set spamKeywords(v) { sv(KEYS.spamKeywords, String(v == null ? "" : v).slice(0, 500)); },
            get highlightTerms() { return gv(KEYS.highlightTerms, DEFAULTS.highlightTerms); },
            set highlightTerms(v) { sv(KEYS.highlightTerms, !!v); },
            get fabCounter() { return !!gv(KEYS.fabCounter, DEFAULTS.fabCounter); },
            set fabCounter(v) { sv(KEYS.fabCounter, !!v); },
            get summaryBar() { return !!gv(KEYS.summaryBar, DEFAULTS.summaryBar); },
            set summaryBar(v) { sv(KEYS.summaryBar, !!v); },
        };

        // ---- live CSS (no inline row.style writes) ---------------------------
        var STYLE_ID = "rbhl-style";
        function ensureStyle() {
            var el = document.getElementById(STYLE_ID);
            if (!el) {
                el = document.createElement("style");
                el.id = STYLE_ID;
                (document.head || document.documentElement).appendChild(el);
            }
            // Two rules: one paints highlighted rows, one hides below-threshold rows.
            // We intentionally use [data-rb-*] attributes so we don't fight inline
            // styles set elsewhere in the enhancer.
            var css =
                // Use background-color (not the `background` shorthand) so we don't
                // clobber any inherited row striping or gradient image. (#6)
                // Colour is computed per row (getHighlightColor) and set inline on the <tr>.
                'tr.lista2[data-rb-hl="1"] > td { background-color: inherit !important; color: inherit !important; }\n' +
                'tr.lista2[data-rb-hl="1"] > td a { color: inherit !important; }\n' +
                'tr.lista2[data-rb-below="1"] { display: none !important; }\n' +
                'tr.lista2[data-rb-filtered="1"] { display: none !important; }\n' +
                // anti-spam badge (#22): amber = flagged, red = at/above the hide threshold
                ".rb-spam-badge { display: inline-block; margin-left: 6px; padding: 0 5px; border-radius: 8px;" +
                " font: bold 10px/15px sans-serif; color: #000 !important; background: #ffd54f; cursor: help; vertical-align: middle; }\n" +
                '.rb-spam-badge[data-rb-spam-high="1"] { background: #e53935; color: #fff !important; }\n' +
                (settings.showIgnored
                    ? 'tr.lista2[data-rb-ign="1"] { opacity: 0.4; }\n'
                    : 'tr.lista2[data-rb-ign="1"] { display: none !important; }\n') +
                'tr.lista2[data-rb-seen="1"] a[href*="/torrent/"] { opacity: 0.55; }\n' +
                'tr.lista2[data-rb-seen="1"] .rb-seen-ctl[data-s="s"], tr.lista2[data-rb-ign="1"] .rb-seen-ctl[data-s="i"] { opacity: 1; color: #c33; }\n' +
                '.rb-seen-ctl { cursor: pointer; opacity: 0.35; margin-left: 4px; font-size: 11px; user-select: none; }\n' +
                '.rb-seen-ctl:hover { opacity: 1; }';
            // rewriting an unchanged stylesheet still restyles the whole page
            if (el.textContent !== css) el.textContent = css;
        }

        // ---- v5 column detection, cached (#4) --------------------------------
        // The header <td> holding the seeders sort link is looked up once and
        // cached. The cache is invalidated when that cell leaves the document,
        // when the observer sees header markup added/removed, or on history
        // navigation. The index is re-derived from the cached cell's sibling
        // position each pass (cheap, no document query) so a column reorder
        // inside the same header row is still picked up.
        var SEEDER_LINK_SEL = 'a[href*="seeders"]';
        var cachedSeederTd = null;
        function invalidateSeederColumn() {
            cachedSeederTd = null;
        }
        function columnIndexOf(td) {
            var index = 0;
            var prev = td;
            while ((prev = prev.previousElementSibling) != null) index++;
            return index;
        }
        function findSeederColumnIndex() {
            if (cachedSeederTd && cachedSeederTd.isConnected !== false) {
                return columnIndexOf(cachedSeederTd);
            }
            cachedSeederTd = null;
            // Anchor on the column header link whose href contains "seeders".
            // Must NOT match the pager's seeder link.
            var seederLink = document.querySelector(".lista2t " + SEEDER_LINK_SEL + ":not(#pager_links a)");
            if (!seederLink) return -1;
            var seederTd = seederLink.parentElement;
            while (seederTd && seederTd.tagName !== "TD") {
                seederTd = seederTd.parentElement;
            }
            if (!seederTd) return -1;
            cachedSeederTd = seederTd;
            return columnIndexOf(seederTd);
        }


        // ---- seen / ignore list (issue #18) ----------------------------------
        var seenMap = null;
        function seenLoad() {
            if (!seenMap) seenMap = seenParse(gv(KEYS.seen, {}));
            return seenMap;
        }
        function seenSave() {
            sv(KEYS.seen, seenMap || {});
        }
        function rowSeenId(row) {
            var a = row.querySelector('a[href*="/torrent/"]');
            if (!a) return "";
            var title = a.getAttribute("title") || a.textContent;
            var size = "";
            for (var i = 0; i < row.cells.length; i++) {
                var t = row.cells[i].textContent.trim();
                if (/^\d+(\.\d+)?\s*(B|KB|MB|GB|TB)$/i.test(t)) {
                    size = t;
                    break;
                }
            }
            // no size cell: fall back to the detail path so the row is still addressable
            return seenId(title, size || a.getAttribute("href"));
        }
        function applySeenRow(row, map) {
            var a = row.querySelector('a[href*="/torrent/"]');
            if (!a) return;
            if (!row.querySelector(".rb-seen-ctl")) {
                var cell = a.closest("td") || row.cells[0];
                [["s", "\u{1F441}", "Mark seen"], ["i", "\u2715", "Ignore (hide this release)"]].forEach(function (d) {
                    var b = document.createElement("span");
                    b.className = "rb-seen-ctl";
                    b.setAttribute("data-s", d[0]);
                    b.title = d[2];
                    b.textContent = d[1];
                    cell.appendChild(b);
                });
            }
            var st = seenState(map, rowSeenId(row));
            if (st === "i") row.setAttribute("data-rb-ign", "1");
            else row.removeAttribute("data-rb-ign");
            if (st === "s") row.setAttribute("data-rb-seen", "1");
            else row.removeAttribute("data-rb-seen");
        }
        function applySeen(rows) {
            var map = seenLoad();
            for (var i = 0; i < rows.length; i++) applySeenRow(rows[i], map);
        }
        function applySeenAll() {
            applySeen(document.querySelectorAll(".lista2t > tbody > tr.lista2"));
        }
        document.addEventListener(
            "click",
            function (e) {
                var t = e.target;
                var ctl = t && t.closest && t.closest(".rb-seen-ctl");
                if (!ctl) return;
                var row = ctl.closest("tr.lista2");
                if (!row) return;
                e.preventDefault();
                e.stopPropagation();
                seenToggle(seenLoad(), rowSeenId(row), ctl.getAttribute("data-s"));
                seenSave();
                applySeenAll();
                if (unsafeWindow.__rbhlPanel) unsafeWindow.__rbhlPanel.refreshCounter();
                ensureScrollable();
            },
            true
        );
        function seenClear() {
            seenMap = {};
            seenSave();
            applySeenAll();
        }

        // ---- multi-criteria filters (issue #8) ------------------------------
        // Own attribute (data-rb-filtered) so it composes with hide-below / spam (data-rb-below),
        // ignore (data-rb-ign) and search (inline display): any of them hides the row, and this
        // module never clears the others' marks. Appended rows are filtered on their own
        // (highlightNewRows); only a filter change re-checks every row.
        var FILTER_KEY = "rbhl_filters";
        var FILTER_ATTR = "data-rb-filtered";
        var filterCompiled = null;
        var filterSource = null; // filterEffective() behind filterCompiled
        var filterCats = {}; // category id -> label, collected from rows seen so far
        // compiled EFFECTIVE filters of this page (#25: a category preset / per-tab override, else rbhl_filters)
        function filterGet() {
            if (!filterCompiled) {
                filterSource = filterEffective();
                filterCompiled = filterCompile(filterSource.state);
            }
            return filterCompiled;
        }
        function filterActive() {
            return filterGet().active;
        }
        function filterReadRow(row) {
            // a row's cells don't change after it renders: cache what we read (sort moves rows intact)
            if (row.__rbFilterInfo) return row.__rbFilterInfo;
            var texts = [];
            for (var i = 0; i < row.cells.length; i++) texts.push(row.cells[i].textContent);
            // the title link carries a title attribute; the thumbnail cell's anchor (added before it on
            // appended rows, default thumbnailLink = torrentPageLink) also points at /torrent/ but only
            // wraps an <img>, so never take a link without text as the title source
            var a = row.querySelector('a[href*="/torrent/"][title]');
            if (!a) {
                var links = row.querySelectorAll('a[href*="/torrent/"]');
                for (var j = 0; j < links.length && !a; j++) {
                    if (!links[j].closest(".thumbnail-cell") && links[j].textContent.trim()) a = links[j];
                }
            }
            var img = row.querySelector('img[src*="/cat_new"]');
            var cat = img ? filterCatId(img.getAttribute("src")) : "";
            if (cat && !filterCats[cat]) {
                var link = img.closest("a");
                var seg = link ? (link.getAttribute("href") || "").split("/").filter(Boolean)[0] : "";
                filterCats[cat] = (seg ? seg.charAt(0).toUpperCase() + seg.slice(1) : "Category") + " (" + cat + ")";
            }
            var info = filterRowInfo(texts, a ? a.getAttribute("title") || a.textContent : "", cat);
            if (texts.length) row.__rbFilterInfo = info;
            return info;
        }
        function applyFilters(rows) {
            var c = filterGet();
            for (var i = 0; i < rows.length; i++) {
                var row = rows[i];
                var pass = filterRowPasses(c, filterReadRow(row));
                if (pass) {
                    if (row.hasAttribute(FILTER_ATTR)) row.removeAttribute(FILTER_ATTR);
                } else if (row.getAttribute(FILTER_ATTR) !== "1") row.setAttribute(FILTER_ATTR, "1");
            }
        }
        // a manual filter change (panel edit, reset, saved preset applied). #25: on a page whose
        // category preset is active it is this tab's override for that category (sessionStorage),
        // never the user's own filters; everywhere else it IS the user's own filters (rbhl_filters).
        function filterSetState(obj) {
            var s = filterNormalize(obj);
            var e = filterEffective();
            if (e.source === "global") sv(FILTER_KEY, s);
            else catOverrideSet(e.cat, s);
            filterRefresh();
            return filterCompiled;
        }
        // one-field edit: fn mutates a copy of the filters this page uses NOW, re-resolved rather than
        // the cached ones. Another tab may have turned auto-apply off or unmapped / deleted the preset
        // since this page rendered; building the edit from the stale preset state would then save
        // preset + edit as the user's own filters (rbhl_filters). Returns true when the page's
        // filters had changed under it (the panel then re-renders its fields).
        function filterEditState(fn) {
            var e = filterEffective();
            var stale = !filterSource || filterSource.source !== e.source || filterSource.cat !== e.cat ||
                JSON.stringify(filterNormalize(filterSource.state)) !== JSON.stringify(filterNormalize(e.state));
            var st = filterNormalize(e.state);
            fn(st);
            filterSetState(st);
            return stale;
        }
        // recompute the effective filters and re-check every row (also after a mapping / toggle change)
        function filterRefresh() {
            filterCompiled = null;
            filterGet();
            applyFilters(document.querySelectorAll(".lista2t > tbody > tr.lista2"));
            // a new filter starts a fresh auto-load batch (the page may now be short)
            autoLoadCount = 0;
            ensureScrollable();
            return filterCompiled;
        }

        // ---- saved filter presets (issue #10) --------------------------------
        // Stored under rbhl_presets (pure logic in @@presets). While the stored value is
        // unreadable as a whole (e.g. a future version), writes are refused so it is never
        // silently overwritten; the panel offers "Reset presets" instead. Presets dropped
        // individually (bad fields) are left out of the next write.
        var PRESET_KEY = "rbhl_presets";
        function presetsRead() {
            return presetsLoad(gv(PRESET_KEY, null));
        }
        function presetsWrite(fn) {
            var cur = presetsRead();
            if (cur.error) return { error: "Reset presets first: " + cur.error };
            var r = fn(cur.store);
            if (!r.error) sv(PRESET_KEY, r.store);
            return r;
        }
        function presetApply(id) {
            var p = presetFind(presetsRead().store, id);
            if (!p) return null;
            filterSetState(p.filters);
            return p;
        }

        // ---- per-category default presets (issue #25) -------------------------
        // Mappings under rbhl_catPresets (pure logic in @@catpresets). Auto-apply never writes GM
        // storage: the filters a page uses are computed (filterEffective), in this order:
        //   1. this tab's override for the page's category (sessionStorage, see catPresetSession),
        //   2. the category's mapped preset,
        //   3. the user's own filters (rbhl_filters),
        // where 1 and 2 count only while the category has an active preset (auto-apply on and the
        // mapped preset exists). So turning auto-apply off, or unmapping / deleting the preset, shows
        // the user's own filters again at once, and nothing stored needs repairing. Other tabs and
        // other categories never see a tab's override; it survives appends and reloads in its tab.
        // (Builds of this PR before the redesign parked filters under rbhl_catPresetBase: ignored.)
        var CATPRESET_KEY = "rbhl_catPresets";
        var CATPRESET_SS = "rbhl_catPresetSession";
        var catSessionMem = null; // this tab's session state; sessionStorage may be unavailable
        function catPresetsRead() {
            return catPresetsLoad(gv(CATPRESET_KEY, null));
        }
        function catPresetsWrite(store) {
            sv(CATPRESET_KEY, catPresetsCopy(store));
        }
        function catPresetPageCat() {
            try {
                return catPageCategory(location.pathname, location.search);
            } catch (e) {
                return "";
            }
        }
        function catSessionRead() {
            if (!catSessionMem) {
                try {
                    catSessionMem = catPresetSession(window.sessionStorage.getItem(CATPRESET_SS));
                } catch (e) {
                    catSessionMem = catPresetSession(null);
                }
            }
            return catSessionMem;
        }
        function catSessionWrite() {
            try {
                window.sessionStorage.setItem(CATPRESET_SS, JSON.stringify(catSessionRead()));
            } catch (e) {}
        }
        function catOverrideSet(cat, filters) {
            var ss = catSessionRead();
            if (filters) ss.of[cat] = filterNormalize(filters);
            else delete ss.of[cat];
            catSessionWrite();
        }
        // { state, source: "global" | "preset" | "override", cat, preset } for this page. Never throws.
        function filterEffective() {
            var cat = catPresetPageCat();
            var p = null;
            try {
                p = cat ? catPresetResolve(catPresetsRead().store, cat, presetsRead().store) : null;
            } catch (e) {
                p = null;
            }
            if (p) {
                var ov = catSessionRead().of[cat];
                if (ov) return { state: ov, source: "override", cat: cat, preset: p };
                return { state: p.filters, source: "preset", cat: cat, preset: p };
            }
            return { state: gv(FILTER_KEY, null), source: "global", cat: cat, preset: null };
        }
        // for the panel's note: null on pages without an active category preset
        function catPresetApplied() {
            filterGet();
            var e = filterSource;
            if (!e || e.source === "global") return null;
            return { cat: e.cat, label: catPresetLabel(e.cat), id: e.preset.id, name: e.preset.name, overridden: e.source === "override" };
        }
        // "undo" the auto-applied preset: the user's own filters on this category for the rest of the tab session
        function catPresetUndo() {
            var e = filterEffective();
            if (e.source === "global") return false;
            catOverrideSet(e.cat, filterNormalize(gv(FILTER_KEY, null)));
            filterRefresh();
            return true;
        }
        // "use preset again": drop this tab's override for the category
        function catPresetReuse() {
            var e = filterEffective();
            if (e.source !== "override") return false;
            catOverrideSet(e.cat, null);
            filterRefresh();
            return true;
        }

        // ---- main pass -------------------------------------------------------
        // Every row this module touches is tagged OWNED_ATTR so the stale-clear
        // step below only ever undoes the highlighter's own work (#7). If a
        // row's inline background was ever painted by us it also carries
        // INLINE_BG_ATTR, and only then is the inline style removed.
        var OWNED_ATTR = "data-rb-owned";
        var INLINE_BG_ATTR = "data-rb-inline-bg";
        var passQueued = false;
        // Incremental passes: rows added since the last pass are highlighted on their own, using
        // what the last full pass computed (column, settings, max seeders). Anything that could
        // change already-tagged rows (settings, header/column, a new or removed max with a tiered
        // palette) falls back to a full pass.
        var pendingRows = [];
        var needFullPass = true;
        var last = null; // { key, col, max, maxRow } from the last full pass
        function settingsSnapshot() {
            var o = {
                enabled: settings.enabled,
                threshold: settings.threshold,
                hideBelow: settings.hideBelow,
                color: settings.color,
                palette: settings.palette,
                spamEnabled: settings.spamEnabled,
                spamHide: settings.spamHide,
                spamThreshold: settings.spamThreshold,
                spamKeywords: parseSpamKeywords(settings.spamKeywords),
            };
            o.key = [o.enabled, o.threshold, o.hideBelow, o.color, o.palette, o.spamEnabled, o.spamHide, o.spamThreshold, o.spamKeywords.join(",")].join("|");
            return o;
        }
        function rowSeeders(row, col) {
            var c = row.cells[col];
            return c ? parseInt(c.textContent.trim(), 10) : NaN;
        }
        // ---- anti-spam row reading (#22) ---------------------------------------
        // Size is the column left of seeders, leechers the one right of it, uploader the last cell
        // (true for both the stock layout and the enhancer's extra Thumbnails / ML DL columns).
        var SPAM_BADGE_CLASS = "rb-spam-badge";
        var SPAM_ATTR = "data-rb-spam";
        function rowSpamInfo(row, col) {
            var cells = row.cells;
            var a = row.querySelector('a[href*="/torrent/"]');
            var sizeText = cells[col - 1] ? cells[col - 1].textContent : "";
            if (isNaN(parseSizeBytes(sizeText))) {
                for (var i = 0; i < cells.length; i++) {
                    if (/^\s*[\d.,]+\s*[KMGT]?i?B\s*$/i.test(cells[i].textContent)) {
                        sizeText = cells[i].textContent;
                        break;
                    }
                }
            }
            var hint = "";
            row.querySelectorAll('a[href*="categor"], a[href^="/"]:not([href*="/torrent/"]), img[src*="cat_new"]').forEach(function (el) {
                hint += " " + (el.getAttribute("href") || el.getAttribute("src") || "") + " " + (el.tagName === "A" ? el.textContent : "");
            });
            var catCode = /category=(\d+)/.exec(hint);
            if (catCode) hint += " cat_new" + catCode[1];
            var lastCell = cells[cells.length - 1];
            return {
                title: a ? a.getAttribute("title") || a.textContent : "",
                size: parseSizeBytes(sizeText),
                seeders: rowSeeders(row, col),
                leechers: cells[col + 1] ? parseInt(cells[col + 1].textContent.trim(), 10) : NaN,
                kind: spamCategoryKind(hint),
                uploader: lastCell && lastCell !== cells[col] ? lastCell.textContent : "",
            };
        }
        // returns the spam score (0 when scoring is off); adds the badge to the title cell
        function tagSpam(row, col, s) {
            if (!s.spamEnabled) return 0;
            var r = spamScore(rowSpamInfo(row, col), { keywords: s.spamKeywords });
            if (r.score < Math.min(RB_SPAM_BADGE_MIN, s.spamThreshold)) return r.score;
            var a = row.querySelector('a[href*="/torrent/"]');
            var host = a ? a.parentElement : row.cells[1] || row.cells[0];
            if (!host) return r.score;
            // idempotent: rows re-tagged after a move (e.g. client-side sort) keep a single badge
            row.querySelectorAll("." + SPAM_BADGE_CLASS).forEach(function (b) {
                b.remove();
            });
            var badge = document.createElement("span");
            badge.className = SPAM_BADGE_CLASS;
            if (r.score >= s.spamThreshold) badge.setAttribute("data-rb-spam-high", "1");
            badge.textContent = "\u26a0 " + r.score;
            badge.title =
                "Suspicion score " + r.score + "/100 (hide threshold " + s.spamThreshold + ")\n- " + r.reasons.join("\n- ") +
                "\nLocal heuristics only: legitimate uploads can be flagged too.";
            host.appendChild(badge);
            row.setAttribute(OWNED_ATTR, "1");
            row.setAttribute(SPAM_ATTR, String(r.score));
            return r.score;
        }
        // returns 1 if highlighted, -1 if hidden, 0 if untouched
        function tagRow(row, col, s, maxSeeders) {
            var cell = row.cells[col];
            if (!cell) return 0;
            var spam = tagSpam(row, col, s);
            if (s.spamHide && spam >= s.spamThreshold) {
                // same hide mechanism as hideBelow: [data-rb-below] is display:none + counted as hidden
                row.setAttribute(OWNED_ATTR, "1");
                row.setAttribute("data-rb-below", "1");
                return -1;
            }
            var n = parseInt(cell.textContent.trim(), 10);
            var meets = !isNaN(n) && n >= s.threshold;
            if (meets) {
                row.setAttribute(OWNED_ATTR, "1");
                row.setAttribute("data-rb-hl", "1");
                var rc = getHighlightColor(n, s.threshold, maxSeeders, s.color, s.palette);
                row.style.backgroundColor = rc.bg;
                row.style.color = rc.fg;
                row.setAttribute(INLINE_BG_ATTR, "1");
                return 1;
            } else if (s.hideBelow) {
                row.setAttribute(OWNED_ATTR, "1");
                row.setAttribute("data-rb-below", "1");
                return -1;
            }
            return 0;
        }
        function clearStaleHighlights() {
            var owned = document.querySelectorAll("tr[" + OWNED_ATTR + "]");
            owned.forEach(function (r) {
                r.removeAttribute("data-rb-hl");
                r.removeAttribute("data-rb-below");
                r.removeAttribute(SPAM_ATTR);
                r.removeAttribute(OWNED_ATTR);
            });
            document.querySelectorAll("." + SPAM_BADGE_CLASS).forEach(function (b) {
                b.remove();
            });
            var painted = document.querySelectorAll("[" + INLINE_BG_ATTR + "]");
            painted.forEach(function (el) {
                el.style.removeProperty("background-color");
                el.style.removeProperty("background");
                el.style.removeProperty("color");
                el.removeAttribute(INLINE_BG_ATTR);
            });
        }
        function highlightTorrents() {
            passQueued = false;
            needFullPass = false;
            pendingRows = [];
            last = null;
            ensureStyle();

            // (#7) Make every pass idempotent: undo everything the previous pass
            // set (attributes + any marked inline background) before re-tagging
            // from current settings, so lowering/raising the threshold or
            // toggling hideBelow un-highlights rows that no longer qualify.
            clearStaleHighlights();

            var rows = document.querySelectorAll(".lista2t > tbody > tr.lista2");
            if (!rows.length) return;
            applySeen(rows);
            applyFilters(rows);

            // Master switch off -> nothing more to do; stale state is cleared.
            if (!settings.enabled) {
                if (filterActive()) ensureScrollable();
                return;
            }

            var col = findSeederColumnIndex();
            if (col === -1) {
                if (DEBUG) console.warn("[RBHighlighter] seeder column not found");
                return;
            }

            var s = settingsSnapshot();
            var hl = 0;
            var hidden = 0;
            var maxSeeders = s.threshold;
            var maxRow = null;
            rows.forEach(function (r) {
                var v = rowSeeders(r, col);
                if (v > maxSeeders) {
                    maxSeeders = v;
                    maxRow = r;
                }
            });

            rows.forEach(function (row) {
                var t = tagRow(row, col, s, maxSeeders);
                if (t > 0) hl++;
                else if (t < 0) hidden++;
            });
            last = { key: s.key, col: col, td: cachedSeederTd, max: maxSeeders, maxRow: maxRow };

            if (DEBUG) console.log("[RBHighlighter]", hl, "highlighted /", hidden, "hidden /", rows.length, "rows");

            // After every pass, check whether we've filtered enough rows that
            // InfiniteScroll has nothing to scroll into. If so, kick it.
            ensureScrollable();
        }

        // Highlight only `rows` (just added). Falls back to a full pass whenever the result could
        // differ from what a full pass would produce for the already-tagged rows.
        function highlightNewRows(rows) {
            passQueued = false;
            pendingRows = [];
            ensureStyle();
            var live = rows.filter(function (r) { return r.isConnected && r.matches(".lista2t > tbody > tr.lista2"); });
            applySeen(live);
            applyFilters(live);
            if (!settings.enabled) {
                // a full pass leaves rows untagged too
                if (filterActive()) ensureScrollable();
                return;
            }
            var s = settingsSnapshot();
            var col = findSeederColumnIndex();
            if (!last || last.key !== s.key || last.col !== col || last.td !== cachedSeederTd) return highlightTorrents();
            rows = rows.filter(function (r) {
                return r.isConnected && r.matches(".lista2t > tbody > tr.lista2");
            });
            if (!rows.length) return;
            var maxSeeders = last.max;
            var maxRow = last.maxRow;
            for (var i = 0; i < rows.length; i++) {
                var v = rowSeeders(rows[i], col);
                if (v > maxSeeders) {
                    maxSeeders = v;
                    maxRow = rows[i];
                }
            }
            if (s.palette !== "single") {
                // tiers are relative to the page's max: a new max (or the old max row gone) recolours every row
                if (maxSeeders !== last.max || (last.maxRow && !last.maxRow.isConnected)) return highlightTorrents();
            } else {
                last.max = maxSeeders;
                last.maxRow = maxRow;
            }
            var hl = 0;
            var hidden = 0;
            for (var j = 0; j < rows.length; j++) {
                var t = tagRow(rows[j], col, s, last.max);
                if (t > 0) hl++;
                else if (t < 0) hidden++;
            }
            if (DEBUG) console.log("[RBHighlighter] +", hl, "highlighted / +", hidden, "hidden / +", rows.length, "rows");
            ensureScrollable();
        }

        function runPass() {
            if (needFullPass || !last) highlightTorrents();
            else highlightNewRows(pendingRows);
            // one count refresh per pass (= per appended batch / sort / page swap), coalesced to a frame
            var panelApi = unsafeWindow.__rbhlPanel;
            if (panelApi && panelApi.scheduleRefresh) panelApi.scheduleRefresh();
        }

        // ---- auto-scroll assist ---------------------------------------------
        // When hideBelow=true filters out enough rows that the page is shorter
        // than the viewport (or the user has already scrolled past the new
        // bottom), no scroll events fire and InfiniteScroll never advances.
        // Detect that case and call infScroll.loadNextPage() directly.
        //
        // ensureScrollable() is re-checked after every highlight pass, when the
        // infinite-scroll block announces window.__infScroll ("rb:infscroll-ready"),
        // on the instance's request/load/append/last/error events, on resize, and
        // when settings are applied from the modal. A bail for a transient reason
        // (instance busy, min interval) schedules ONE retry instead of giving up.
        //
        // Runaway cap: after AUTO_LOAD_MAX consecutive auto-loads that left the
        // page still not scrollable, stop and show a "Load more" status row with
        // a hidden-row count. The counter resets on user scroll, on clicking any
        // Load more link, when the page becomes scrollable, and on settings apply.
        // (rbhl_autoLoadMax is an undocumented GM override, used by the tests.)
        var AUTO_LOAD_MAX = (function () {
            var n = parseInt(gv("rbhl_autoLoadMax", 8), 10);
            return n > 0 ? n : 8;
        })();
        var AUTO_LOAD_MIN_INTERVAL_MS = 750;
        var CAP_CLASS = "rb-autoload-capped";
        var autoLoadCount = 0;
        var lastLoadStart = 0;
        var ensureTimer = null;
        var hookedInf = null;

        function scheduleEnsure(delay) {
            if (ensureTimer) return;
            ensureTimer = setTimeout(function () {
                ensureTimer = null;
                ensureScrollable();
            }, Math.max(0, delay || 0));
        }

        function hookInfScroll(inf) {
            if (!inf || hookedInf === inf || typeof inf.on !== "function") return;
            hookedInf = inf;
            // any page request (scroll-driven, manual or ours) starts the min interval
            inf.on("request", function () { lastLoadStart = Date.now(); });
            inf.on("load", function () { scheduleEnsure(AUTO_LOAD_MIN_INTERVAL_MS); });
            inf.on("append", function () { scheduleEnsure(0); });
            inf.on("last", function () { removeCapNotice(); scheduleEnsure(0); });
            inf.on("error", function () { scheduleEnsure(0); });
        }

        function removeCapNotice() {
            var el = document.querySelector("." + CAP_CLASS);
            if (el) el.remove();
        }

        function showCapNotice(inf) {
            var total = document.querySelectorAll(".lista2t > tbody > tr.lista2").length;
            var hidden = document.querySelectorAll(
                '.lista2t > tbody > tr.lista2[data-rb-below="1"], .lista2t > tbody > tr.lista2[data-rb-filtered="1"]'
            ).length;
            var on = settings.enabled;
            var label =
                hidden + " of " + total + " rows hidden " +
                (on && settings.hideBelow
                    ? "below " + settings.threshold + " seeders"
                    : on && settings.spamHide
                      ? "as likely spam"
                      : "by filters") + " — ";
            var div = document.querySelector("." + CAP_CLASS);
            if (!div) {
                // an error/empty-page "Load more" is already offered: don't add a second one
                if (document.querySelector(".rb-load-more")) return;
                var anchor = inf.element || document.querySelector(".lista2t");
                if (!anchor) return;
                div = document.createElement("div");
                div.className = "rb-load-more " + CAP_CLASS;
                div.style.textAlign = "center";
                div.style.padding = "8px";
                var span = document.createElement("span");
                span.className = "rb-autoload-count";
                var link = document.createElement("a");
                link.href = "#";
                link.textContent = "Load more";
                link.addEventListener("click", function (e) {
                    e.preventDefault();
                    autoLoadCount = 0;
                    div.remove();
                    if (document.querySelector(".rb-end-of-results")) return;
                    inf.canLoad = true;
                    try {
                        inf.loadNextPage();
                    } catch (err) {
                        if (DEBUG) console.warn("[RBHighlighter] loadNextPage threw:", err);
                    }
                });
                div.appendChild(span);
                div.appendChild(link);
                anchor.insertAdjacentElement("afterend", div);
            }
            div.querySelector(".rb-autoload-count").textContent = label;
        }

        function ensureScrollable() {
            var hiding = (settings.enabled && (settings.hideBelow || settings.spamHide)) || filterActive();
            if (!settings.autoScrollAssist || !hiding) {
                removeCapNotice();
                return;
            }
            var inf = unsafeWindow.__infScroll;
            // infinite scrolling disabled / not set up yet: "rb:infscroll-ready" re-calls us
            if (!inf) return;
            hookInfScroll(inf);
            // last page reached (or a failed / empty page stopped loading)
            if (inf.canLoad === false || document.querySelector(".rb-end-of-results")) {
                removeCapNotice();
                return;
            }
            // Don't pile loads on top of each other; retry once it settles.
            if (inf.isLoading) {
                scheduleEnsure(AUTO_LOAD_MIN_INTERVAL_MS);
                return;
            }
            var wait = AUTO_LOAD_MIN_INTERVAL_MS - (Date.now() - lastLoadStart);
            if (wait > 0) {
                scheduleEnsure(wait);
                return;
            }

            var viewportH = window.innerHeight || document.documentElement.clientHeight;
            var contentH = document.documentElement.scrollHeight;
            var scrollY = window.scrollY || window.pageYOffset || 0;
            var threshold =
                (inf.options && typeof inf.options.scrollThreshold === "number"
                    ? inf.options.scrollThreshold
                    : 600);

            var pageNotFillingViewport = contentH <= viewportH + 100;
            var atBottom = scrollY + viewportH >= contentH - threshold;
            // Same trigger InfiniteScroll uses on scroll: the results table's bottom
            // is within scrollThreshold of the viewport bottom. With every row hidden
            // the page may still scroll (header/sidebar/footer), but nothing new
            // would appear until the user happens to scroll, so load anyway.
            var tableEl = inf.element && inf.element.getBoundingClientRect ? inf.element : null;
            var tableNearBottom = tableEl ? tableEl.getBoundingClientRect().bottom - viewportH <= threshold : false;

            if (!pageNotFillingViewport && !atBottom && !tableNearBottom) {
                // the page scrolls again: this batch is done
                autoLoadCount = 0;
                removeCapNotice();
                return;
            }
            if (autoLoadCount >= AUTO_LOAD_MAX) {
                showCapNotice(inf);
                return;
            }
            lastLoadStart = Date.now();
            autoLoadCount++;
            removeCapNotice();
            if (DEBUG)
                console.log(
                    "[RBHighlighter] ensureScrollable: load #" + autoLoadCount,
                    { contentH: contentH, viewportH: viewportH, atBottom: atBottom, tableNearBottom: tableNearBottom }
                );
            try {
                if (typeof inf.loadNextPage === "function") inf.loadNextPage();
            } catch (e) {
                if (DEBUG) console.warn("[RBHighlighter] loadNextPage threw:", e);
            }
        }

        // Reset the runaway counter whenever the user actually scrolls — this
        // is how we tell apart "page still wants more" (auto-load) vs "user is
        // engaged and we should let normal scroll-driven loading resume."
        var userScrollHandler = function () { autoLoadCount = 0; };
        window.addEventListener("scroll", userScrollHandler, { passive: true });
        // any "Load more" click (ours or the infinite-scroll block's) starts a new batch
        document.addEventListener(
            "click",
            function (e) {
                var t = e.target;
                if (t && t.closest && t.closest(".rb-load-more")) autoLoadCount = 0;
            },
            true
        );
        window.addEventListener("rb:infscroll-ready", function () { scheduleEnsure(0); });
        window.addEventListener("resize", function () { scheduleEnsure(200); });

        // newRows: rows to add to the next (incremental) pass; no argument = full pass
        function schedulePass(newRows) {
            if (newRows) pendingRows.push.apply(pendingRows, newRows);
            else needFullPass = true;
            if (passQueued) return;
            passQueued = true;
            // Coalesce mutation bursts (infinite scroll appends ~25 rows in one
            // tick) into a single pass on the next animation frame.
            if (typeof window.requestAnimationFrame === "function") {
                window.requestAnimationFrame(runPass);
            } else {
                setTimeout(runPass, 100);
            }
        }

        // ---- single MutationObserver (#4) -----------------------------------
        // Added rows go to an incremental pass (highlightNewRows); see "Incremental passes" above.
        // Replaces the v5-era setInterval polling. One observer on document.body
        // (childList + subtree) re-runs the pass only when tr.lista2 rows are
        // added (infinite-scroll appends, SPA page swaps, late table render).
        // Our own pass only flips attributes, so it never re-triggers itself.
        var observer = null;
        function nodeHasTorrentRow(node) {
            if (!node || node.nodeType !== 1) return false;
            if (node.matches && node.matches("tr.lista2")) return true;
            return !!(node.querySelector && node.querySelector("tr.lista2"));
        }
        // the tr.lista2 rows added by these mutations
        function addedRows(mutations) {
            var out = [];
            for (var i = 0; i < mutations.length; i++) {
                var added = mutations[i].addedNodes;
                for (var j = 0; j < added.length; j++) {
                    var node = added[j];
                    if (!nodeHasTorrentRow(node)) continue;
                    if (node.matches("tr.lista2")) out.push(node);
                    else out.push.apply(out, node.querySelectorAll("tr.lista2"));
                }
            }
            return out;
        }
        function nodeHasSeederHeader(node) {
            if (!node || node.nodeType !== 1) return false;
            if (cachedSeederTd && (node === cachedSeederTd || (node.contains && node.contains(cachedSeederTd)))) return true;
            if (node.matches && node.matches(SEEDER_LINK_SEL)) return true;
            return !!(node.querySelector && node.querySelector(SEEDER_LINK_SEL));
        }
        // True when the header (seeders link / cached cell) was added or
        // removed, i.e. the cached column index may be stale.
        function mutationsTouchHeader(mutations) {
            for (var i = 0; i < mutations.length; i++) {
                var lists = [mutations[i].addedNodes, mutations[i].removedNodes];
                for (var k = 0; k < lists.length; k++) {
                    var nodes = lists[k];
                    if (!nodes) continue;
                    for (var j = 0; j < nodes.length; j++) {
                        if (nodeHasSeederHeader(nodes[j])) return true;
                    }
                }
            }
            return false;
        }
        function attachObserver() {
            if (observer || !document.body) return !!observer;
            observer = new MutationObserver(function (mutations) {
                var headerChanged = mutationsTouchHeader(mutations);
                // header markup came or went (every infinite-scroll append brings, then drops, a
                // header row): re-find the column; the pass goes full only if it really moved
                if (headerChanged) invalidateSeederColumn();
                var rows = addedRows(mutations);
                if (headerChanged || rows.length) schedulePass(rows);
            });
            observer.observe(document.body, { childList: true, subtree: true });
            return true;
        }

        // Bounded bootstrap retry: if the results table isn't in the DOM yet,
        // try a few more passes (max 20 x 250ms = 5s), then stop. The observer
        // covers anything that renders later.
        var BOOT_RETRY_MAX = 20;
        var BOOT_RETRY_MS = 250;
        function bootRetry(tries) {
            if (document.querySelector(".lista2t > tbody > tr.lista2")) {
                schedulePass();
                return;
            }
            if (tries >= BOOT_RETRY_MAX) return;
            setTimeout(function () { bootRetry(tries + 1); }, BOOT_RETRY_MS);
        }

        function bootstrap() {
            ensureStyle();
            attachObserver();
            highlightTorrents();
            if (!document.querySelector(".lista2t > tbody > tr.lista2")) bootRetry(0);
            // Client-side navigation without new rows (rare): re-run on history
            // events instead of polling location.href.
            var onNav = function () {
                invalidateSeederColumn();
                schedulePass();
            };
            window.addEventListener("popstate", onNav);
            window.addEventListener("hashchange", onNav);
        }

        // Expose a tiny handle so the floating modal can apply settings live.
        unsafeWindow.__rbhl = {
            settings: settings,
            apply: function () {
                // settings changed (e.g. hideBelow / threshold): start a fresh auto-load batch
                autoLoadCount = 0;
                ensureStyle();
                highlightTorrents();
            },
            reHighlight: highlightTorrents,
            getMax: function () {
                return last ? last.max : settings.threshold;
            },
            // modal lives in a separate IIFE: expose the legend maths through the API
            legendEntries: tierLegendEntries,
            seen: {
                count: function () { return seenCount(seenLoad()); },
                clear: seenClear,
            },
            // multi-criteria filters (#8); presets (#10) can store/restore get() snapshots
            filters: {
                get: function () { return filterNormalize(filterGet().state); },
                set: filterSetState,
                edit: filterEditState,
                defaults: filterDefaults,
                errors: function () { return filterGet().errors; },
                active: filterActive,
                // [{ id, label }] for every category seen on the page or currently hidden
                categories: function () {
                    var ids = Object.keys(filterCats);
                    filterGet().state.hideCats.forEach(function (c) {
                        if (ids.indexOf(c) === -1) ids.push(c);
                    });
                    ids.sort(function (a, b) { return a - b; });
                    return ids.map(function (id) { return { id: id, label: filterCats[id] || "Category (" + id + ")" }; });
                },
            },
            // saved filter presets (#10). list() -> [{ id, name, filters, created }] (copies)
            presets: {
                list: function () { return presetsRead().store.presets.map(function (p) { return JSON.parse(JSON.stringify(p)); }); },
                status: function () { var r = presetsRead(); return { skipped: r.skipped, error: r.error }; },
                save: function (name) {
                    return presetsWrite(function (s) { return presetAdd(s, name, filterGet().state, Date.now()); });
                },
                rename: function (id, name) { return presetsWrite(function (s) { return presetRename(s, id, name); }); },
                remove: function (id) {
                    var r = presetsWrite(function (s) { return presetDelete(s, id); });
                    // #25: a deleted preset takes its category mappings with it
                    if (!r.error && catPresetsHasAny(catPresetsRead().store)) catPresetsWrite(catPresetsPrune(catPresetsRead().store, r.store.presets.map(function (p) { return p.id; })));
                    if (!r.error) filterRefresh(); // a deleted category preset stops applying at once
                    return r;
                },
                apply: presetApply,
                matching: function () { return presetMatching(presetsRead().store, filterGet().state); },
                reset: function () {
                    sv(PRESET_KEY, presetsEmpty());
                    if (catPresetsHasAny(catPresetsRead().store)) catPresetsWrite(catPresetsPrune(catPresetsRead().store, []));
                    filterRefresh();
                },
            },
            // per-category default presets (#25)
            catPresets: {
                categories: function () { return RB_CATPRESET_CATS.map(function (c) { return { id: c.id, label: c.label }; }); },
                pageCategory: catPresetPageCat,
                // { auto, autoOn, map: { cat: presetId } } with mappings to missing presets dropped
                get: function () {
                    var st = catPresetsPrune(catPresetsRead().store, presetsRead().store.presets.map(function (p) { return p.id; }));
                    return { auto: st.auto, autoOn: catPresetsAutoOn(st), map: st.map };
                },
                set: function (cat, presetId) {
                    if (presetId && !presetFind(presetsRead().store, presetId)) return { error: "Preset not found" };
                    catPresetsWrite(catPresetsSet(catPresetsRead().store, cat, presetId || ""));
                    filterRefresh();
                    return { error: "" };
                },
                setAuto: function (on) {
                    catPresetsWrite(catPresetsSetAuto(catPresetsRead().store, on));
                    filterRefresh();
                },
                // labels of the categories `presetId` is the default for ("Movies", "TV" ...)
                labelsFor: function (presetId) {
                    return catPresetsFor(catPresetsRead().store, presetId).map(catPresetLabel);
                },
                // { cat, label, id, name, overridden } while this page's category preset is active, else null
                applied: catPresetApplied,
                undo: catPresetUndo,
                reuse: catPresetReuse,
                // re-read mappings / presets after a change: the page's filters follow at once
                refresh: filterRefresh,
            },
        };

        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
        } else {
            bootstrap();
        }
    })();

    // =========================================================================
    // RBSort: client-side column sort (#9).
    //
    // A small ▲/▼ toggle is added next to each sortable header (File, Added,
    // Size, S., L.). Clicking it sorts the loaded tr.lista2 rows in place,
    // without navigating; the server's own sort link in the header is left
    // untouched, so it still works when clicked on purpose. The header row
    // and every enhancer-injected cell move with their row. When infinite
    // scroll (or anything else) adds rows, the active sort is re-applied.
    // =========================================================================
    (function RBSort() {
        "use strict";

        // @@sort-begin
        var SIZE_UNITS = { B: 0, KB: 1, KIB: 1, MB: 2, MIB: 2, GB: 3, GIB: 3, TB: 4, TIB: 4, PB: 5, PIB: 5 };
        // "1.5 GB" -> 1610612736. NaN when the text has no size.
        function parseSizeBytes(text) {
            var m = /(\d+(?:[.,]\d+)?)\s*([KMGTP]?I?B)\b/i.exec(String(text || ""));
            if (!m) return NaN;
            var unit = SIZE_UNITS[m[2].toUpperCase()];
            if (unit === undefined) return NaN;
            return parseFloat(m[1].replace(",", ".")) * Math.pow(1024, unit);
        }
        // "2026-12-06 14:41:20" (possibly followed by "5 hours ago") -> epoch ms. NaN when absent.
        function parseAddedTime(text) {
            var m = /(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(String(text || ""));
            if (!m) return NaN;
            return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
        }
        function parseCount(text) {
            var m = /\d[\d,]*/.exec(String(text || ""));
            return m ? parseInt(m[0].replace(/,/g, ""), 10) : NaN;
        }
        // Sortable columns, keyed by the header cell's trimmed text.
        var SORT_COLUMNS = {
            File: { kind: "title", defaultDir: "asc" },
            Added: { kind: "date", defaultDir: "desc" },
            Size: { kind: "size", defaultDir: "desc" },
            "S.": { kind: "seeders", defaultDir: "desc" },
            "L.": { kind: "leechers", defaultDir: "desc" },
        };
        function sortKey(kind, text) {
            if (kind === "size") return parseSizeBytes(text);
            if (kind === "date") return parseAddedTime(text);
            if (kind === "seeders" || kind === "leechers") return parseCount(text);
            return String(text || "").trim();
        }
        var collator = typeof Intl !== "undefined" ? new Intl.Collator(undefined, { numeric: true, sensitivity: "base" }) : null;
        // Compares two keys of the same kind. Missing values (NaN / "") always sort last.
        function compareSortKeys(a, b, dir) {
            var aMiss = typeof a === "number" ? isNaN(a) : !a;
            var bMiss = typeof b === "number" ? isNaN(b) : !b;
            if (aMiss || bMiss) return aMiss === bMiss ? 0 : aMiss ? 1 : -1;
            var c;
            if (typeof a === "number") c = a < b ? -1 : a > b ? 1 : 0;
            else c = collator ? collator.compare(a, b) : a < b ? -1 : a > b ? 1 : 0;
            return dir === "desc" ? -c : c;
        }
        // Stable sort of items [{ key, index }] by key then original index.
        function sortEntries(entries, dir) {
            return entries.slice().sort(function (x, y) {
                return compareSortKeys(x.key, y.key, dir) || x.index - y.index;
            });
        }
        // @@sort-end

        var ROW_SEL = ".lista2t > tbody > tr.lista2";
        var BTN_CLASS = "rb-sort-btn";
        var state = null; // { label, dir }
        var sorting = false;
        var resortQueued = false;
        var observer = null;

        function ensureStyle() {
            if (document.getElementById("rb-sort-style")) return;
            var st = document.createElement("style");
            st.id = "rb-sort-style";
            st.textContent =
                "." + BTN_CLASS + " { cursor: pointer; margin-left: 3px; opacity: .55; text-decoration: none !important; font-size: 10px; user-select: none; }\n" +
                "." + BTN_CLASS + "::after { content: attr(data-glyph); }\n" +
                "." + BTN_CLASS + ":hover, ." + BTN_CLASS + '[data-rb-sort-active="1"] { opacity: 1; }';
            (document.head || document.documentElement).appendChild(st);
        }

        function headerLabel(td) {
            return (td.textContent || "").replace(/[▲▼⇅]/g, "").trim();
        }

        // Header cells of the first results table, as { label, td }.
        function sortableHeaders() {
            var table = document.querySelector("table.lista2t");
            if (!table) return [];
            var out = [];
            table.querySelectorAll("tr > td.header6").forEach(function (td) {
                var label = headerLabel(td);
                if (Object.prototype.hasOwnProperty.call(SORT_COLUMNS, label)) out.push({ label: label, td: td });
            });
            return out;
        }

        function cellIndex(td) {
            var i = 0;
            while ((td = td.previousElementSibling)) i++;
            return i;
        }

        function updateIndicators() {
            document.querySelectorAll("." + BTN_CLASS).forEach(function (btn) {
                var on = !!state && btn.getAttribute("data-rb-sort") === state.label;
                btn.setAttribute("data-rb-sort-active", on ? "1" : "0");
                // glyph via CSS ::after so header textContent stays unchanged (getColumnIndex matches on it)
                btn.setAttribute("data-glyph", on ? (state.dir === "asc" ? "▲" : "▼") : "⇅");
                btn.title = on
                    ? "Sorted " + (state.dir === "asc" ? "ascending" : "descending") + " on this page (click to reverse)"
                    : "Sort loaded rows on this page (no reload)";
            });
        }

        function addButtons() {
            sortableHeaders().forEach(function (h) {
                if (h.td.querySelector("." + BTN_CLASS)) return;
                var btn = document.createElement("a");
                btn.href = "#";
                btn.className = BTN_CLASS;
                btn.setAttribute("data-rb-sort", h.label);
                h.td.appendChild(btn);
            });
            updateIndicators();
        }

        function applySort() {
            if (!state) return;
            var header = sortableHeaders().filter(function (h) {
                return h.label === state.label;
            })[0];
            if (!header) return;
            var col = cellIndex(header.td);
            var kind = SORT_COLUMNS[state.label].kind;
            var byBody = new Map();
            document.querySelectorAll(ROW_SEL).forEach(function (row) {
                var list = byBody.get(row.parentNode);
                if (!list) byBody.set(row.parentNode, (list = []));
                var cell = row.cells[col];
                var text = cell ? (kind === "title" ? (cell.querySelector("a[title]") || cell).textContent : cell.textContent) : "";
                list.push({ row: row, key: sortKey(kind, text), index: list.length });
            });
            sorting = true;
            try {
                byBody.forEach(function (entries, tbody) {
                    var sorted = sortEntries(entries, state.dir);
                    var changed = sorted.some(function (e, i) {
                        return e !== entries[i];
                    });
                    if (!changed) return;
                    var anchor = entries[0].row.previousSibling; // the header row (stays put)
                    var frag = document.createDocumentFragment();
                    sorted.forEach(function (e) {
                        frag.appendChild(e.row);
                    });
                    tbody.insertBefore(frag, anchor ? anchor.nextSibling : tbody.firstChild);
                });
            } finally {
                if (observer) observer.takeRecords(); // our own moves are not "new rows"
                sorting = false;
            }
        }

        function onClick(e) {
            var btn = e.target && e.target.closest ? e.target.closest("." + BTN_CLASS) : null;
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();
            var label = btn.getAttribute("data-rb-sort");
            if (state && state.label === label) state.dir = state.dir === "asc" ? "desc" : "asc";
            else state = { label: label, dir: SORT_COLUMNS[label].defaultDir };
            updateIndicators();
            applySort();
        }

        function scheduleResort() {
            if (resortQueued) return;
            resortQueued = true;
            setTimeout(function () {
                resortQueued = false;
                addButtons();
                applySort();
            }, 0);
        }

        function bootstrap() {
            ensureStyle();
            addButtons();
            document.addEventListener("click", onClick, true);
            if (!document.body) return;
            observer = new MutationObserver(function (mutations) {
                if (sorting) return;
                for (var i = 0; i < mutations.length; i++) {
                    var added = mutations[i].addedNodes;
                    for (var j = 0; j < added.length; j++) {
                        var n = added[j];
                        if (n.nodeType !== 1) continue;
                        if (n.matches("tr.lista2, td.header6") || (n.firstElementChild && n.querySelector("tr.lista2, td.header6"))) {
                            scheduleResort();
                            return;
                        }
                    }
                }
            });
            observer.observe(document.body, { childList: true, subtree: true });
        }

        unsafeWindow.__rbsort = {
            get state() {
                return state ? { label: state.label, dir: state.dir } : null;
            },
            sortBy: function (label, dir) {
                if (!Object.prototype.hasOwnProperty.call(SORT_COLUMNS, label)) return;
                state = { label: label, dir: dir === "asc" ? "asc" : "desc" };
                updateIndicators();
                applySort();
            },
        };

        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
        } else {
            bootstrap();
        }
    })();

    // =========================================================================
    // RBSettingsPanel v2: floating button + Shadow-DOM modal.
    //
    // RARBG's stylesheet is aggressive (it styles things like input, button,
    // .modal globally), so the modal lives entirely inside an open Shadow Root
    // attached to a host <div>. The host uses a high z-index to clear RARBG's
    // own overlays.
    //
    // v2 redesign (closes the FAB-click-broken bug):
    //   - All interactive elements carry data-action / data-key attributes.
    //   - A SINGLE delegated `click` listener on the shadow root dispatches by
    //     action. (The previous version bound multiple inline listeners; for
    //     reasons that resisted clean diagnosis on the live mirror, the FAB's
    //     own listener was not firing on first load. Delegation sidesteps the
    //     problem entirely — one listener on a stable node.)
    //   - Bigger, higher-contrast × close button.
    //   - Live counter showing "X highlighted · Y hidden / N total".
    //   - Exposes unsafeWindow.__rbhlPanel = { toggle, open, close } so the
    //     Ctrl+/ Mousetrap binding can drive it.
    // =========================================================================
    (function RBSettingsPanel() {
        // Avoid double-mount if the script somehow runs twice.
        if (document.getElementById("rbhl-host")) return;

        // @@summary-begin
        // Pure maths for the page summary bar (#11) and the gear-button count tail (#45).
        // No DOM / GM access, so test/counts.test.mjs can eval this region on its own.
        var RB_SUM_UNITS = { B: 0, KB: 1, KIB: 1, MB: 2, MIB: 2, GB: 3, GIB: 3, TB: 4, TIB: 4, PB: 5, PIB: 5 };
        var RB_SUM_LABELS = ["B", "KB", "MB", "GB", "TB", "PB"];
        var RB_SUM_NONE = "–";
        // "1.5 GB" -> bytes; NaN for anything that is not a single size value
        function rbSumParseSize(text) {
            var m = /^\s*(\d+(?:[.,]\d+)?)\s*([KMGTP]?I?B)\s*$/i.exec(String(text == null ? "" : text));
            if (!m) return NaN;
            var unit = RB_SUM_UNITS[m[2].toUpperCase()];
            if (unit === undefined) return NaN;
            return parseFloat(m[1].replace(",", ".")) * Math.pow(1024, unit);
        }
        // "1,234" -> 1234; NaN for blanks, negatives, "-", "n/a", "12abc"
        function rbSumParseSeeders(text) {
            var t = String(text == null ? "" : text).trim().replace(/,/g, "");
            return /^\d+$/.test(t) ? parseInt(t, 10) : NaN;
        }
        function rbSumValid(n) {
            return typeof n === "number" && isFinite(n) && n >= 0;
        }
        function rbSumMedian(nums) {
            var v = nums.filter(rbSumValid).sort(function (a, b) {
                return a - b;
            });
            if (!v.length) return null;
            var mid = v.length >> 1;
            return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
        }
        function rbSumFormatCount(n) {
            return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        }
        function rbSumFormatBytes(n) {
            if (!rbSumValid(n)) return RB_SUM_NONE;
            var i = 0;
            while (n >= 1024 && i < RB_SUM_LABELS.length - 1) {
                n /= 1024;
                i++;
            }
            var digits = i === 0 || n >= 100 ? 0 : n >= 10 ? 1 : 2;
            return parseFloat(n.toFixed(digits)) + " " + RB_SUM_LABELS[i];
        }
        // rows: [{ seeders, size, visible, hl }]. Averages / medians cover the VISIBLE rows and
        // skip malformed values; null when no visible row has a valid value.
        function rbSummaryStats(rows) {
            var st = { loaded: 0, visible: 0, highlighted: 0, avgSeeders: null, medianSize: null };
            var seedSum = 0;
            var seedN = 0;
            var sizes = [];
            for (var i = 0; i < rows.length; i++) {
                var r = rows[i];
                st.loaded++;
                if (r.hl) st.highlighted++;
                if (!r.visible) continue;
                st.visible++;
                if (rbSumValid(r.seeders)) {
                    seedSum += r.seeders;
                    seedN++;
                }
                if (rbSumValid(r.size)) sizes.push(r.size);
            }
            if (seedN) st.avgSeeders = seedSum / seedN;
            st.medianSize = rbSumMedian(sizes);
            return st;
        }
        function rbSummaryText(st) {
            return [
                rbSumFormatCount(st.loaded) + " loaded",
                rbSumFormatCount(st.visible) + " visible",
                rbSumFormatCount(st.highlighted) + " highlighted",
                "avg seeders " + (st.avgSeeders === null ? RB_SUM_NONE : rbSumFormatCount(st.avgSeeders)),
                "median size " + (st.medianSize === null ? RB_SUM_NONE : rbSumFormatBytes(st.medianSize)),
            ].join(" · ");
        }
        // "M / N" for the gear-button tail; "" (tail hidden) when there are no rows
        function rbFabCountText(highlighted, total) {
            if (!(total > 0)) return "";
            return rbSumFormatCount(highlighted || 0) + " / " + rbSumFormatCount(total);
        }
        // @@summary-end

        function bootstrap() {
            if (document.getElementById("rbhl-host")) return;

            var host = document.createElement("div");
            host.id = "rbhl-host";
            // 0×0 host, FAB sticks out via position:absolute right:0 bottom:0.
            host.style.cssText =
                "position:fixed;right:18px;bottom:18px;z-index:2147483645;" +
                "width:0;height:0;pointer-events:none;";
            (document.body || document.documentElement).appendChild(host);

            var root = host.attachShadow({ mode: "open" });

            // ---- helpers -------------------------------------------------
            var hl = unsafeWindow.__rbhl;
            function gmcGet(k) {
                try { return GM_config.get(k); } catch (e) { return undefined; }
            }
            function gmcSet(k, v) {
                try { GM_config.set(k, v); GM_config.write(); } catch (e) {}
            }
            function normalizeColorForInput(c) {
                if (/^#[0-9a-fA-F]{6}$/.test(c)) return c;
                if (/^#[0-9a-fA-F]{3}$/.test(c)) {
                    return "#" + c.slice(1).split("").map(function (x) { return x + x; }).join("");
                }
                return "#c0edc8";
            }

            // ---- redesigned stylesheet -----------------------------------
            var style = document.createElement("style");
            style.textContent = [
                ":host, * { box-sizing: border-box; }",
                "*, *::before, *::after { -webkit-font-smoothing: antialiased; }",
                // FAB
                ".fab { pointer-events:auto; position:absolute; right:0; bottom:0;",
                "  width:52px; height:52px; border-radius:50%; border:0; cursor:pointer;",
                "  background:linear-gradient(135deg,#2e7d32,#388e3c); color:#fff;",
                "  font-size:24px; line-height:1; padding:0;",
                "  box-shadow:0 6px 18px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.06) inset;",
                "  display:flex; align-items:center; justify-content:center;",
                "  transition:transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;",
                "  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; }",
                ".fab:hover { transform:scale(1.06); box-shadow:0 8px 24px rgba(0,0,0,0.5); }",
                ".fab:active { transform:scale(0.96); }",
                ".fab:focus-visible { outline:2px solid #66bb6a; outline-offset:3px; }",
                ".fab.is-open { background:linear-gradient(135deg,#1b5e20,#2e7d32); }",
                // Count tail left of the FAB (#45). pointer-events:none keeps the FAB the only click target.
                ".fab-tail { pointer-events:none; position:absolute; right:60px; bottom:15px;",
                "  white-space:nowrap; font:600 11px/1 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;",
                "  color:#cfd8cf; background:rgba(22,22,22,0.86); border:1px solid #2a2a2a;",
                "  padding:5px 8px; border-radius:11px; box-shadow:0 3px 10px rgba(0,0,0,0.3); }",
                ".fab-tail[hidden] { display:none; }",
                ".fab-tail .num { color:#66bb6a; }",
                // Overlay scrim
                ".overlay { pointer-events:auto; position:fixed; inset:0;",
                "  background:rgba(0,0,0,0.55); backdrop-filter:blur(2px);",
                "  opacity:0; visibility:hidden; transition:opacity 0.15s ease, visibility 0.15s ease; }",
                ".overlay.open { opacity:1; visibility:visible; }",
                // Panel
                ".panel { pointer-events:auto; position:fixed; right:18px; bottom:84px;",
                "  width:380px; max-width:calc(100vw - 36px); max-height:calc(100vh - 110px);",
                "  background:#1a1a1a; color:#e8e8e8; border:1px solid #2a2a2a; border-radius:14px;",
                "  box-shadow:0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04) inset;",
                "  display:flex; flex-direction:column;",
                "  opacity:0; visibility:hidden; transform:translateY(8px) scale(0.98);",
                "  transition:opacity 0.18s ease, transform 0.18s ease, visibility 0.18s ease;",
                "  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;",
                "  font-size:13px; line-height:1.45; overflow:hidden; }",
                // visibility flips at once on open (fades only on close): the panel is usable on the first frame
                ".panel.open { opacity:1; visibility:visible; transform:translateY(0) scale(1);",
                "  transition:opacity 0.18s ease, transform 0.18s ease, visibility 0s; }",
                // Header
                ".header { display:flex; align-items:center; justify-content:space-between;",
                "  padding:14px 16px; border-bottom:1px solid #2a2a2a;",
                "  background:linear-gradient(180deg,#222,#1a1a1a); flex-shrink:0; }",
                ".header h2 { margin:0; font-size:14px; font-weight:600; color:#fff;",
                "  display:flex; align-items:center; gap:8px; letter-spacing:0.01em; }",
                ".header .badge { font-size:10px; font-weight:500; color:#66bb6a;",
                "  background:rgba(102,187,106,0.12); padding:2px 7px; border-radius:10px;",
                "  letter-spacing:0.04em; text-transform:uppercase; }",
                ".close-btn { background:transparent; border:0; color:#888; cursor:pointer;",
                "  width:30px; height:30px; border-radius:8px; font-size:22px; line-height:1;",
                "  display:flex; align-items:center; justify-content:center;",
                "  transition:background 0.15s ease, color 0.15s ease; padding:0; }",
                ".close-btn:hover { background:rgba(255,255,255,0.08); color:#fff; }",
                ".close-btn:focus-visible { outline:2px solid #66bb6a; outline-offset:1px; }",
                // Body (scrollable region)
                ".body { padding:6px 16px 14px; overflow-y:auto; flex:1 1 auto; }",
                ".body::-webkit-scrollbar { width:8px; }",
                ".body::-webkit-scrollbar-track { background:transparent; }",
                ".body::-webkit-scrollbar-thumb { background:#333; border-radius:4px; }",
                ".body::-webkit-scrollbar-thumb:hover { background:#444; }",
                // Sections
                ".section-title { color:#9ec5d4; font-size:10px; text-transform:uppercase;",
                "  letter-spacing:0.08em; margin:14px 0 4px; font-weight:600; }",
                ".section-title:first-child { margin-top:6px; }",
                // Field rows
                ".row { display:flex; align-items:center; justify-content:space-between;",
                "  gap:10px; padding:9px 0; border-bottom:1px solid #232323; }",
                ".row:last-child { border-bottom:0; }",
                // Target ONLY the outer text label (direct child of .row that
                // is NOT the .switch wrapper). Without :not(.switch), the
                // generic selector also matched the <label class='switch'>
                // we use to wrap toggle inputs and stretched it to fill the
                // row — bug shipped in v6.2.7.
                ".row > label:not(.switch) { flex:1 1 auto; cursor:pointer; color:#ddd; user-select:none; }",
                ".row > label:not(.switch) .sub { display:block; font-size:11px; color:#888; margin-top:2px; }",
                // Inputs
                "input[type=number] { width:84px; background:#111; color:#fff;",
                "  border:1px solid #333; border-radius:6px; padding:6px 8px; font:inherit;",
                "  text-align:right; transition:border-color 0.15s ease, box-shadow 0.15s ease; }",
                "input[type=number]:focus { border-color:#66bb6a;",
                "  box-shadow:0 0 0 3px rgba(102,187,106,0.18); outline:none; }",
                "input[type=text] { width:150px; background:#111; color:#fff;",
                "  border:1px solid #333; border-radius:6px; padding:6px 8px; font:inherit; }",
                "input[type=text]:focus { border-color:#66bb6a; outline:none; }",
                "input[type=color] { width:42px; height:30px; background:#111;",
                "  border:1px solid #333; border-radius:6px; padding:2px; cursor:pointer; }",
                // Custom toggle switch (replaces native checkbox visually)
                ".switch { position:relative; display:inline-block; width:38px; height:22px;",
                "  flex-shrink:0; }",
                ".switch input { opacity:0; width:0; height:0; position:absolute; }",
                ".switch .slider { position:absolute; cursor:pointer; inset:0;",
                "  background:#3a3a3a; border-radius:22px;",
                "  transition:background 0.18s ease; }",
                ".switch .slider::before { content:''; position:absolute; height:16px; width:16px;",
                "  left:3px; top:3px; background:#fff; border-radius:50%;",
                "  transition:transform 0.18s ease, background 0.18s ease;",
                "  box-shadow:0 1px 3px rgba(0,0,0,0.4); }",
                ".switch input:checked + .slider { background:#2e7d32; }",
                ".switch input:checked + .slider::before { transform:translateX(16px); }",
                ".switch input:focus-visible + .slider { box-shadow:0 0 0 3px rgba(102,187,106,0.3); }",
                // Footer
                ".footer { padding:12px 16px; border-top:1px solid #2a2a2a;",
                "  background:#161616; flex-shrink:0; }",
                ".btnrow { display:flex; gap:8px; }",
                ".btn { flex:1; background:#2a2a2a; color:#e8e8e8; border:1px solid #333;",
                "  border-radius:7px; padding:8px 10px; cursor:pointer; font:inherit;",
                "  font-weight:500; transition:background 0.12s ease, border-color 0.12s ease; }",
                ".btn:hover { background:#333; border-color:#444; }",
                ".btn.primary { background:#2e7d32; border-color:#388e3c; color:#fff; }",
                ".btn.primary:hover { background:#388e3c; }",
                ".hint { color:#888; font-size:11px; margin-top:10px; line-height:1.4; }",
                ".hint kbd { background:#2a2a2a; border:1px solid #3a3a3a; border-radius:4px;",
                "  padding:1px 5px; font-size:10px; font-family:ui-monospace,Menlo,monospace;",
                "  color:#ddd; }",
                ".credits { color:#666; font-size:10px; margin-top:6px;",
                "  text-align:center; letter-spacing:0.02em; }",
                ".credits a { color:#9ec5d4; text-decoration:none; }",
                ".credits a:hover { color:#66bb6a; text-decoration:underline; }",
                ".counter { font-size:11px; color:#888; margin-bottom:6px;",
                "  display:flex; gap:10px; flex-wrap:wrap; }",
                ".counter .pill { background:#222; border:1px solid #2a2a2a;",
                "  padding:3px 8px; border-radius:10px; }",
                ".counter .pill .num { color:#66bb6a; font-weight:600; }",
                ".counter .pill.warn .num { color:#ffb74d; }",
                // Filters section (#8)
                ".frow2 { display:flex; gap:6px; }",
                ".frow2 input[type=number], .frow2 input[type=text] { width:76px; }",
                "input.bad { border-color:#ef5350 !important; }",
                ".row > label:not(.switch) .ferr { color:#ef5350; }",
                ".ferr:empty { display:none !important; }",
                ".fcats { display:flex; flex-wrap:wrap; gap:4px 12px; padding:8px 0; border-bottom:1px solid #232323; }",
                ".fcats:empty::before { content:'No categories on this page yet'; color:#888; font-size:11px; }",
                ".fcats label { display:flex; align-items:center; gap:4px; font-size:12px; color:#ccc; cursor:pointer; }",
                // Saved filter presets (#10)
                ".plist { display:flex; flex-direction:column; gap:4px; padding:4px 0 8px; border-bottom:1px solid #232323; }",
                ".plist:empty::before { content:'No saved presets yet'; color:#888; font-size:11px; }",
                ".prow { display:flex; align-items:center; gap:6px; }",
                ".prow .pname { flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:#ddd; }",
                ".prow.on .pname { color:#66bb6a; font-weight:600; }",
                ".prow input[type=text] { flex:1 1 auto; width:auto; min-width:0; }",
                ".btn.sm { flex:0 0 auto; padding:3px 8px; font-size:11px; }",
                ".pnotice { margin:6px 0; padding:6px 8px; border:1px solid #6d4c41; border-radius:6px;",
                "  background:rgba(255,183,77,0.08); color:#ffb74d; font-size:11px; display:flex; gap:8px; align-items:center; }",
                ".pnotice[hidden] { display:none; }",
                ".cpmap { display:grid; grid-template-columns:auto 1fr; gap:4px 8px; align-items:center; padding:4px 0 8px; border-bottom:1px solid #232323; font-size:12px; }",
                ".cpmap label { color:#bbb; }",
                ".prow .pcats { flex:0 1 auto; color:#888; font-size:11px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:40%; }",
                ".cpmap select { min-width:0; }",
                ".cpnote { margin:4px 0; font-size:11px; color:#999; }",
                ".cpnote[hidden] { display:none; }",
                ".cpnote .linkbtn { background:none; border:0; padding:0; color:#64b5f6; text-decoration:underline; cursor:pointer; font:inherit; }",
                ".pnotice span { flex:1 1 auto; }",
                ".legend-wrap { padding:6px 0; }",
                ".legend-btn { width:22px; height:22px; border-radius:50%; border:1px solid #444; background:#222;",
                "  color:#ddd; cursor:pointer; font-size:12px; line-height:1; padding:0; }",
                ".legend-btn:hover, .legend-btn:focus-visible { border-color:#66bb6a; color:#66bb6a; outline:none; }",
                ".legend { margin-top:6px; display:flex; flex-direction:column; gap:4px; }",
                ".legend[hidden] { display:none; }",
                ".legend .item { display:flex; align-items:center; gap:8px; font-size:12px; color:#ccc; }",
                ".legend .sw { width:34px; height:16px; border-radius:3px; border:1px solid #333; flex:0 0 auto; }",
                // Theme (#15): the panel palette is dark in every scheme, exactly as before,
                // so light mode stays unchanged. Dark-scheme users additionally get dark
                // native widgets (scrollbars, number spinners, colour picker) inside the
                // shadow root. Pure CSS, scoped to this shadow root, no page selectors.
                "@media (prefers-color-scheme: dark) {",
                "  :host { color-scheme: dark; }",
                "}",
                // Reduced motion
                "@media (prefers-reduced-motion: reduce) {",
                "  .panel, .panel.open, .overlay, .fab, .switch .slider, .switch .slider::before { transition:none; }",
                "}",
            ].join("\n");
            root.appendChild(style);

            // ---- DOM build ----------------------------------------------
            // Single template assembled via innerHTML on a detached div, then
            // moved into the shadow root. Cheaper than 50+ createElement calls
            // and easier to read. data-* attributes drive the delegated handlers.
            var scaffold = document.createElement("div");
            scaffold.innerHTML = [
                '<button class="fab" type="button" data-action="toggle" title="RARBG Enhancer settings (Ctrl+/)" aria-label="Open RARBG Enhancer settings">⚙</button>',
                '<span class="fab-tail" data-role="fab-count" aria-hidden="true" hidden></span>',
                '<div class="overlay" data-action="close"></div>',
                '<div class="panel" role="dialog" aria-modal="true" aria-labelledby="rbhl-title">',
                '  <div class="header">',
                '    <h2 id="rbhl-title">RARBG Enhancer<span class="badge">' + rbhlBadgeText() + '</span></h2>',
                '    <button class="close-btn" type="button" data-action="close" title="Close (Esc)" aria-label="Close settings">×</button>',
                '  </div>',
                '  <div class="body">',
                '    <div class="counter" data-role="counter">',
                '      <span class="pill"><span class="num" data-role="count-total">0</span> rows</span>',
                '      <span class="pill"><span class="num" data-role="count-hl">0</span> highlighted</span>',
                '      <span class="pill warn"><span class="num" data-role="count-hidden">0</span> hidden</span>',
                '    </div>',
                '    <div class="row"><label for="rbhl-fabCounter">Show count on the gear button<span class="sub">highlighted / total rows beside the gear</span></label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-fabCounter" data-key="fabCounter"><span class="slider"></span></label></div>',
                '    <div class="row"><label for="rbhl-summaryBar">Summary bar above results<span class="sub">loaded, visible, highlighted, avg seeders, median size</span></label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-summaryBar" data-key="summaryBar"><span class="slider"></span></label></div>',
                '    <div class="section-title">Seeder highlighting</div>',
                '    <div class="row"><label for="rbhl-enabled">Enable highlighting</label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-enabled" data-key="enabled"><span class="slider"></span></label></div>',
                '    <div class="row"><label for="rbhl-threshold">Seeder threshold</label>',
                '      <input type="number" id="rbhl-threshold" min="0" step="1" data-key="threshold"></div>',
                '    <div class="row"><label for="rbhl-color">Highlight color</label>',
                '      <input type="color" id="rbhl-color" data-key="color"></div>',
                '    <div class="row"><label for="rbhl-palette">Palette<span class="sub">single = one colour (default); tiered = shade by seeders; colorblind = blue-to-yellow</span></label>',
                '      <select id="rbhl-palette" data-key="palette"><option value="single">Single colour</option><option value="default">Tiered (same hue)</option><option value="colorblind">Tiered colorblind-safe</option></select></div>',
                '    <div class="legend-wrap">',
                '      <button class="legend-btn" type="button" data-action="legend" id="rbhl-legend-btn" aria-expanded="false" aria-controls="rbhl-legend" aria-label="Show color legend" title="What do the row colors mean?">?</button>',
                '      <div class="legend" id="rbhl-legend" data-role="legend" role="group" aria-label="Row color legend" hidden></div>',
                '    </div>',
                '    <div class="row"><label for="rbhl-hideBelow">Hide rows below threshold<span class="sub">remove low-seed rows from view</span></label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-hideBelow" data-key="hideBelow"><span class="slider"></span></label></div>',
                '    <div class="row"><label for="rbhl-showIgnored">Show ignored rows<span class="sub" data-role="ign-count">0 ignored</span></label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-showIgnored" data-key="showIgnored"><span class="slider"></span></label></div>',
                '    <div class="row"><label>Ignore list<span class="sub">use the eye / x beside a title to mark seen or ignore</span></label>',
                '      <button class="btn" type="button" data-action="clear-seen" title="Forget every seen / ignored release">Clear</button></div>',
                '    <div class="row"><label for="rbhl-autoScrollAssist">Auto-scroll when filtered short<span class="sub">force-load next page when content fits viewport</span></label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-autoScrollAssist" data-key="autoScrollAssist"><span class="slider"></span></label></div>',
                '    <div class="section-title">Spam / fake detection</div>',
                '    <div class="row"><label for="rbhl-spamEnabled">Suspicion badges<span class="sub">score rows with local heuristics (size vs category, bait words, .exe, ratios); hover a badge for reasons</span></label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-spamEnabled" data-key="spamEnabled"><span class="slider"></span></label></div>',
                '    <div class="row"><label for="rbhl-spamThreshold">Suspicion threshold<span class="sub">1-100; badges at or above turn red</span></label>',
                '      <input type="number" id="rbhl-spamThreshold" min="1" max="100" step="5" data-key="spamThreshold"></div>',
                '    <div class="row"><label for="rbhl-spamHide">Hide rows above threshold<span class="sub">heuristics can flag real uploads: false positives happen</span></label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-spamHide" data-key="spamHide"><span class="slider"></span></label></div>',
                '    <div class="row"><label for="rbhl-spamKeywords">Extra spam keywords<span class="sub">comma-separated, +25 each</span></label>',
                '      <input type="text" id="rbhl-spamKeywords" placeholder="e.g. free download" data-key="spamKeywords"></div>',
                '    <div class="row"><label for="rbhl-highlightTerms">Highlight search terms in titles<span class="sub">bold matched words from the search box</span></label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-highlightTerms" data-key="highlightTerms"><span class="slider"></span></label></div>',
                '    <div class="section-title">Filters</div>',
                '    <div class="row"><label for="rbhl-f-minSeeders">Seeders<span class="sub">min / max, blank = any</span></label>',
                '      <span class="frow2"><input type="number" id="rbhl-f-minSeeders" min="0" step="1" placeholder="min" data-fkey="minSeeders">',
                '      <input type="number" min="0" step="1" placeholder="max" aria-label="Maximum seeders" data-fkey="maxSeeders"></span></div>',
                '    <div class="row"><label for="rbhl-f-minLeechers">Min leechers</label>',
                '      <input type="number" id="rbhl-f-minLeechers" min="0" step="1" placeholder="any" data-fkey="minLeechers"></div>',
                '    <div class="row"><label for="rbhl-f-minRatio">Min S/L ratio<span class="sub">seeders per leecher; 0 leechers always passes</span></label>',
                '      <input type="number" id="rbhl-f-minRatio" min="0" step="0.1" placeholder="any" data-fkey="minRatio"></div>',
                '    <div class="row"><label for="rbhl-f-minSize">Size<span class="sub">min / max, e.g. 700 MB, 4 GB (bare number = MB)</span>',
                '      <span class="sub ferr" data-role="ferr-size"></span></label>',
                '      <span class="frow2"><input type="text" id="rbhl-f-minSize" placeholder="min" data-fkey="minSize">',
                '      <input type="text" placeholder="max" aria-label="Maximum size" data-fkey="maxSize"></span></div>',
                '    <div class="row"><label>Categories<span class="sub">untick to hide a category</span></label></div>',
                '    <div class="fcats" data-role="fcats" role="group" aria-label="Categories"></div>',
                '    <div class="row"><label for="rbhl-f-include">Title must match<span class="sub">regex, case-insensitive</span>',
                '      <span class="sub ferr" data-role="ferr-include"></span></label>',
                '      <input type="text" id="rbhl-f-include" placeholder="e.g. 1080p|2160p" data-fkey="include"></div>',
                '    <div class="row"><label for="rbhl-f-exclude">Title must not match<span class="sub">regex, case-insensitive</span>',
                '      <span class="sub ferr" data-role="ferr-exclude"></span></label>',
                '      <input type="text" id="rbhl-f-exclude" placeholder="e.g. cam|telesync" data-fkey="exclude"></div>',
                '    <div class="row"><label for="rbhl-f-uploaderAllow">Trusted uploaders only<span class="sub">comma-separated; blank = everyone</span></label>',
                '      <input type="text" id="rbhl-f-uploaderAllow" placeholder="e.g. NeoNoir" data-fkey="uploaderAllow"></div>',
                '    <div class="row"><label for="rbhl-f-uploaderBlock">Hide uploaders<span class="sub">comma-separated</span></label>',
                '      <input type="text" id="rbhl-f-uploaderBlock" data-fkey="uploaderBlock"></div>',
                '    <div class="cpnote" data-role="cp-note" role="status" hidden><span data-role="cp-note-text"></span> &middot; <button type="button" class="linkbtn" data-action="catpreset-undo" data-role="cp-undo" title="Use your own filters on this category for this tab">undo</button><button type="button" class="linkbtn" data-action="catpreset-reuse" data-role="cp-reuse" title="Drop this tab\'s filters for this category and use its preset again" hidden>use preset again</button></div>',
                '    <div class="row"><label>Reset filters<span class="sub" data-role="f-status">no filters active</span></label>',
                '      <button class="btn" type="button" data-action="filters-reset" title="Clear every filter">Reset filters</button></div>',
                '    <div class="row"><label for="rbhl-preset-name">Presets<span class="sub">save the filters above under a name</span>',
                '      <span class="sub ferr" data-role="preset-err" role="alert"></span></label>',
                '      <span class="frow2"><input type="text" id="rbhl-preset-name" maxlength="40" placeholder="Save current as…" aria-label="New preset name" data-role="preset-name">',
                '      <button class="btn sm" type="button" data-action="preset-save" title="Save the current filters as a named preset">Save</button></span></div>',
                '    <div class="pnotice" data-role="preset-notice" role="status" hidden><span data-role="preset-notice-text"></span>',
                '      <button class="btn sm" type="button" data-action="presets-reset" title="Delete every saved preset">Reset presets</button></div>',
                '    <div class="plist" data-role="presets" role="list" aria-label="Saved presets"></div>',
                '    <div class="row"><label for="rbhl-cpAuto">Auto-apply category presets<span class="sub" data-role="cp-sub">apply a preset when you open a category page; editing filters there wins for this tab</span></label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-cpAuto" data-cpauto="1"><span class="slider"></span></label></div>',
                '    <div class="cpmap" data-role="cpmap" role="group" aria-label="Preset per category"></div>',
                '    <div class="section-title">Keys</div>',
                '    <div class="row"><label>Keyboard shortcuts<span class="sub">H hide below threshold &middot; M this panel &middot; / search &middot; J/K next/prev row (not while typing)</span></label></div>',
                '    <div class="section-title">Enhancer shortcuts <span style="color:#666;font-weight:400;text-transform:none;letter-spacing:0">(reload required)</span></div>',
                '    <div class="row"><label for="rbhl-largeThumbnails">Large thumbnails</label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-largeThumbnails" data-gmckey="largeThumbnails"><span class="slider"></span></label></div>',
                '    <div class="row"><label for="rbhl-hoverScrub">Hover to scrub screenshots<span class="sub">move across a thumbnail to flip through its images</span></label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-hoverScrub" data-gmckey="hoverScrub"><span class="slider"></span></label></div>',
                '    <div class="row"><label for="rbhl-hoverPreview">High-res hover preview<span class="sub">large full-resolution image beside the cursor</span></label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-hoverPreview" data-gmckey="hoverPreview"><span class="slider"></span></label></div>',
                '    <div class="row"><label for="rbhl-infiniteScrolling">Infinite scrolling</label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-infiniteScrolling" data-gmckey="infiniteScrolling"><span class="slider"></span></label></div>',
                '    <div class="row"><label for="rbhl-hideRecommendedTorrents">Hide recommended torrents</label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-hideRecommendedTorrents" data-gmckey="hideRecommendedTorrents"><span class="slider"></span></label></div>',
                '    <div class="row"><label for="rbhl-thumbnailHoverSound">Thumbnail hover sound</label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-thumbnailHoverSound" data-gmckey="thumbnailHoverSound"><span class="slider"></span></label></div>',
                '    <div class="row"><label for="rbhl-ENABLE_IMAGE_PROXY">Enable Image Proxy<span class="sub">Enabling this might help unblocking some images (routes description thumbnails through DuckDuckGo)</span></label>',
                '      <label class="switch"><input type="checkbox" id="rbhl-ENABLE_IMAGE_PROXY" data-gmckey="ENABLE_IMAGE_PROXY"><span class="slider"></span></label></div>',
                '  </div>',
                '  <div class="footer">',
                '    <div class="btnrow">',
                '      <button class="btn" type="button" data-action="open-legacy" title="Open the original GM_config panel (page reloads after Save)">Full settings…</button>',
                '      <button class="btn primary" type="button" data-action="reset" title="Reset highlight settings to defaults">Reset</button>',
                '      <button class="btn" type="button" data-action="export-json" title="Download the visible rows as JSON">Export JSON</button>',
                '      <button class="btn" type="button" data-action="export-csv" title="Download the visible rows as CSV">Export CSV</button>',
                '      <button class="btn" type="button" data-action="export-copy" title="Copy the visible rows to the clipboard">Copy</button>',
                '    </div>',
                '    <div class="hint">Settings apply live. <kbd>Esc</kbd> or <kbd>Ctrl</kbd>+<kbd>/</kbd> to toggle.</div>',
                '    <div class="credits">by <a href="https://github.com/tyhallcsu/rarbg-enhancer" target="_blank" rel="noopener noreferrer">sharmanhall</a> · <a href="https://github.com/tyhallcsu/rarbg-enhancer" target="_blank" rel="noopener noreferrer">github.com/tyhallcsu/rarbg-enhancer</a></div>',
                '  </div>',
                '</div>',
            ].join("\n");
            // Move children into shadow root
            while (scaffold.firstChild) root.appendChild(scaffold.firstChild);

            // ---- element refs --------------------------------------------
            var fab = root.querySelector(".fab");
            var overlay = root.querySelector(".overlay");
            var panel = root.querySelector(".panel");

            /** Collect the currently visible (not display:none / below-threshold) rows as records. */
            // Map header labels to cell indexes per table: injected columns (Thumbnails, ML DL)
            // shift the stock layout, so fixed indexes would read the wrong cells.
            var EXPORT_DEFAULT_COLS = { category: 2, size: 4, seeders: 5, leechers: 6, uploader: 7 }; // stock layout
            var EXPORT_HEADER_LABELS = { Category: "category", Size: "size", "S.": "seeders", "L.": "leechers", Uploader: "uploader" };
            function exportColumnMap(row) {
                var table = row.closest("table");
                var hdr = table ? table.querySelectorAll("tr > td.header6") : [];
                var map = {};
                var found = false;
                Array.prototype.forEach.call(hdr, function (td) {
                    var label = td.textContent.replace(/[\u25b2\u25bc\u21c5]/g, "").trim();
                    var key = EXPORT_HEADER_LABELS[label];
                    if (key && map[key] === undefined) {
                        map[key] = td.cellIndex;
                        found = true;
                    }
                });
                if (!found) return EXPORT_DEFAULT_COLS;
                Object.keys(EXPORT_DEFAULT_COLS).forEach(function (k) {
                    if (map[k] === undefined) map[k] = -1;
                });
                return map;
            }
            function collectVisibleRecords() {
                var out = [];
                var colCache = new Map();
                document.querySelectorAll("tr.lista2").forEach(function (row) {
                    if (row.dataset.rbBelow === "1" || row.dataset.rbFiltered === "1" || row.style.display === "none") return;
                    // Rows hidden by stylesheet rules (e.g. the #18 ignore list) are not visible.
                    if (row.dataset.rbIgn === "1" && window.getComputedStyle(row).display === "none") return;
                    var t = row.querySelector('a[href*="/torrent/"][title], a[title][href*="torrent"]');
                    if (!t) return;
                    var table = row.closest("table");
                    var cols = colCache.get(table);
                    if (!cols) colCache.set(table, (cols = exportColumnMap(row)));
                    var tds = row.cells;
                    var txt = function (key) {
                        var i = cols[key];
                        return i >= 0 && tds[i] ? tds[i].textContent : "";
                    };
                    var ml = row.querySelector('a[href^="magnet:"]');
                    var dl = row.querySelector('a[href*="download.php"], a[href$=".torrent"]');
                    out.push({
                        title: t.getAttribute("title") || t.textContent,
                        pageUrl: t.href,
                        magnet: ml ? ml.href : "",
                        torrent: dl ? dl.href : "",
                        category: txt("category"),
                        size: txt("size"),
                        seeders: txt("seeders"),
                        leechers: txt("leechers"),
                        uploader: txt("uploader"),
                    });
                });
                return out;
            }
            /** @param {"json"|"csv"|"copy"} kind */
            function exportVisible(kind) {
                var recs = collectVisibleRecords();
                if (kind === "copy") {
                    var text = toExportText(recs);
                    try {
                        navigator.clipboard.writeText(text);
                    } catch (e) {}
                    return text;
                }
                var isJson = kind === "json";
                var body = isJson ? toExportJson(recs) : toExportCsv(recs);
                var blob = new Blob([body], { type: isJson ? "application/json" : "text/csv" });
                var a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = "rarbg-visible-results." + kind;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
                return body;
            }
            // ---- seed initial values from settings -----------------------
            function syncFromSettings() {
                root.querySelector('[data-key="enabled"]').checked = !!hl.settings.enabled;
                root.querySelector('[data-key="threshold"]').value = hl.settings.threshold;
                root.querySelector('[data-key="color"]').value = normalizeColorForInput(hl.settings.color);
                root.querySelector('[data-key="palette"]').value = hl.settings.palette;
                root.querySelector('[data-key="hideBelow"]').checked = !!hl.settings.hideBelow;
                root.querySelector('[data-key="showIgnored"]').checked = !!hl.settings.showIgnored;
                root.querySelector('[data-key="autoScrollAssist"]').checked = !!hl.settings.autoScrollAssist;
                root.querySelector('[data-key="spamEnabled"]').checked = !!hl.settings.spamEnabled;
                root.querySelector('[data-key="spamThreshold"]').value = hl.settings.spamThreshold;
                root.querySelector('[data-key="spamHide"]').checked = !!hl.settings.spamHide;
                root.querySelector('[data-key="spamKeywords"]').value = hl.settings.spamKeywords;
                root.querySelector('[data-key="highlightTerms"]').checked = !!hl.settings.highlightTerms;
                root.querySelector('[data-key="fabCounter"]').checked = !!hl.settings.fabCounter;
                root.querySelector('[data-key="summaryBar"]').checked = !!hl.settings.summaryBar;
                root.querySelectorAll("[data-gmckey]").forEach(function (el) {
                    el.checked = !!gmcGet(el.dataset.gmckey);
                });
            }
            syncFromSettings();

            // ---- filters (#8) --------------------------------------------
            var elCats = root.querySelector('[data-role="fcats"]');
            var catsKey = null;
            function renderFilterCats() {
                if (!hl.filters) return;
                var hidden = hl.filters.get().hideCats;
                var cats = hl.filters.categories();
                var key = cats.map(function (c) { return c.id + (hidden.indexOf(c.id) === -1 ? "+" : "-"); }).join(",");
                if (key === catsKey) return;
                catsKey = key;
                elCats.textContent = "";
                cats.forEach(function (c) {
                    var lab = document.createElement("label");
                    var cb = document.createElement("input");
                    cb.type = "checkbox";
                    cb.setAttribute("data-fkey", "cat");
                    cb.setAttribute("data-cat", c.id);
                    cb.checked = hidden.indexOf(c.id) === -1;
                    lab.appendChild(cb);
                    lab.appendChild(document.createTextNode(c.label));
                    elCats.appendChild(lab);
                });
            }
            function renderFilterStatus() {
                if (!hl.filters) return;
                var errs = hl.filters.errors();
                var show = function (role, msg) {
                    var el = root.querySelector('[data-role="' + role + '"]');
                    if (el) el.textContent = msg || "";
                };
                show("ferr-include", errs.include);
                show("ferr-exclude", errs.exclude);
                show("ferr-size", [errs.minSize ? "min: " + errs.minSize : "", errs.maxSize ? "max: " + errs.maxSize : ""].filter(Boolean).join("; "));
                ["include", "exclude", "minSize", "maxSize"].forEach(function (k) {
                    var el = root.querySelector('[data-fkey="' + k + '"]');
                    if (el) el.classList.toggle("bad", !!errs[k]);
                });
                var n = document.querySelectorAll('tr.lista2[data-rb-filtered="1"]').length;
                show("f-status", hl.filters.active() ? n + " rows hidden by filters" : "no filters active");
                renderFilterCats();
                renderCatNote();
                if (panel.classList.contains("open")) renderPresets(); // closed: openPanel() re-renders
            }
            function syncFilters() {
                if (!hl.filters) return;
                var st = hl.filters.get();
                root.querySelectorAll("[data-fkey]").forEach(function (el) {
                    var k = el.getAttribute("data-fkey");
                    if (k === "cat") return;
                    el.value = st[k] === null || st[k] === undefined ? "" : st[k];
                });
                catsKey = null;
                renderFilterStatus();
            }
            function getFilterState() {
                return hl.filters ? hl.filters.get() : null;
            }
            function setFilterState(obj) {
                if (!hl.filters) return null;
                hl.filters.set(obj);
                syncFilters();
                refreshCounter();
                return hl.filters.get();
            }
            // one control changed: no syncFilters() here, so the caret in a text box stays put
            function dispatchFilter(key, value, cat) {
                if (!hl.filters) return;
                var apply = function (st) {
                    if (key === "cat") {
                        st.hideCats = st.hideCats.filter(function (c) { return c !== cat; });
                        if (!value) st.hideCats.push(cat);
                    } else {
                        st[key] = value;
                    }
                };
                // edit the filters this page uses now (another tab may have changed which ones apply)
                var stale = hl.filters.edit
                    ? hl.filters.edit(apply)
                    : (function () { var st = hl.filters.get(); apply(st); hl.filters.set(st); return false; })();
                if (stale) syncFilters();
                refreshCounter();
            }
            syncFilters();

            // ---- saved filter presets (#10) -------------------------------
            // Rendered with createElement / textContent only: preset names are user text.
            var elPresets = root.querySelector('[data-role="presets"]');
            var elPresetName = root.querySelector('[data-role="preset-name"]');
            var presetsKey = null;
            var presetRenaming = "";
            function presetError(msg) {
                var el = root.querySelector('[data-role="preset-err"]');
                if (el) el.textContent = msg || "";
            }
            function presetBtn(label, action, id, title) {
                var b = document.createElement("button");
                b.type = "button";
                b.className = "btn sm";
                b.setAttribute("data-action", action);
                b.setAttribute("data-id", id);
                b.textContent = label;
                if (title) b.title = title;
                return b;
            }
            function renderPresets(force) {
                if (!hl.presets || !elPresets) return;
                renderCatPresets(force);
                var list = hl.presets.list();
                var status = hl.presets.status();
                var on = hl.presets.matching();
                var cpMap = hl.catPresets ? hl.catPresets.get().map : {};
                var key = JSON.stringify([list.map(function (p) { return [p.id, p.name]; }), on, presetRenaming, status, cpMap]);
                if (!force && key === presetsKey) return;
                presetsKey = key;
                var notice = root.querySelector('[data-role="preset-notice"]');
                var msg = status.error
                    ? status.error + ". Presets can't be read or saved until you reset them."
                    : status.skipped
                      ? status.skipped + (status.skipped === 1 ? " saved preset was" : " saved presets were") + " unreadable and skipped."
                      : "";
                root.querySelector('[data-role="preset-notice-text"]').textContent = msg;
                if (msg) notice.removeAttribute("hidden"); else notice.setAttribute("hidden", "");
                elPresets.textContent = "";
                list.forEach(function (p) {
                    var row = document.createElement("div");
                    row.className = "prow" + (p.id === on ? " on" : "");
                    row.setAttribute("role", "listitem");
                    row.setAttribute("data-preset-id", p.id);
                    if (p.id === on) row.setAttribute("aria-current", "true");
                    if (p.id === presetRenaming) {
                        var inp = document.createElement("input");
                        inp.type = "text";
                        inp.maxLength = 40;
                        inp.value = p.name;
                        inp.setAttribute("data-role", "preset-rename");
                        inp.setAttribute("data-id", p.id);
                        inp.setAttribute("aria-label", "New name for preset " + p.name);
                        row.appendChild(inp);
                        row.appendChild(presetBtn("OK", "preset-rename-ok", p.id));
                        row.appendChild(presetBtn("Cancel", "preset-rename-cancel", p.id));
                    } else {
                        var nm = document.createElement("span");
                        nm.className = "pname";
                        nm.textContent = p.name;
                        nm.title = p.name;
                        row.appendChild(nm);
                        var cats = hl.catPresets ? hl.catPresets.labelsFor(p.id) : [];
                        if (cats.length) {
                            var pc = document.createElement("span");
                            pc.className = "pcats";
                            pc.setAttribute("data-role", "preset-cats");
                            pc.textContent = cats.join(", ");
                            pc.title = "Auto-applied on: " + cats.join(", ");
                            row.appendChild(pc);
                        }
                        row.appendChild(presetBtn("Apply", "preset-apply", p.id, "Apply this preset's filters"));
                        row.appendChild(presetBtn("Rename", "preset-rename", p.id));
                        row.appendChild(presetBtn("Delete", "preset-delete", p.id));
                    }
                    elPresets.appendChild(row);
                });
                if (presetRenaming) {
                    var ri = elPresets.querySelector('[data-role="preset-rename"]');
                    if (ri) { ri.focus(); ri.select(); }
                }
            }

            // ---- per-category default presets (#25) ------------------------
            // One <select> per category (a preset may serve several); options built with textContent.
            var elCpMap = root.querySelector('[data-role="cpmap"]');
            var cpKey = null;
            function renderCatPresets(force) {
                if (!hl.catPresets || !hl.presets || !elCpMap) return;
                var list = hl.presets.list();
                var cp = hl.catPresets.get();
                // same presets: only sync values (keeps focus in a <select> the user is changing)
                var key = JSON.stringify(list.map(function (p) { return [p.id, p.name]; }));
                var rebuild = force || key !== cpKey;
                cpKey = key;
                var auto = root.querySelector('[data-cpauto]');
                if (auto) auto.checked = !!cp.auto;
                var sub = root.querySelector('[data-role="cp-sub"]');
                if (sub) {
                    sub.textContent = !list.length
                        ? "save a preset first, then pick one per category below"
                        : Object.keys(cp.map).length
                          ? "apply a preset when you open a category page; editing filters there wins for this tab"
                          : "pick a preset for a category below to use this";
                }
                if (!rebuild) {
                    elCpMap.querySelectorAll("select[data-cpcat]").forEach(function (sel) {
                        var v = cp.map[sel.getAttribute("data-cpcat")] || "";
                        if (sel.value !== v) sel.value = v;
                    });
                    return;
                }
                elCpMap.textContent = "";
                hl.catPresets.categories().forEach(function (c) {
                    var lab = document.createElement("label");
                    lab.setAttribute("for", "rbhl-cp-" + c.id);
                    lab.textContent = c.label;
                    var sel = document.createElement("select");
                    sel.id = "rbhl-cp-" + c.id;
                    sel.setAttribute("data-cpcat", c.id);
                    sel.disabled = !list.length;
                    var none = document.createElement("option");
                    none.value = "";
                    none.textContent = "\u2014 none \u2014";
                    sel.appendChild(none);
                    list.forEach(function (p) {
                        var o = document.createElement("option");
                        o.value = p.id;
                        o.textContent = p.name;
                        sel.appendChild(o);
                    });
                    sel.value = cp.map[c.id] || "";
                    elCpMap.appendChild(lab);
                    elCpMap.appendChild(sel);
                });
            }
            function dispatchCatPreset(cat, presetId) {
                if (!hl.catPresets) return;
                var r = hl.catPresets.set(cat, presetId);
                presetError(r && r.error);
                renderPresets();
                syncFilters();
                refreshCounter();
            }
            function dispatchCatAuto(on) {
                if (!hl.catPresets) return;
                hl.catPresets.setAuto(!!on);
                renderPresets();
                syncFilters();
                refreshCounter();
            }
            // "Auto-applied <preset> for <category> · undo" in the filter section
            function renderCatNote() {
                var note = root.querySelector('[data-role="cp-note"]');
                if (!note) return;
                var a = hl.catPresets ? hl.catPresets.applied() : null;
                if (!a) {
                    note.setAttribute("hidden", "");
                    return;
                }
                // preset in use -> "undo"; this tab's own filters for the category -> "use preset again"
                root.querySelector('[data-role="cp-note-text"]').textContent = a.overridden
                    ? "Your filters for " + a.label + " in this tab (preset \u201c" + a.name + "\u201d)"
                    : "Auto-applied preset \u201c" + a.name + "\u201d for " + a.label;
                var u = root.querySelector('[data-role="cp-undo"]');
                if (u) u.hidden = !!a.overridden;
                var g = root.querySelector('[data-role="cp-reuse"]');
                if (g) g.hidden = !a.overridden;
                note.removeAttribute("hidden");
            }
            function listPresets() {
                return hl.presets ? hl.presets.list() : [];
            }
            // apply = setFilterState(preset.filters): every row is re-checked now, later appends use it too
            function applyPreset(id) {
                if (!hl.presets) return null;
                var p = null;
                listPresets().forEach(function (q) { if (q.id === id) p = q; });
                if (!p) return null;
                presetError("");
                return setFilterState(p.filters);
            }
            function presetAction(action, id) {
                if (!hl.presets) return;
                var r = null;
                if (action === "preset-save") {
                    r = hl.presets.save(elPresetName ? elPresetName.value : "");
                    if (!r.error && elPresetName) elPresetName.value = "";
                } else if (action === "preset-apply") {
                    // #25: like a manual edit, this tab's override on a page with an active category preset
                    applyPreset(id);
                } else if (action === "preset-rename") {
                    presetRenaming = id;
                } else if (action === "preset-rename-cancel") {
                    presetRenaming = "";
                } else if (action === "preset-rename-ok") {
                    var ri = elPresets.querySelector('[data-role="preset-rename"]');
                    r = hl.presets.rename(id, ri ? ri.value : "");
                    if (!r.error) presetRenaming = "";
                } else if (action === "preset-delete") {
                    r = hl.presets.remove(id);
                    if (presetRenaming === id) presetRenaming = "";
                } else if (action === "presets-reset") {
                    hl.presets.reset();
                    presetRenaming = "";
                }
                presetError(r && r.error);
                renderPresets(true);
                if (action === "preset-delete" || action === "presets-reset") {
                    // #25: a deleted category preset no longer applies: the panel shows the page's filters now
                    syncFilters();
                    refreshCounter();
                }
            }
            renderPresets();

            // ---- live counter (updated on every highlight pass) ----------
            var elTotal = root.querySelector('[data-role="count-total"]');
            var elHl = root.querySelector('[data-role="count-hl"]');
            var elHidden = root.querySelector('[data-role="count-hidden"]');
            var elLegend = root.querySelector('[data-role="legend"]');
            var elLegendBtn = root.querySelector(".legend-btn");
            function refreshLegend() {
                try {
                    var s = hl.settings;
                    var entries = hl.legendEntries(s.threshold, hl.getMax ? hl.getMax() : s.threshold, s.color, s.palette);
                    elLegend.textContent = "";
                    entries.forEach(function (e) {
                        var item = document.createElement("div");
                        item.className = "item";
                        item.setAttribute("data-tier", e.tier);
                        var sw = document.createElement("span");
                        sw.className = "sw";
                        sw.style.background = e.bg;
                        sw.setAttribute("aria-hidden", "true");
                        var tx = document.createElement("span");
                        tx.textContent = e.label;
                        item.appendChild(sw);
                        item.appendChild(tx);
                        elLegend.appendChild(item);
                    });
                } catch (e) {}
            }
            function toggleLegend() {
                var open = elLegend.hasAttribute("hidden");
                if (open) elLegend.removeAttribute("hidden"); else elLegend.setAttribute("hidden", "");
                elLegendBtn.setAttribute("aria-expanded", open ? "true" : "false");
                elLegendBtn.setAttribute("aria-label", open ? "Hide color legend" : "Show color legend");
            }
            // ---- counts outside the modal: FAB tail (#45) + summary bar (#11) ----
            var elFabCount = root.querySelector('[data-role="fab-count"]');
            var FAB_TITLE = fab.getAttribute("title");
            // per-row parsed seeders / size, so a refresh after an append only parses the new rows.
            // Keyed by the row's cell count: injected columns (Thumbnails, ML DL) shift the indexes.
            var sumCache = new WeakMap();
            function rowSummaryValues(row, cols) {
                var tds = row.cells;
                var c = sumCache.get(row);
                if (c && c.n === tds.length) return c;
                var si = cols.seeders;
                var zi = cols.size;
                c = {
                    n: tds.length,
                    s: si >= 0 && tds[si] ? rbSumParseSeeders(tds[si].textContent) : NaN,
                    b: zi >= 0 && tds[zi] ? rbSumParseSize(tds[zi].textContent) : NaN,
                };
                sumCache.set(row, c);
                return c;
            }
            // one walk over the loaded rows; visibility from our own attributes (no layout reads):
            // hide-below/spam (data-rb-below), filter panel #8 (data-rb-filtered), ignored, inline display
            function collectSummaryRows() {
                var showIgn = !!hl.settings.showIgnored;
                var colCache = new Map();
                var out = [];
                var rows = document.querySelectorAll(".lista2t > tbody > tr.lista2");
                for (var i = 0; i < rows.length; i++) {
                    var row = rows[i];
                    var table = row.parentNode.parentNode;
                    var cols = colCache.get(table);
                    if (!cols) colCache.set(table, (cols = exportColumnMap(row)));
                    var v = rowSummaryValues(row, cols);
                    var ds = row.dataset;
                    out.push({
                        seeders: v.s,
                        size: v.b,
                        hl: ds.rbHl === "1",
                        visible: ds.rbBelow !== "1" && ds.rbFiltered !== "1" && row.style.display !== "none" && !(ds.rbIgn === "1" && !showIgn),
                    });
                }
                return out;
            }
            var SUMMARY_ID = "rbhl-summary";
            function ensureSummaryStyle() {
                if (document.getElementById(SUMMARY_ID + "-style")) return;
                var st = document.createElement("style");
                st.id = SUMMARY_ID + "-style";
                st.textContent =
                    "#" + SUMMARY_ID + " { box-sizing:border-box; margin:4px 0; padding:3px 8px; font:11px/1.5 Tahoma,Verdana,Arial,sans-serif;" +
                    " color:#444; background:rgba(0,0,0,0.035); border:1px solid rgba(0,0,0,0.09); border-radius:4px; text-align:left; }";
                (document.head || document.documentElement).appendChild(st);
            }
            var elSummary = null;
            function renderSummary(stats) {
                var table = document.querySelector("table.lista2t");
                if (!hl.settings.summaryBar || !table || !stats.loaded || !table.parentNode) {
                    if (elSummary) elSummary.style.display = "none";
                    return;
                }
                if (!elSummary) {
                    ensureSummaryStyle();
                    elSummary = document.createElement("div");
                    elSummary.id = SUMMARY_ID;
                }
                // sits directly above the table, outside it: no effect on table layout or columns
                if (elSummary.nextElementSibling !== table) table.parentNode.insertBefore(elSummary, table);
                var text = rbSummaryText(stats);
                if (elSummary.textContent !== text) elSummary.textContent = text;
                elSummary.setAttribute("data-loaded", stats.loaded);
                elSummary.setAttribute("data-visible", stats.visible);
                elSummary.setAttribute("data-hl", stats.highlighted);
                elSummary.style.display = "";
            }
            function renderFabCount(highlighted, total) {
                var text = hl.settings.fabCounter ? rbFabCountText(highlighted, total) : "";
                if (!text) {
                    elFabCount.hidden = true;
                    fab.setAttribute("title", FAB_TITLE);
                    return;
                }
                var parts = text.split(" / ");
                elFabCount.textContent = "";
                var num = document.createElement("span");
                num.className = "num";
                num.textContent = parts[0];
                elFabCount.appendChild(num);
                elFabCount.appendChild(document.createTextNode(" / " + parts[1]));
                elFabCount.hidden = false;
                // the tail is aria-hidden: carry the numbers on the button's own title
                fab.setAttribute("title", FAB_TITLE + " — " + parts[0] + " highlighted of " + parts[1] + " rows");
            }
            function refreshCounter() {
                refreshFrame = 0;
                refreshLegend();
                try {
                    var stats = rbSummaryStats(collectSummaryRows());
                    elTotal.textContent = stats.loaded;
                    elHl.textContent = stats.highlighted;
                    elHidden.textContent = document.querySelectorAll('.lista2t > tbody > tr.lista2[data-rb-below="1"], .lista2t > tbody > tr.lista2[data-rb-filtered="1"]').length;
                    renderFabCount(stats.highlighted, stats.loaded);
                    renderSummary(stats);
                    var ic = root.querySelector('[data-role="ign-count"]');
                    if (ic && hl.seen) ic.textContent = hl.seen.count() + " ignored";
                    renderFilterStatus();
                } catch (e) {}
            }
            // highlighter passes (appends, sort, page swaps) call this: at most one refresh per frame
            var refreshFrame = 0;
            function scheduleRefresh() {
                if (refreshFrame) return;
                refreshFrame = typeof window.requestAnimationFrame === "function"
                    ? window.requestAnimationFrame(refreshCounter)
                    : setTimeout(refreshCounter, 50);
            }
            // Pipe into the existing __rbhl handle so the highlighter pass
            // keeps the counter fresh for free.
            try {
                var origReHL = hl.reHighlight;
                hl.reHighlight = function () {
                    var r = origReHL.apply(hl, arguments);
                    refreshCounter();
                    return r;
                };
            } catch (e) {}
            refreshCounter();

            // ---- open / close --------------------------------------------
            function openPanel() {
                panel.classList.add("open");
                overlay.classList.add("open");
                fab.classList.add("is-open");
                fab.setAttribute("aria-expanded", "true");
                // Refresh GM_config-mirrored toggles in case they changed elsewhere
                root.querySelectorAll("[data-gmckey]").forEach(function (el) {
                    el.checked = !!gmcGet(el.dataset.gmckey);
                });
                syncFilters();
                refreshCounter();
            }
            function closePanel() {
                panel.classList.remove("open");
                overlay.classList.remove("open");
                fab.classList.remove("is-open");
                fab.setAttribute("aria-expanded", "false");
            }
            function togglePanel() {
                if (panel.classList.contains("open")) closePanel(); else openPanel();
            }

            // ---- DELEGATED handlers (PAGE-WORLD via injected <script>) ---
            //
            // History of this binding:
            //   - v6.2.2 bound a click listener directly to fab.
            //   - v6.2.3 moved to a single delegated click listener on `root`
            //     (the shadow root).
            //   - v6.2.7 moved to `document` with composedPath().
            //   - v6.2.7 (this version) injects a <script> tag whose contents
            //     run in PAGE WORLD, registering the listeners there.
            //
            // Why page-world: with @grant unsafeWindow, the userscript runs
            // in a Tampermonkey sandbox. Empirically, click events that
            // ORIGINATE inside our shadow root don't reach sandbox-registered
            // listeners — even on document. Mousetrap's Ctrl+/ keydown works
            // because that event originates in light DOM. The fix is to
            // register the click handler from page-world context, where
            // cross-shadow events arrive normally.

            // ---- panel API exposed via unsafeWindow ----------------------
            // The page-world delegated listeners (injected below) call into
            // these methods. Mousetrap Ctrl+/ also calls __rbhlPanel.toggle().
            unsafeWindow.__rbhlPanel = {
                open: openPanel,
                close: closePanel,
                toggle: togglePanel,
                refreshCounter: refreshCounter,
                scheduleRefresh: scheduleRefresh,
                exportVisible: exportVisible,
                // filter state (#8): a plain { v: 1, ... } object; presets (#10) snapshot / restore it
                getFilterState: getFilterState,
                setFilterState: setFilterState,
                dispatchFilter: dispatchFilter,
                // saved presets (#10): [{ id, name, filters, created }] / apply one by id (#25 reuses these)
                listPresets: listPresets,
                applyPreset: applyPreset,
                // per-category default presets (#25)
                dispatchCatPreset: dispatchCatPreset,
                dispatchCatAuto: dispatchCatAuto,
                isOpen: function () { return panel.classList.contains("open"); },
                // Called by page-world click handler with the data-action value.
                dispatchAction: function (action, id) {
                    if (/^presets?-/.test(action)) presetAction(action, id);
                    else if (action === "toggle") togglePanel();
                    else if (action === "close") closePanel();
                    else if (action === "clear-seen") {
                        hl.seen.clear();
                        refreshCounter();
                    }
                    else if (action === "legend") toggleLegend();
                    else if (action === "filters-reset") {
                        setFilterState(hl.filters ? hl.filters.defaults() : null);
                    } else if (action === "catpreset-undo" || action === "catpreset-reuse") {
                        if (hl.catPresets) hl.catPresets[action === "catpreset-undo" ? "undo" : "reuse"]();
                        syncFilters();
                        refreshCounter();
                    }
                    else if (action === "open-legacy") {
                        closePanel();
                        try { GM_config.open(); } catch (err) {}
                    } else if (action === "export-json" || action === "export-csv" || action === "export-copy") {
                        exportVisible(action.slice(7));
                    } else if (action === "reset") {
                        hl.settings.enabled = true;
                        hl.settings.threshold = 100;
                        hl.settings.color = "#c0edc8";
                        hl.settings.palette = "single";
                        hl.settings.hideBelow = false;
                        hl.settings.autoScrollAssist = true;
                        hl.settings.spamEnabled = true;
                        hl.settings.spamHide = false;
                        hl.settings.spamThreshold = 60;
                        hl.settings.spamKeywords = "";
                        hl.settings.highlightTerms = true;
                        hl.settings.fabCounter = true;
                        hl.settings.summaryBar = true;
                        syncFromSettings();
                        hl.apply();
                        if (searchBox) updateSearch();
                        refreshCounter();
                    }
                },
                // Called by page-world input/change handler. `key` is either
                // a highlighter setting key (data-key, isGmc=false) or a
                // GM_config key (data-gmckey, isGmc=true).
                setHideBelow: function (v) {
                    hl.settings.hideBelow = !!v;
                    syncFromSettings();
                    hl.apply();
                    refreshCounter();
                },
                dispatchSetting: function (key, value, isGmc) {
                    if (isGmc) {
                        gmcSet(key, value);
                        var hintEl = root.querySelector(".hint");
                        if (hintEl) {
                            hintEl.textContent =
                                "Reload page for enhancer toggle to take effect.";
                        }
                    } else {
                        hl.settings[key] = value;
                        hl.apply();
                        if (key === "highlightTerms" && searchBox) updateSearch();
                        refreshCounter();
                    }
                },
            };

            // ---- inject page-world delegation ---------------------------
            (function injectPageWorldDelegation() {
                var s = document.createElement("script");
                s.setAttribute("data-rbhl-injected", "1");
                s.textContent = "(" + (function () {
                    var host = document.getElementById("rbhl-host");
                    if (!host) return;
                    function findInPath(e, attrName) {
                        var path = e.composedPath ? e.composedPath() : [];
                        if (!path.length || path.indexOf(host) === -1) return null;
                        for (var i = 0; i < path.length; i++) {
                            var el = path[i];
                            if (el === host) break;
                            if (el && el.dataset && el.dataset[attrName]) return el;
                        }
                        return null;
                    }
                    document.addEventListener("click", function (e) {
                        var actor = findInPath(e, "action");
                        if (!actor) return;
                        if (window.__rbhlPanel && window.__rbhlPanel.dispatchAction) {
                            window.__rbhlPanel.dispatchAction(actor.dataset.action, actor.dataset.id);
                        }
                    }, false);
                    function handleSettingChange(e) {
                        var path = e.composedPath ? e.composedPath() : [];
                        if (path.indexOf(host) === -1) return;
                        var t = path[0];
                        if (!t || !t.dataset || !window.__rbhlPanel) return;
                        var key = t.dataset.key;
                        var gmckey = t.dataset.gmckey;
                        if (t.dataset.cpcat) {
                            window.__rbhlPanel.dispatchCatPreset(t.dataset.cpcat, t.value);
                        } else if (t.dataset.cpauto) {
                            window.__rbhlPanel.dispatchCatAuto(t.checked);
                        } else if (t.dataset.fkey) {
                            // idempotent (sets, never toggles): input + change for one edit is harmless
                            window.__rbhlPanel.dispatchFilter(t.dataset.fkey, t.type === "checkbox" ? t.checked : t.value, t.dataset.cat);
                        } else if (key) {
                            var v = t.type === "checkbox" ? t.checked : t.value;
                            window.__rbhlPanel.dispatchSetting(key, v, false);
                        } else if (gmckey) {
                            window.__rbhlPanel.dispatchSetting(gmckey, t.checked, true);
                        }
                    }
                    document.addEventListener("input", handleSettingChange, false);
                    document.addEventListener("change", handleSettingChange, false);
                }).toString() + ")();";
                (document.head || document.documentElement).appendChild(s);
                // Script ran synchronously by appendChild's return; remove the
                // tag to keep the DOM tidy.
                s.remove();
            })();

            // ---- keyboard (sandbox keydown listeners DO fire) ------------
            // Esc closes when modal is open. Ctrl+/ is handled by Mousetrap
            // earlier in the main IIFE.
            document.addEventListener("keydown", function (e) {
                // preset name boxes: Enter saves / confirms a rename, Esc cancels a rename
                var t = e.composedPath ? e.composedPath()[0] : e.target;
                var role = t && t.getAttribute ? t.getAttribute("data-role") : "";
                if (role === "preset-name" || role === "preset-rename") {
                    if (e.key === "Enter") {
                        e.preventDefault();
                        presetAction(role === "preset-name" ? "preset-save" : "preset-rename-ok", t.getAttribute("data-id"));
                        return;
                    }
                    if (e.key === "Escape" && role === "preset-rename") {
                        e.preventDefault();
                        presetAction("preset-rename-cancel");
                        return;
                    }
                }
                if (e.key === "Escape" && panel.classList.contains("open")) {
                    e.preventDefault();
                    closePanel();
                }
            });
        }

        if (document.body) {
            bootstrap();
        } else {
            document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
        }
    })();
})();

// == below are general helper functions, not specific to this script ==

// @@proxy-begin
// DuckDuckGo proxy
class DDG {
    static get color() {
        return "#FFA500";
    }

    static test(url) {
        return /^https:\/\/proxy\.duckduckgo\.com/.test(url);
    }

    static proxy(url) {
        return DDG.test(url) || /^(javascript)/i.test(url)
            ? url
            : `https://proxy.duckduckgo.com/iu/?u=${encodeURIComponent(url)}&f=1`;
    }

    static reverse(url) {
        // if (isZscalarUrl(url)) s = getOGZscalarUrl(url); // extra functionality:
        if (!DDG.test(url)) {
            return url;
        }
        return new URL(location.href).searchParams.get("u");
    }
}

/** pure: the src a description thumbnail should have; unchanged unless the opt-in is on */
function descriptionThumbSrc(src, enabled) {
    return enabled ? DDG.proxy(src) : src;
}
// @@proxy-end

function getGoogleImages(query) {
    if (typeof getGoogleImages.cache === "undefined") getGoogleImages.cache = {};

    if (Object.keys(getGoogleImages.cache).includes(query)) {
        console.log("getGoogleImages(): using cache for query:", query);
        return getGoogleImages[query];
    }

    return GM_fetch("https://www.google.com/search?q=" + encodeURIComponent(query) + "&tbm=isch", {
        headers: {
            accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9",
            "accept-language": "en-US,en;q=0.9,ar;q=0.8",
        },
        referrer: "https://www.google.com/",
        referrerPolicy: "origin",
        body: null,
        method: "GET",
        mode: "cors",
        credentials: "include",
    })
        .then((response) => response.text())
        .then((text) => {
            let result;
            const doc = new DOMParser().parseFromString(text, "text/html");
            try {
                result = parse_AF_initDataCallback(doc);
                getGoogleImages[query] = result;
            } catch (e) {
                console.warn("parse_AF_initDataCallback failed for query:", query, e);
                result = {};
            }

            return result;
        });
}

// this parses the google images search results
function parse_AF_initDataCallback(doc) {
    var metasMap = {};
    var data = Array.from(doc.querySelectorAll("script[nonce]"))
        .map((s) => s.innerText)
        .filter((t) => /^AF_initDataCallback/.test(t))
        .map((t) => eval(t.replace(/^AF_initDataCallback/, "")).data)
        .filter((d) => d && d.length && d.reduce((acc, el) => acc || (el && el.length)));
    var entry = data.slice(-1)[0];
    if (!entry) return metasMap;
    try {
        var imgMetas = entry[31][0][12][2].map((meta) => meta[1]); // confirmed
    } catch (error) {
        // var imgMetas = entry[56][1][0][0][1][0].map(x => x[0][0]['444383007'][1]);
        try {
            var imgMetas = entry[56][1][0][0][1][0].map((x) => Object.values(x[0][0])[0][1]);
        } catch (error2) {
            var imgMetas = entry[56][1][0].pop()[1][0].map((x) => Object.values(x[0][0])[0][1]);
        }
    }

    var metas = imgMetas
        .map((meta) => {
            try {
                const rg_meta = {
                    id: "", // thumbnail
                    tu: "",
                    th: "",
                    tw: "", // original
                    ou: "",
                    oh: "",
                    ow: "", // site and name
                    pt: "",
                    st: "", // titles
                    ity: "",
                    rh: "IMAGE_HOST",
                    ru: "IMAGE_SOURCE",
                };

                rg_meta.id = meta[1];
                [rg_meta.tu, rg_meta.th, rg_meta.tw] = meta[2];
                [rg_meta.ou, rg_meta.oh, rg_meta.ow] = meta[3];

                try {
                    const siteAndNameInfo = meta[9] || meta[11] || meta[23];
                    if (siteAndNameInfo[2003]) {
                        rg_meta.pt = siteAndNameInfo[2003][3];
                    } else {
                        rg_meta.pt = siteAndNameInfo[2003][2];
                    }

                    try {
                        rg_meta.st = siteAndNameInfo[183836587][0]; // infolink TODO: doublecheck
                    } catch (error) {
                        try {
                            rg_meta.st = siteAndNameInfo[2003][2]; // infolink TODO: doublecheck
                        } catch (error) {}
                    }
                } catch (error) {
                    console.warn(error);
                }

                return rg_meta;
            } catch (e) {
                console.warn(e);
            }
        })
        .filter((meta) => !!meta);

    metasMap = Object.fromEntries(metas.map((meta) => [meta.id, meta])); // same as metas, but is an object with the "id" as the key

    parse_AF_initDataCallback.metasMap = metasMap;
    return metasMap;
}

function getImagesFromUrl(url) {
    // List of possible image extensions
    const imageExtensions = ["jpg", "jpeg", "png", "gif", "webp", "tiff"];

    // Get the extension of the URL
    const urlExtension = url.split(".").pop();

    // Check if the URL is an image URL
    if (imageExtensions.includes(urlExtension)) {
        return Promise.resolve([url]);
    } else {
        // If it's not an image URL, attempt to fetch images from the webpage
        return GM_fetch(url)
            .then((response) => response.text())
            .then((html) => {
                const parser = new DOMParser();
                const doc = parser.parseFromString(html, "text/html");
                const images = Array.from(doc.images).map((img) => img.src);
                return images;
            })
            .catch((err) => {
                console.error("Failed to fetch webpage: ", err);
                return [];
            });
    }
}

const DESCRIPTION_IMG_SELECTOR = "#description > a > img, a.description-tb > img, td.lista img.descrimg";

function proxifyDescriptionThumbnails() {
    // opt-in since v6.5.1: off by default (ENABLE_IMAGE_PROXY, reload required)
    if (!GM_config.get("ENABLE_IMAGE_PROXY", false)) return;
    document.querySelectorAll(DESCRIPTION_IMG_SELECTOR).forEach((img) => {
        const cur = img.getAttribute("src");
        if (!cur || /^data:/i.test(cur) || DDG.test(cur)) return; // never double-proxy
        img.src = descriptionThumbSrc(img.src, true);
    });
}

/** torrent detail pages only: proxify once at load, and again only if the page adds images later */
function installDescriptionProxy() {
    try {
        if (!/\/torrent\//.test(location.pathname)) return;
        if (!GM_config.get("ENABLE_IMAGE_PROXY", false)) return;
        proxifyDescriptionThumbnails();
        const mo = new MutationObserver((muts) => {
            for (const m of muts) {
                for (const n of m.addedNodes) {
                    if (n.nodeType === 1 && (n.matches?.("img") || n.querySelector?.("img"))) {
                        proxifyDescriptionThumbnails();
                        return;
                    }
                }
            }
        });
        mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) {
        console.error("image proxy:", e);
    }
}

function replaceAllImageHosts(imgs = null) {
    if (!imgs || !imgs.length) {
        imgs = [];
    }
    const collectedImgs = [];
    // fullres for imgprime.com
    // link:    https://imgprime.com/imga-u/b/2019/04/02/5ca35d660e76e.jpeg.html
    // img:     https://imgprime.com/u/b/2019/04/02/5ca35d660e76e.jpeg
    collectedImgs.concat(
        replaceImageHostImageWithOriginal("https://imgprime.com/", {
            "imga-": "",
            ".html": "",
            "/small/": "/big/",
            "/u/s/": "/u/b/",
            imgs,
        })
    );
    // imagecurl.com
    collectedImgs.concat(replaceImageHostImageWithOriginal("https://imagecurl.com/images/", { _thumb: "", imgs }));
    // imagefruit.com
    collectedImgs.concat(replaceImageHostImageWithOriginal("/tn/t", { "/tn/t": "/tn/i", imgs }));
    // 22pixx.xyz
    collectedImgs.concat(
        replaceImageHostImageWithOriginal("https://22pixx.xyz/", {
            "22pixx.xyz/os/": "22pixx.xyz/o/",
            "22pixx.xyz/s/": "22pixx.xyz/i/",
            "22pixx.xyz/rs/": "22pixx.xyz/r/",
            "22pixx.xyz/as/": "22pixx.xyz/a/",
            imgs,
        })
    );
    // trueimg.xyz
    collectedImgs.concat(
        replaceImageHostImageWithOriginal("https://trueimg.xyz/s/", {
            "trueimg.xyz/s/": "trueimg.xyz/b/",
            imgs,
        })
    );
    // trueimg.xyz
    collectedImgs.concat(
        replaceImageHostImageWithOriginal("https://imgtaxi.com/images/small/", {
            "https://imgtaxi.com/images/small/": "https://imgtaxi.com/images/big/",
            imgs,
        })
    );

    collectedImgs.concat(
        replaceImageHostImageWithOriginal("http://pictureme.xyz/upload/big/", {
            "http://pictureme.xyz/upload/small/": "http://pictureme.xyz/upload/big/",
            imgs,
        })
    );
    collectedImgs.concat(
        replaceImageHostImageWithOriginal("/upload/small/", {
            "/upload/small/": "/upload/big/",
            imgs,
        })
    );
    // (#36) Ported from upstream FarisHijazi/Rarbg-Enhancer-UserScript: rules
    // for hosts that started using `.com/i-1/` and `/1s/` for thumbnail variants.
    collectedImgs.concat(
        replaceImageHostImageWithOriginal(".com/i-1/", {
            ".com/i-1/": ".com/1/",
            imgs,
        })
    );
    collectedImgs.concat(
        replaceImageHostImageWithOriginal("/1s/", {
            "/1s/": "/1/",
            imgs,
        })
    );
    collectedImgs.concat(
        replaceImageHostImageWithOriginal(".th.jpg", {
            ".th.jpg": ".jpg",
            imgs,
        })
    );
    collectedImgs.concat(
        replaceImageHostImageWithOriginal(".md.jpg", {
            ".md.jpg": ".jpg",
            imgs,
        })
    );
    collectedImgs.concat(
        replaceImageHostImageWithOriginal("http", {
            "imga-": "",
            ".html": "",
            "/small/": "/big/",
            "/u/s/": "/u/b/",
            imgs,
        })
    );

    // remove any image that is from the BLACKLISTED_IMG_URLS
    [].filter
        .call(document.querySelectorAll("img"), (img) => BLACKLISTED_IMG_URLS.has(img.src))
        .forEach((img) => img.remove());

    // proxifyDescriptionThumbnails();
    if (!!imgs && imgs.length) {
        return imgs;
    } else {
        return collectedImgs;
    }
}

function unsafeEval(func, ...arguments) {
    const body = "return (" + func + ").apply(this, arguments)";
    unsafeWindow.Function(body).apply(unsafeWindow, arguments);
}

/**
 *
 * @param {Object} o Object to be reversed.
 * Note: that if there are multiple values in an entry, it will be stored as multiple keys each corresponding to the same key (duplication).
 */
function reverseMapping(o) {
    const r = {};

    for (const [k, v] of Object.entries(o)) {
        var values = [v];
        if (v instanceof Array) {
            values = v;
        }
        for (const val of values) {
            r[val] = k;
        }
    }
    return r;
}

/**
 * replaces common thumbnails to originals from hosting sites like imagecurl.com...
 *
 * @param {string} imgCommonUrl - the segment of the URL that's unique to this replacement, example: "https://imagecurl.com/images/"
 * @param {object|Function} replaceMethod - replaceMethod(src)->newSrc a function that passes back the new string or a replacement map
 */

function replaceImageHostImageWithOriginal(imgCommonUrl, replaceMethod, imgs = null) {
    const collectedImgs = [];
    if (!imgs || !imgs.length) {
        imgs = Array.from(document.querySelectorAll('img[src*="' + imgCommonUrl + '"]'));
    } else {
        imgs = imgs.filter((img) => img.src.includes(imgCommonUrl));
    }
    const callback =
        typeof replaceMethod === "function"
            ? replaceMethod
            : (src) => Object.entries(replaceMethod).reduce((acc, [k, v]) => acc.replace(k, v), src); // if object

    if (imgs.length === 0) {
        if (debug) console.debug("no images found for", imgCommonUrl);
        return imgs;
    }

    for (const img of imgs) {
        if (img) {
            collectedImgs.push(img);
            const fullres = callback(img.src);
            if (debug) console.log("replacing thumbnail:", img.src, "->", fullres, "\n", img);
            img.src = fullres;
            a = img.closest("a");
            if (a) a.href = fullres;
        }
    }
    if (!!imgs && imgs.length) {
        return imgs;
    } else {
        return collectedImgs;
    }
}

function matchSite(siteRegex) {
    const result = location.href.match(siteRegex);
    if (result && debug) console.debug("Site matched regex: " + siteRegex);
    return result;
}

function anchorClick(href, downloadValue, target) {
    downloadValue = downloadValue || "_untitled";
    var a = document.createElement("a");
    a.setAttribute("href", href);
    a.setAttribute("download", downloadValue);
    a.target = target;
    document.body.appendChild(a);
    a.click();
    a.remove();
}

function removeDoubleSpaces(str) {
    return !!str ? str.replace(/(\s\s+)/g, " ") : str;
}

function clearSymbolsFromString(str) {
    function clearDatesFromString(str) {
        return !!str ? removeDoubleSpaces(str.replace(/\d+([.\-])(\d+)([.\-])\d*/g, " ")) : str;
    }

    return (
        str &&
        removeDoubleSpaces(
            clearDatesFromString(str)
                .replace(/[-!$%^&*()_+|~=`{}\[\]";'<>?,.\/]|(\s\s+)/gim, " ")
                .replace(
                    /rarbg|\.com|#|x264|DVDRip|720p|1080p|2160p|MP4|IMAGESET|FuGLi|SD|KLEENEX|BRRip|XviD|MP3|XVID|BluRay|HAAC|WEBRip|DHD|rartv|KTR|YAPG|[^0-9a-zA-z]/gi,
                    " "
                )
        ).trim()
    );
}

function makeTextFile(text) {
    const data = new Blob([text], { type: "text/plain" });
    var textFile = null;
    // If we are replacing a previously generated file we need to manually revoke the object URL to avoid memory leaks.
    if (textFile !== null) window.URL.revokeObjectURL(textFile);
    return window.URL.createObjectURL(data);
}

/** Create an element by HTML.
 example:   var myAnchor = createElement('<a href="https://example.com">Go to example.com</a>');*/
function createElement(html) {
    return $(html)[0];
}

function getElementsByXPath(xpath, parent) {
    const results = [];
    const query = document.evaluate(xpath, parent || document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);

    for (let i = 0, length = query.snapshotLength; i < length; ++i) {
        results.push(query.snapshotItem(i));
    }
    return results;
}

function addCss(cssStr, id = "") {
    // check if already exists
    const style = (id && document.getElementById(id)) || document.createElement("style");

    if (style.styleSheet) {
        style.styleSheet.cssText = cssStr;
    } else {
        style.innerText = cssStr;
    }
    if (!!id) {
        style.id = id;
    }
    style.classList.add("addCss");
    return document.getElementsByTagName("head")[0].appendChild(style);
}

function sanitizeHTML(html) {
    return new DOMParser().parseFromString(html, "text/html");
}

function fetchDoc(url) {
    return fetch(url, {
        credentials: "include",
        headers: {
            accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3",
            "accept-language": "en-US,en;q=0.9",
            "cache-control": "no-cache",
            pragma: "no-cache",
            "sec-fetch-mode": "navigate",
            "sec-fetch-site": "same-origin",
            "sec-fetch-user": "?1",
            "upgrade-insecure-requests": "1",
        },
        referrerPolicy: "no-referrer-when-downgrade",
        body: null,
        method: "GET",
        mode: "cors",
    })
        .then((res) => res.text())
        .then((html) => {
            const doc = new DOMParser().parseFromString(html, "text/html");
            return doc;
        });
}

function relativeToAbsoluteURL(url, base = null) {
    if (!base) base = document.baseURI;
    if ("string" !== typeof url || url == null) {
        return null; // wrong or empty url
    } else if (url.match(/^[a-z]+\:\/\//i)) {
        return url; // url is absolute already
    } else if (url.match(/^\/\//)) {
        return "http:" + url; // url is absolute already
    } else if (url.match(/^[a-z]+\:/i)) {
        return url; // data URI, mailto:, tel:, etc.
    } else if ("string" !== typeof base) {
        var a = document.createElement("a");
        a.href = url; // try to resolve url without base
        if (!a.pathname) {
            return null; // url not valid
        }
        return "http://" + url;
    } else {
        base = relativeToAbsoluteURL(base); // check base
        if (base === null) {
            return null; // wrong base
        }
    }
    var a = document.createElement("a");
    a.href = base;

    if (url[0] === "/") {
        base = []; // rooted path
    } else {
        base = a.pathname.split("/"); // relative path
        base.pop();
    }
    url = url.split("/");
    for (var i = 0; i < url.length; ++i) {
        if (url[i] === ".") {
            // current directory
            continue;
        }
        if (url[i] === "..") {
            // parent directory
            if ("undefined" === typeof base.pop() || base.length === 0) {
                return null; // wrong url accessing non-existing parent directories
            }
        } else {
            // child directory
            base.push(url[i]);
        }
    }
    return a.protocol + "//" + a.hostname + base.join("/");
}

function fetchB64ImgUrl(url, opts) {
    return new Promise((resolve, reject) => {
        GM_xmlhttpRequest({
            method: "GET",
            url: url || "http://static.jsbin.com/images/dave.min.svg?4.1.4",
            onload: function (resp) {
                // resolve(resp);

                var binResp = customBase64Encode(resp.responseText);
                resolve("data:image/png;base64," + binResp);
            },
            overrideMimeType: "text/plain; charset=x-user-defined",
        });
    });

    function customBase64Encode(inputStr) {
        var bbLen = 3,
            enCharLen = 4,
            inpLen = inputStr.length,
            inx = 0,
            jnx,
            keyStr = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz" + "0123456789+/=",
            output = "",
            paddingBytes = 0;
        var bytebuffer = new Array(bbLen),
            encodedCharIndexes = new Array(enCharLen);

        while (inx < inpLen) {
            for (jnx = 0; jnx < bbLen; ++jnx) {
                /*--- Throw away high-order byte, as documented at:
                  https://developer.mozilla.org/En/Using_XMLHttpRequest#Handling_binary_data
                */
                if (inx < inpLen) {
                    bytebuffer[jnx] = inputStr.charCodeAt(inx++) & 0xff;
                } else {
                    bytebuffer[jnx] = 0;
                }
            }

            /*--- Get each encoded character, 6 bits at a time.
                index 0: first  6 bits
                index 1: second 6 bits
                            (2 least significant bits from inputStr byte 1
                             + 4 most significant bits from byte 2)
                index 2: third  6 bits
                            (4 least significant bits from inputStr byte 2
                             + 2 most significant bits from byte 3)
                index 3: forth  6 bits (6 least significant bits from inputStr byte 3)
            */
            encodedCharIndexes[0] = bytebuffer[0] >> 2;
            encodedCharIndexes[1] = ((bytebuffer[0] & 0x3) << 4) | (bytebuffer[1] >> 4);
            encodedCharIndexes[2] = ((bytebuffer[1] & 0x0f) << 2) | (bytebuffer[2] >> 6);
            encodedCharIndexes[3] = bytebuffer[2] & 0x3f;

            //--- Determine whether padding happened, and adjust accordingly.
            paddingBytes = inx - (inpLen - 1);
            switch (paddingBytes) {
                case 1:
                    // Set last character to padding char
                    encodedCharIndexes[3] = 64;
                    break;
                case 2:
                    // Set last 2 characters to padding char
                    encodedCharIndexes[3] = 64;
                    encodedCharIndexes[2] = 64;
                    break;
                default:
                    break; // No padding - proceed
            }

            /*--- Now grab each appropriate character out of our keystring,
                based on our index array and append it to the output string.
            */
            for (jnx = 0; jnx < enCharLen; ++jnx) output += keyStr.charAt(encodedCharIndexes[jnx]);
        }
        return output;
    }
}
function isInViewport(element) {
    var rect = element.getBoundingClientRect();
    var windowHeight = window.innerHeight || document.documentElement.clientHeight;
    var windowWidth = window.innerWidth || document.documentElement.clientWidth;

    return rect.top >= 0 && rect.left >= 0 && rect.bottom <= windowHeight && rect.right <= windowWidth;
}

installDescriptionProxy();
