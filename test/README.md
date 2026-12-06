# Regression harness

This harness runs `rarbg-enhancer.user.js` in headless Chromium against local fixture pages.
It needs no live RARBG mirror, no Tampermonkey and no network.

```sh
npm ci
npm test            # tests for known bugs are reported as TODO; exits 0 on main
npm run test:strict # those same tests are enforced; exits 1 until bug C is fixed
```

`EXPECT_FAIL=0 npm test` is the same as strict mode. `HARNESS_DEBUG=1` echoes the page console.

## Pieces

- `harness/server.mjs` is a `node:http` server. It serves `/torrents.php?page=N` from
  `fixtures/pageN.html` and `/torrent/<id>` from `fixtures/torrent.html`, and logs every request.
- `harness/loader.mjs` launches Chromium through `playwright` (pinned to `1.58.0`, which
  uses the chromium-1208 build already in `~/Library/Caches/ms-playwright`; it never downloads
  browsers). It stubs `GM_*` and `unsafeWindow`, loads the `@require` libs from `vendor/`, and
  injects the userscript at document-idle. Network routing:
  - `dyncdn.me` images get a 1x1 PNG.
  - The designated broken thumbnail (`/mimages/404404/`) gets a 404.
  - Every other external host is blocked.
- `run.mjs` holds the `node:test` tests:
  - (a) init
  - (b) infinite-scroll pagination
  - (c) thumbnails

On a machine without that Chromium build, run `npx playwright install chromium` once (CI does this automatically).
That command downloads about 150 MB.

## Known-bug tests

As of this branch (rebased on main after #76 and #77), only one test is still a known bug:

| Test                                 | Bug                                                                                                          | Status                                        |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------- |
| b2: stops on last page               | C: the page-1-derived `#pager_links > a:nth-child(2)` matches the "1" link on page 4, so page 5 is requested | **fails on main** (TODO in `npm test`)        |
| c1, c2, c3                           | B: fixed-offset slicing of `onmouseover`                                                                     | failed on v6.2.8, passes after #76 (enforced) |
| c4: 404 thumbnail falls back to icon | A: no `onerror` handler (`onLoad` typo)                                                                      | failed on v6.2.8, passes after #76 (enforced) |
| b3, b4                               | C / D guards                                                                                                 | pass on main (enforced)                       |

Bug D doesn't reproduce with this column layout. b4 guards column alignment after appends.
When a fix lands, remove the `knownBug(...)` wrapper from its test so the test is always enforced.
