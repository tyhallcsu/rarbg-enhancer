// Static server for the live rargb.to fixtures (test/fixtures/live, captured 2026-12-06).
// No dependencies beyond node:http. The loader routes https://rargb.to/* here, so the
// userscript runs under the real origin and its same-origin fetches land on this server.
//
//   /torrents.php            -> rargb-torrents-php-p1.html   (pager links /torrents.php/N/)
//   /torrents.php/2/         -> rargb-torrents-php-p2-broken.html (the real site's 0-row "Index page")
//   /torrents/2/             -> rargb-torrents-p2.html
//   /torrents/3/             -> 404
//   /movies/                 -> rargb-movies-p1.html
//   /movies/hevc+x265/       -> rargb-movies-p1.html (a subcategory listing, #25)
//   /movies/2/               -> rargb-movies-p2.html
//   /movies/3/               -> LAST_PAGE_EDIT(movies-p2): no next link, torrent ids made unique
//   /tv/                     -> movies-p1 with both pagers' hrefs /movies/N/ -> /tv/N/
//   /tv/N/                   -> rargb-torrents-php-p2-broken.html (0 rows: "empty page" path)
//   /torrent/<slug>-<id>.html -> detail page: even id -> detail-poster, odd id -> detail-screens;
//                               NONE_ID -> detail page with every descrimg removed;
//                               BROKEN_IMG_ID -> detail-screens whose descrimg src 404s
//   /static/img/16x16/download.png -> 4x6 PNG (same-origin download icon exists on the real site)
//   /perf/, /perf/N/ (N <= PERF_LAST_PAGE) -> perfPage(N): movies-p2 rows x3 (24 rows) with unique
//                               torrent ids + titles per page, a seeders sort link on "S.", and a
//                               pager pointing at /perf/N+1/ (none on the last page)
//   anything else            -> 404
// Every request is recorded in server.requests (path + search).
import http from "node:http";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PNG_4x6 } from "./png.mjs";

const liveDir = join(dirname(fileURLToPath(import.meta.url)), "..", "fixtures", "live");
const read = (name) => readFileSync(join(liveDir, name), "utf8");

/** /movies/ row whose detail page has no descrimg at all ("none" path). */
export const NONE_ID = "6772378"; // dexter-resurrection-s02e06 (row 1 of /movies/)
/** /movies/ row whose detail-page image URL returns 404 (fallback-to-icon path). */
export const BROKEN_IMG_ID = "6772370"; // the-gallerist-2026 (row 2 of /movies/)
/** image URL the loader answers with 404 */
export const BROKEN_IMG_URL = "https://thumbsnap.com/t/broken404.jpg";

/** movies-p2 turned into a last page: both pagers (top and bottom) without a next link, torrent ids made unique. */
function moviesLastPage() {
    return read("rargb-movies-p2.html")
        .replace(
            /<div id="pager_links">[\s\S]*?<\/div>/g,
            '<div id="pager_links">Pages: <a href="/movies/2/">&lt;&lt;</a> <a href="/movies/1/">1</a><a href="/movies/2/">2</a><b>3</b></div>'
        )
        .replace(/href="\/torrent\/([^"]*?)-(\d+)\.html"/g, 'href="/torrent/$1-p3-9$2.html"');
}

/** last page of the /perf/ series (performance harness) */
export const PERF_LAST_PAGE = 60;
/** rows per /perf/ page (movies-p2's 8 rows, three copies) */
export const PERF_ROWS_PER_PAGE = 24;

/**
 * /perf/N/: movies-p2's rows three times over, each copy with its own torrent ids and a unique
 * title token (so neither the dedupe grouping nor the thumbnail cache collapses them), the
 * "S." header turned into a seeders sort link (the highlighter's column anchor), and a pager
 * that only links to N+1.
 */
function perfPage(n) {
    const html = read("rargb-movies-p2.html");
    const start = html.indexOf('<tr class="lista2">');
    const end = html.lastIndexOf("</tr>", html.indexOf("</table>", start)) + "</tr>".length;
    const rows = html.slice(start, end);
    let body = "";
    for (let copy = 0; copy < PERF_ROWS_PER_PAGE / 8; copy++) {
        const tag = `PERF${n}X${copy}`;
        body += rows
            .replace(/href="\/torrent\/([^"]*?)-(\d+)\.html"/g, `href="/torrent/$1-${n}0${copy}$2.html"`)
            .replace(/(<a href="\/torrent\/[^"]*" title=")([^"]*)(">)([^<]*)(<\/a>)/g, `$1$2 ${tag}$3$4 ${tag}$5`);
    }
    const next = n < PERF_LAST_PAGE ? ` <a href="/perf/${n + 1}/">${n + 1}</a>` : "";
    return (html.slice(0, start) + body + html.slice(end))
        .replace(/<div id="pager_links">[\s\S]*?<\/div>/g, `<div id="pager_links">Pages: <b>${n}</b>${next}</div>`)
        .replace(/(<a class="anal tdlinkfull3" href=")(">S\.<\/a>)/, "$1/perf/?order=seeders&amp;by=DESC$2");
}

function detailPage(id) {
    if (id === NONE_ID) return read("rargb-detail-poster.html").replace(/<img[^>]*\bdescrimg\b[^>]*>/g, "");
    if (id === BROKEN_IMG_ID)
        return read("rargb-detail-screens.html").replace(
            /(<img src=")[^"]*(" class="img-responsive descrimg">)/g,
            `$1${BROKEN_IMG_URL}$2`
        );
    return Number(id.slice(-1)) % 2 === 0 ? read("rargb-detail-poster.html") : read("rargb-detail-screens.html");
}

function route(pathname) {
    switch (pathname) {
        case "/torrents.php":
            return read("rargb-torrents-php-p1.html");
        case "/torrents.php/2/":
            return read("rargb-torrents-php-p2-broken.html");
        case "/torrents/2/":
            return read("rargb-torrents-p2.html");
        case "/movies/":
        case "/movies/hevc+x265/":
            return read("rargb-movies-p1.html");
        case "/movies/2/":
            return read("rargb-movies-p2.html");
        case "/movies/3/":
            return moviesLastPage();
        case "/tv/":
            return read("rargb-movies-p1.html").replace(/<div id="pager_links">[\s\S]*?<\/div>/g, (pager) =>
                pager.replace(/\/movies\//g, "/tv/")
            );
    }
    if (pathname === "/perf/") return perfPage(1);
    const perf = /^\/perf\/(\d+)\/$/.exec(pathname);
    if (perf && Number(perf[1]) >= 1 && Number(perf[1]) <= PERF_LAST_PAGE) return perfPage(Number(perf[1]));
    if (/^\/tv\/\d+\/$/.test(pathname)) return read("rargb-torrents-php-p2-broken.html");
    const torrent = /^\/torrent\/[^/]*?(\d+)\.html$/.exec(pathname);
    if (torrent) return detailPage(torrent[1]);
    return null;
}

export async function startServer() {
    const requests = [];
    const server = http.createServer((req, res) => {
        const url = new URL(req.url, "http://127.0.0.1");
        requests.push(url.pathname + url.search);
        if (url.pathname === "/static/img/16x16/download.png") {
            res.writeHead(200, { "content-type": "image/png", "cache-control": "no-store" });
            res.end(PNG_4x6);
            return;
        }
        const html = route(url.pathname);
        if (html !== null) {
            res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
            res.end(html);
            return;
        }
        res.writeHead(404, { "content-type": "text/plain" });
        res.end("not found");
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    return {
        origin: `http://127.0.0.1:${port}`,
        requests,
        close: () => new Promise((resolve) => server.close(resolve)),
    };
}
