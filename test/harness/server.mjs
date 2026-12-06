// Tiny static server for the RARBG fixtures. No dependencies beyond node:http.
//   /torrents.php            -> test/fixtures/page1.html
//   /torrents.php?page=N     -> test/fixtures/pageN.html (404 if missing)
//   /torrent/<id>            -> test/fixtures/torrent.html ({{ID}}/{{HASH}} filled in)
//   anything else            -> 404
// Every request is recorded in server.requests (path + search) so tests can
// assert which pages infinite scroll fetched, and in what order.
import http from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const fixturesDir = join(dirname(fileURLToPath(import.meta.url)), "..", "fixtures");

export async function startServer() {
    const requests = [];
    const server = http.createServer((req, res) => {
        const url = new URL(req.url, "http://127.0.0.1");
        requests.push(url.pathname + url.search);
        if (url.pathname === "/torrents.php") {
            const page = url.searchParams.get("page") || "1";
            const file = join(fixturesDir, `page${Number.parseInt(page, 10)}.html`);
            if (/^\d+$/.test(page) && existsSync(file)) {
                res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
                res.end(readFileSync(file));
                return;
            }
        }
        const torrent = /^\/torrent\/([a-z0-9]+)$/.exec(url.pathname);
        if (torrent) {
            const id = torrent[1];
            // obviously-fake 40-hex info hash derived from the id
            const hash = Buffer.from(id).toString("hex").padStart(40, "0").slice(-40);
            const html = readFileSync(join(fixturesDir, "torrent.html"), "utf8")
                .replace(/\{\{ID\}\}/g, id)
                .replace(/\{\{HASH\}\}/g, hash);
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
