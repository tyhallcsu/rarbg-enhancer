# Test fixtures

The harness uses only the real rargb.to pages in [`live/`](live/README.md), captured on 2026-12-06.

The earlier hand-built pages (`page1.html`..`page4.html`, `torrent.html`, `build-fixtures.mjs`) were
removed. They used `onmouseover` thumbnails on `dyncdn.me` and `a[title="next page"]` pager links,
which the live site no longer has, so v6.3.0 passed them and still failed on the real site.
