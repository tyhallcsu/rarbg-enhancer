# Live rargb.to fixtures

Captured from `https://rargb.to` on **2026-12-06** in a real browser. These are the
pages the harness serves; nothing here is invented markup.

## What was stripped at capture time

- every `<script>` except the inert IE8 conditional comment, plus ads and tracking
- list pages trimmed to 8 `tr.lista2` rows (the live pages have 25)

## What was stripped afterwards (sanitizing)

- the Cloudflare email-obfuscation anchor (`class="__cf_email__"`, `data-cfemail`,
  `href="/cdn-cgi/l/email-protection"`) in `rargb-detail-screens.html`. It sat in the
  MediaInfo text (`Format profile : Main @High`); the anchor was removed and the rest kept.
- no other `/cdn-cgi/` link was present in any file.

## Files

| File                                | Source URL                                                      | Proves                                                                                                                                  |
| ----------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `rargb-torrents-php-p1.html`        | `https://rargb.to/torrents.php`                                 | List rows carry no thumbnail data (no `onmouseover`); the pager has no `a[title="next page"]` and links `/torrents.php/N/`              |
| `rargb-torrents-php-p2-broken.html` | `https://rargb.to/torrents.php/2/`                              | The site's own pager link returns an "Index page" with **0 rows**                                                                       |
| `rargb-torrents-p2.html`            | `https://rargb.to/torrents/2/`                                  | `/torrents/N/` is the working page-2 URL (rows present)                                                                                 |
| `rargb-movies-p1.html`              | `https://rargb.to/movies/`                                      | Category pages paginate as `/movies/N/`                                                                                                 |
| `rargb-movies-p2.html`              | `https://rargb.to/movies/2/`                                    | Page 2 of a category (pager has `<<` and `>>`)                                                                                          |
| `rargb-detail-poster.html`          | a `https://rargb.to/torrent/<slug>-<id>.html` detail page       | Thumbnails live on the same-origin detail page as `td.lista img.descrimg`: here `artworks.thetvdb.com` plus `lookmyimg.com` screenshots |
| `rargb-detail-screens.html`         | another `https://rargb.to/torrent/<slug>-<id>.html` detail page | Detail page with only a screenshot-host `descrimg` (`thumbsnap.com`)                                                                    |

## Edits made by the test server (not stored as files)

`test/harness/server.mjs` derives these at request time:

- `/movies/3/`: `rargb-movies-p2.html` with the pager replaced by
  `<< 1 2 <b>3</b>` (no next link, no `>>`), so it is the last page. Each torrent href
  `/torrent/<slug>-<id>.html` becomes `/torrent/<slug>-p3-9<id>.html` so page 3 rows are
  not duplicates of page 2.
- `/tv/`: `rargb-movies-p1.html` with the pager hrefs `/movies/N/` -> `/tv/N/`;
  `/tv/N/` serves `rargb-torrents-php-p2-broken.html` (0 rows), the "empty page" case.
- `/torrent/<slug>-<id>.html`: even id -> poster page, odd id -> screens page.
  `NONE_ID` gets the poster page with every `descrimg` removed (the "no image" case);
  `BROKEN_IMG_ID` gets the screens page with its `descrimg` pointing at a URL the
  loader answers with 404.
- `/torrents/3/` is a 404.
