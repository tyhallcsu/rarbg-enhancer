# Regression harness

This harness runs `rarbg-enhancer.user.js` in headless Chromium against real rargb.to pages captured on 2026-12-06.
It needs no live RARBG mirror, no Tampermonkey and no network.

```sh
npm ci
npm test            # tests for known bugs are reported as TODO; exits 0 on main
npm run test:strict # those same tests are enforced; exits 1 until the L1-L6 fixes land
```

`EXPECT_FAIL=0 npm test` is the same as strict mode. `HARNESS_DEBUG=1` echoes the page console.

## Pieces

- `fixtures/live/` holds real rargb.to pages captured on 2026-12-06. See `fixtures/live/README.md`
  for the source URL of each file, what was stripped, and the edits the server makes.
- `harness/server.mjs` is a `node:http` server that serves those pages at their real paths
  (`/torrents.php`, `/torrents.php/2/`, `/torrents/2/`, `/movies/`, `/movies/2/`, `/movies/3/`,
  `/tv/`, `/torrent/<slug>-<id>.html`) and logs every request.
- `harness/loader.mjs` launches Chromium through `playwright` (pinned to `1.58.0`, which
  uses the chromium-1208 build already in `~/Library/Caches/ms-playwright`; it never downloads
  browsers). It stubs `GM_*` and `unsafeWindow` (`GM_info` carries the header `@version`, as in
  Tampermonkey), loads the `@require` libs from `vendor/`, and injects the userscript at
  document-idle. Network routing:
  - `https://rargb.to/*` is proxied to the local server, so the page runs under the real
    origin and the script's same-origin fetches work.
  - `dyncdn.me` returns 404. The old RARBG CDN is dead.
  - Detail-page image hosts (`image.tmdb.org`, `artworks.thetvdb.com`, `lookmyimg.com`,
    `thumbsnap.com`, `i.ibb.co`, `orangepix.is`) get a real 4x6 PNG (`harness/png.mjs`).
  - Every other external host is blocked.
- `run.mjs` holds the `node:test` tests.

On a machine without that Chromium build, run `npx playwright install chromium` once (CI does this automatically).
That command downloads about 150 MB.

## Known-bug tests

Bugs observed live on rargb.to on 2026-12-06 with v6.3.0:

| Test                                                 | Bug                                                                             | Status on v6.3.0               |
| ---------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------ |
| t1: no broken thumbnails, icon fallbacks are `data:` | L1/L2: rows have no thumbnail data and the fallback icon is on dead `dyncdn.me` | **fails** (TODO in `npm test`) |
| t2: >= 6 of 8 rows show the detail-page image        | L3: the `descrimg` on the detail page is never fetched                          | **fails**                      |
| t3: `/torrents.php` appends `/torrents/2/`           | L4: the pager's `/torrents.php/2/` returns 0 rows                               | **fails**                      |
| t5: a 0-row page offers "Load more"                  | L5: a 0-row page is shown as "End of results"                                   | **fails**                      |
| t6: modal badge equals `v` + `@version`              | L6: badge hardcoded `v6.2.7`                                                    | **fails**                      |
| a, c0, t4, t4b, t4c                                  | init, rows get thumbnails, `/movies/` pagination, alignment                     | pass (enforced)                |

When a fix lands, remove the `knownBug(...)` wrapper from its test so the test is always enforced.

`p1` (performance) loads `/perf/` — 60 generated pages of 24 rows each (movies-p2 rows with unique ids and
titles, see `perfPage()` in `harness/server.mjs`) — with hide-below on, calls `loadNextPage()` once per page and
asserts no long task > 250 ms and that the last five appends take at most 2x the pages 2-6 average (floored at
50 ms). It prints a `[perf]` line with the numbers.
