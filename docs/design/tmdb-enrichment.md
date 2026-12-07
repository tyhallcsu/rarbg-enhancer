# Design: IMDb/TMDb rating badges (issue #23)

Status: **design only**. No code in `rarbg-enhancer.user.js` lands with this document.
Baseline: v6.5.0 (`feat/r15-integrate`, PR #100). Written 2026-12-06.

## TL;DR / recommendation

Ship in two phases. The second phase depends on the first.

1. **Phase 1, no third party at all:** read the IMDb id (`tt\d{7,9}`) from the same-origin
   detail page that the Thumbnails feature already fetches. Show a small `IMDb` link badge on rows
   that have one. This adds **0 extra requests** when thumbnails are on, and it gives us the only
   identifier we trust.
2. **Phase 2, optional ratings: TMDb with a user-supplied key.** Look up each IMDb id once with
   `GET /3/find/{tt}?external_source=imdb_id`, read `vote_average` / `vote_count`, cache by
   IMDb id, and show `★ 7.3`. If no key is configured, nothing is sent to TMDb and Phase 1 still
   works.

OMDb is the documented alternative and we do not recommend it. The comparison below explains why:
the free tier allows 1,000 requests a day, content is CC BY-NC, and the key travels in the URL. We
never use title search: a row with no IMDb id on its detail page gets no rating.

## 1. What rargb.to already exposes

Every claim here was checked against the live captures in `test/fixtures/live/` (captured
2026-12-06, see that folder's `README.md`).

### 1.1 List rows (`tr.lista2`, 8 per fixture)

| Field             | Where                                                                      | Example (`rargb-movies-p1.html`)                                              |
| ----------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Category icon     | `tr.lista2 > td:nth-child(1) img[src$="/cat_newN.gif"]`                    | `cat_new17` (Movies), `cat_new18` (TV), `cat_new27` (Games), `cat_new4` (XXX) |
| Release title     | `tr.lista2 > td:nth-child(2) > a[href^="/torrent/"]` (`title` attr + text) | `Dexter.Resurrection.S02E06.1080p.WEBRip.10Bit.DDP5.1.x265-NeoNoir`           |
| Detail URL        | same anchor, `/torrent/<slug>-<id>.html`                                   | `/torrent/dexter-resurrection-s02e06-…-6772378.html`                          |
| Category links    | `td:nth-child(3) a` (two anchors: section + sub-category)                  | `<a href="/movies/">Movies</a><a href="/movies/hevc+x265/">/HEVC/x265</a>`    |
| Added, size, S, L | `td:nth-child(4..7)`                                                       | —                                                                             |

Searching every list fixture finds **no** `tt` ids, no `imdb.com`, `themoviedb.org` or
`image.tmdb.org` URLs, and no `onmouseover` thumbnail data
(`grep -cE 'tt[0-9]{7}|imdb|tmdb' test/fixtures/live/rargb-*-p*.html` gives 0 for all list pages).
**Nothing on a list row identifies the title.** Every enrichment needs the detail page.

Category counts across all list fixtures: Movies 20 rows (`/movies/hevc+x265/` 17, `/hd/`,
`/uhd/`, `/dubs+dual-audio/` 1 each), TV 6 (`/tv/hd/`), Games 4, XXX 2.

### 1.2 Detail pages (`/torrent/<slug>-<id>.html`)

The layout is a two-column table with labels in `td.header2` and values in the next `td.lista`.
Labels present in both fixtures: `Torrent:`, `Description:`, `Downloads:`, `Category:`, `Size:`,
`Show Files »`, `Added:`, `Language:`, `Peers:`, `Release name:`, `Trackers:`. There is **no**
structured `IMDb:`, `Rating:`, `Genre:`, `Year:` or `Plot:` row (the old RARBG had one; rargb.to
does not). Everything useful sits in the free-text uploader description `td.lista#description`.

| File                        | IMDb id                                                                                                              | Other ids                                                                                                | Images (`img.descrimg`)                                                                                              |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `rargb-detail-poster.html`  | **link**, line 123: `#description a[href="https://www.imdb.com/title/tt33043892/"]` (label text `IMDB............:`) | TVDB link, line 124: `a[href="https://www.thetvdb.com/series/dexter-resurrection/"]` (slug, not numeric) | `artworks.thetvdb.com/banners/v4/series/452595/…` (numeric TVDB series id in the path) + `lookmyimg.com` screenshots |
| `rargb-detail-screens.html` | **plain text**, line 162: `<br><br>https://www.imdb.com/title/tt0111503/` (no anchor; True Lies 1994)                | none                                                                                                     | `thumbsnap.com` screenshot only                                                                                      |

Findings:

- **IMDb ids exist, but only as uploader text.** Sometimes the id is a link and sometimes plain
  text, so the extractor must regex `#description` `textContent` **and** read `a[href*="imdb.com/title/"]`.
  Neither form is guaranteed. Some uploads will have no id.
- **No TMDb ids or `image.tmdb.org` URLs appear in either capture.** The script already prefers
  `image.tmdb.org` as a thumbnail host (`THUMB_PREFERRED_HOSTS` in the `@@thumb` region) because
  older mirrors used it. If such a URL ever appears, it identifies an _image_ and not a title, so it
  cannot be turned into a TMDb id. We do not rely on it.
- A TVDB series id can be parsed from `artworks.thetvdb.com/banners/v4/series/<id>/`. TMDb's
  `/find` accepts `tvdb_id`, so this is a possible fallback for TV only. It is deferred: one capture
  is too little evidence.
- `Category:` on the detail page repeats the list-row category.

### 1.3 Category is not a reliable media-type signal

On `/movies/` the first row, `Dexter.Resurrection.S02E06…`, is filed under **Movies/HEVC/x265**
(`cat_new17`). The uploader's IMDb id `tt33043892` belongs to the series. Detection must treat the
title (`SxxEyy`) and the IMDb lookup result as stronger evidence than the category. See §6.

### 1.4 What the script already does that we can reuse

- `@@thumb` (`scheduleDetailThumb` → `thumbRun`) fetches the same-origin detail page lazily. It
  waits for an `IntersectionObserver` with `rootMargin: "400px"`, runs at most 3 fetches at once,
  pauses for 60 s on 429/403/5xx or a threat-defence page, never negative-caches a transient
  failure, and caches `torrent id → [urls[], ts]` in `rbhl_thumb_cache` (cap 2,000). It runs only
  when `addThumbnails` is on (the default).
- `spamCategoryKind()` (`@@antispam`) already maps `cat_newN` codes to
  `movies | tv | music | games | software | xxx | other`.
- `observeDocument()` hands each infinite-scroll batch over as `{ rows, roots }`, so per-row work
  can stay incremental (PR #97).
- `GM_xmlhttpRequest` is already granted. There is **no `@connect` line**, so Tampermonkey asks
  the user the first time a cross-origin host is contacted. Phase 2 must add
  `// @connect api.themoviedb.org` so the prompt names a known host.

## 2. Options compared

|                                                            | **A. Detail-page ids only (no API)**                | **B. TMDb API, user key**                                                                                                                                                                                                                               | **C. OMDb API, user key**                                                                          |
| ---------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| What the user gets                                         | IMDb link badge; media type from the title          | TMDb rating (`vote_average`, 0–10) and vote count, type (movie/tv), year, poster path                                                                                                                                                                   | IMDb rating, Metascore, RT % (when present), genre, runtime                                        |
| Extra requests per row                                     | 0 (shares the thumbnail detail fetch)               | 1 per **unique** IMDb id, then cached                                                                                                                                                                                                                   | 1 per unique IMDb id, then cached                                                                  |
| Key needed                                                 | no                                                  | yes, free, account required                                                                                                                                                                                                                             | yes, free tier by e-mail                                                                           |
| Rate limit                                                 | rargb.to only (existing 3-concurrent, 60 s backoff) | legacy 40 req/10 s limit **disabled since 2019-12-16**; "upper limits … somewhere in the 40 requests per second range … respect the 429" [1]                                                                                                            | free key: **1,000 requests/day** [5]; paid tiers via Patreon [5]                                   |
| Terms                                                      | first-party site we already read                    | free for non-commercial use with attribution [3]; **no caching longer than 6 months**; logo plus the notice "This product uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB." [2] (ToU last updated 2023-10-20) | content licensed **CC BY-NC 4.0**; "not endorsed by or affiliated with IMDb.com" [5]; site ToU [6] |
| Key transport                                              | —                                                   | v4 "API Read Access Token" as an `Authorization: Bearer` header (v3 `api_key=` query also works) [4]                                                                                                                                                    | `?apikey=` query string only; docs show `http://` [7]                                              |
| Id lookup                                                  | —                                                   | `/3/find/{tt…}?external_source=imdb_id` returns `movie_results` / `tv_results` / `tv_episode_results` [4]                                                                                                                                               | `?i=tt…`                                                                                           |
| Error shape (checked live 2026-12-06 with `TEST_FAKE_KEY`) | —                                                   | HTTP 401 `{"status_code":7,"status_message":"Invalid API key…","success":false}`                                                                                                                                                                        | HTTP 401 `{"Response":"False","Error":"Invalid API key!"}`                                         |
| Risk                                                       | ids are often missing (uploader text)               | 6-month cache cap; attribution UI needed                                                                                                                                                                                                                | daily cap reached after about 40 pages of 25 rows; key visible in URLs and logs                    |

**Scraping IMDb directly is out.** IMDb's Conditions of Use say: "You may not use data mining,
robots, screen scraping, or similar data gathering and extraction tools on this site, except with
our express written consent" [8]. The issue also excludes this ("Do not … scrape services that
prohibit it"). We only ever _link_ to `imdb.com/title/tt…/` and let the user click.

**Why B over C:** a heavy infinite-scroll session reaches 2,500 rows (HANDOFF live check, 6.4.2).
Even after id de-duplication, a few sessions would use up OMDb's 1,000/day, and every badge after
that would fail. TMDb has no daily quota. Its key can travel in a header, so it stays out of URLs,
`finalUrl` and any debug log of a URL. OMDb's IMDb rating is the more familiar number, which
counts in its favour. That is not enough to justify the quota and the key in the URL. Revisit as
an opt-in second provider only if users ask (§10).

## 3. API-key storage

- **Where:** `GM_setValue("rbhl_tmdb_token", value)`, Tampermonkey's per-script storage. It is
  never written to `localStorage`, cookies or the page DOM, and never sent to rargb.to. The
  storage key follows the `rbhl_` namespace (see the "Storage namespace" comment).
- **Never shared, never committed:** the script ships **no** default key. Repo tests and fixtures
  use the literal `TEST_FAKE_KEY`. A unit test asserts that the userscript source contains no
  32-hex string or `eyJ…` JWT outside comments, as a guard against a pasted real key.
- **Masked input:** the settings modal gets a `type="password"` field with
  `autocomplete="off"` and `spellcheck="false"`, plus a **Show** toggle. It has a **Test key**
  button that calls `GET /3/configuration` (cheap) and reports "valid / rejected / network error",
  and a **Remove key** button that calls `GM_deleteValue`. After saving, the field shows `••••` and
  the last 4 characters only.
- **Never logged:** `dlog`/`console.*` calls in the enrichment module receive the IMDb id and
  the HTTP status, never request headers or the full request object. `redactKey(s)`, a pure helper
  in the marked region, masks any occurrence of the stored key in error strings before they are
  logged, and is unit-tested.
- **Export/backup:** if a settings export/import feature is added later, it must skip
  `rbhl_tmdb_token`. The CSV/JSON export from PR #100 exports rows, not settings, so it is not
  affected.
- **Bearer token, not `api_key=`:** the v4 read-access token goes in an `Authorization` header via
  `GM_xmlhttpRequest`. If a user pastes a 32-hex v3 key instead, accept it and send it as
  `api_key=`, but say in the UI that the token is preferred. `rbhl_tmdb_token` is the only stored
  secret.

## 4. Request budget

Two queues, both lazy.

**Detail queue (existing).** Reuse `thumbState`: same `IntersectionObserver`, same max 3
concurrent, same 60 s backoff. Extend `thumbRun`'s parse step to also return `imdb` from the
already-parsed document. Extend the cache entry to `[urls[], ts, imdb]`. Old `[urls, ts]`
entries read `imdb` as `undefined` ("unknown"), and only those rows are re-fetched, and only when
ratings are on and the row scrolls into view. When `addThumbnails` is off but ratings are on, rows
are scheduled into the same queue through a ratings-specific entry point. The thumbnail is not
applied in that case.

**TMDb queue (new).**

| Knob            | Value                                                                                                  | Why                                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Trigger         | the row's detail result yields an IMDb id **and** the row is intersecting (the same observer callback) | hidden rows (`display:none` from seen/ignore, anti-spam, threshold, search filter) never intersect, so they are never fetched |
| Max concurrency | 2                                                                                                      | well under the ~40 rps ceiling [1]; one tab cannot stampede                                                                   |
| Min spacing     | 250 ms between starts (≤ 4 rps)                                                                        | a 25-row page settles in about 6 s                                                                                            |
| De-duplication  | an in-flight `Map<tt, waiters[]>` like `thumbState.inflight`                                           | 5 rips of one film = 1 request                                                                                                |
| Cache           | `rbhl_rating_cache`: `{ tt: [kind, vote_average, vote_count, tmdbId, ts] }`                            | keyed by IMDb id, never by torrent id                                                                                         |
| TTL             | hit: 7 days; "not found on TMDb": 2 days; never past 180 days                                          | ratings drift slowly; ToU forbids caching > 6 months [2]                                                                      |
| Cap             | 3,000 entries, evict oldest `ts` (same algorithm as `thumbCacheSet`)                                   | about 150 KB of JSON in GM storage                                                                                            |
| Write-back      | debounced 1 s, like `thumbCacheStore`                                                                  | —                                                                                                                             |
| Daily guard     | soft cap of 1,000 TMDb calls per local day (`rbhl_rating_budget = [yyyy-mm-dd, n]`)                    | runaway guard; above it the badges show "—" with a tooltip saying why                                                         |

**HTTP behaviour.**

| Response                                          | Action                                                                                                                                                                                                                |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 200 with `movie_results[0]` or `tv_results[0]`    | cache the hit and render it                                                                                                                                                                                           |
| 200 with all result arrays empty                  | cache a negative entry with a 2-day TTL; no badge                                                                                                                                                                     |
| **401** (bad or revoked key, `status_code` 7)     | stop the TMDb queue **for the session**; set `rbhl_tmdb_state = "rejected"`; badges fall back to Phase 1; the settings field shows "Key rejected by TMDb". Do not retry until the key changes. Do not cache anything. |
| **429**                                           | read `Retry-After` (seconds) when present, else 60 s; pause the queue and fail pending jobs as transient (no cache), mirroring `thumbAbortQueue`. After 3 × 429 in one session, stop for the session.                 |
| 5xx / network / timeout (10 s)                    | transient: no cache; the row may retry when it re-enters the viewport, at most twice per session                                                                                                                      |
| threat-defence or captcha on the **detail** fetch | already handled by `thumbRun` (60 s pause, no negative cache)                                                                                                                                                         |

**Worst case.** A 2,500-row scroll (100 pages) with ratings on costs at most 2,500 same-origin
detail fetches, the same as thumbnails today, and 0 when they are already cached. On top of that
it costs at most one TMDb call per **unique, visible** IMDb id, which in practice is fewer than the
visible rows (559 of 2,500 were visible in the 6.4.2 live check with hide-below on).

**Performance.** Badge insertion happens in the per-batch callback for the batch's rows only
(PR #97 rule: never re-scan the table). The `p1` perf test must stay green with ratings on and a
pre-filled cache.

## 5. Badge UX

- **Placement:** a `span.rbhl-rate` appended **after** the title anchor in
  `td:nth-child(2)` and never inside it. The anchor text stays unchanged, so search highlight
  (`@@qhl`), the hover tooltip, magnet copy and export, which all read the anchor, are not
  affected. Sort keys are unchanged.
- **States** (`data-rb-rate` attribute, used by tests and CSS):
  - `idle`: no badge (non-media row, or ratings off).
  - `imdb`: `IMDb` pill, a link to `https://www.imdb.com/title/tt…/` with
    `rel="noopener noreferrer" target="_blank"` (Phase 1, and the no-key fallback).
  - `loading`: a faint `★ …` once an id is known and a TMDb request is queued.
  - `rated`: `★ 7.3` with `title="TMDb 7.3/10 · 12,345 votes · movie"`. Below 20 votes it is shown
    muted, with "few votes" in the title.
  - `none`: id known, TMDb has no entry. Falls back to the `imdb` pill.
  - `off`: key rejected or budget hit. Falls back to the `imdb` pill. The settings panel explains why.
- **Graceful no-key state:** with no key the feature is Phase 1 only. There is no nag banner and no
  console warning. The settings section reads: "Ratings: add your own free TMDb API Read Access
  Token to show ★ ratings. Without it, rows only link to IMDb." It links to TMDb's API settings page.
- **Settings:** `ratingsEnabled` (default **off** until Phase 2 has a release behind it;
  Phase 1's IMDb pill defaults on), `tmdbToken` (masked), `ratingsMinVotes` (20).
- **Dark mode / legend:** v6.5.0 dark mode styles only the settings panel (`:host { color-scheme:
dark; }` plus a `prefers-color-scheme: light` override) and never restyles the site page. The
  badge therefore uses its own small, contrast-safe pill colours (dark text on a light pill) that
  read on rargb.to's light table and under seeder row tints. The token field inside the panel
  follows the panel's existing `input` light/dark rules. The colour legend gets one line explaining
  ★. The badge is not a row background, so it never conflicts with the seeder colours.
- **Attribution (ToU §3 [2], FAQ [3]):** the settings "About" area shows the TMDb logo (smaller than
  the script's own mark) and the required sentence: "This product uses TMDB and the TMDB APIs but
  is not endorsed, certified, or otherwise approved by TMDB." Also add a line to the README.

## 6. Conservative movie/TV detection

A row is a candidate only if **all** of these hold. Each check is a pure function in the marked
region.

1. **Category allow-list:** `spamCategoryKind(cat hint)` is `movies` or `tv`. `xxx`, `games`,
   `music`, `software` and `other` are never enriched. This also keeps adult titles away from a
   third party.
2. **The title is not obviously something else:** reject titles that match
   `\b(soundtrack|OST|FLAC|MP3|ebook|EPUB|PDF|x64|crack|repack|GOG)\b` (case-insensitive).
3. **An id comes from the detail page:** an IMDb id is extracted. **No title search, ever.**
   With no id, at most the `idle` state.
4. **Type agreement:** a title with `S\d{1,2}E\d{1,3}` or `S\d{1,2}` (season pack) expects
   `tv_results` / `tv_episode_results`. A title with a 4-digit year and no `SxxEyy` expects
   `movie_results`. If TMDb returns only the other type, keep the IMDb pill and show no rating.
   The rating would be about the wrong thing. This covers the Dexter-in-Movies case (§1.3):
   `S02E06` wins over `cat_new17`.
5. **Extractor rules:** take ids only from `#description` (fall back to the first
   `td.lista` after a `Description:` `td.header2`). Accept `tt` + 7–9 digits on a word boundary. If
   **more than one distinct** id appears (packs, collections, "also see" links), treat it as
   ambiguous and use no id.

## 7. Privacy: what each party learns

| Party                   | Learns                                                                                                                                                                                                                                                                                                                                                                                                         | When            |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| rargb.to                | nothing new; the detail pages are the ones the Thumbnails feature already fetches with the user's own cookies                                                                                                                                                                                                                                                                                                  | Phase 1         |
| imdb.com                | nothing until the user **clicks** the pill (`noreferrer`, so not even the referring rargb URL)                                                                                                                                                                                                                                                                                                                 | on click        |
| TMDb (Phase 2, key set) | the user's IP address and TMDb account (via the token), plus the **list of IMDb ids** in the torrent rows the user scrolled past, with timestamps. That is a viewing-interest profile tied to their TMDb account. TMDb is **not** sent torrent names, rargb URLs, magnets or the `Referer`: `GM_xmlhttpRequest` requests are made by the extension, and we additionally set `anonymous: true` to omit cookies. | each cache miss |
| OMDb (not chosen)       | the same as TMDb, with the key in the URL over the documented `http://` scheme                                                                                                                                                                                                                                                                                                                                 | —               |

Mitigations: the feature is opt-in (no key, no calls). The cache means each id is sent at most
once per 7 days. Hidden and non-media rows are never sent. The settings text states the trade-off
plainly: "TMDb will see which titles you browse, linked to your TMDb account." A **Clear rating
cache** button wipes `rbhl_rating_cache`.

## 8. Phased implementation plan

| Phase     | Scope                                                                                                                                                     | Size                                       |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| **0**     | This document; review on PR                                                                                                                               | done                                       |
| **1a**    | `@@rating-begin/end` pure region: `extractImdbIds(text, hrefs)`, `pickImdbId` (ambiguity rule), `mediaKindFromTitle`, `isRatingCandidate(catHint, title)` | 2 h                                        |
| **1b**    | Extend `thumbRun` parse → `imdb`; cache schema `[urls, ts, imdb]` with backward-compatible read; ratings-only scheduling when `addThumbnails` is off      | 2 h                                        |
| **1c**    | `imdb` pill render in the per-batch row hook, CSS (light/dark), legend line, setting toggle                                                               | 2 h                                        |
| **1d**    | Tests (below) and README section                                                                                                                          | 2 h                                        |
| **2a**    | Pure helpers: `ratingCacheGet/Set` (TTL, cap, 180-day hard limit), `parseFindResponse(json, expectKind)`, `redactKey`, `budgetTick(day)`                  | 2 h                                        |
| **2b**    | TMDb queue: `GM_xmlhttpRequest` with a Bearer header, concurrency/spacing, 401/429/5xx handling, `@connect api.themoviedb.org`                            | 3 h                                        |
| **2c**    | Settings: masked token field, Test/Remove/Clear cache, privacy text, TMDb attribution block                                                               | 2 h                                        |
| **2d**    | Tests and docs (`docs/SETTINGS.md`, README attribution)                                                                                                   | 3 h                                        |
| **Total** |                                                                                                                                                           | **≈ 18 h** (Phase 1 ≈ 8 h, Phase 2 ≈ 10 h) |

Phase 1 can ship alone. Phase 2 ships behind `ratingsEnabled` default off and is enabled by default
only after a live check.

### Test strategy (existing harness)

- **Unit (`test/rating.test.mjs`, `npm run test:rating`, added to `ci`)**, loading the
  `@@rating` region through `vm` like `thumbs.test.mjs`:
  - extraction from the two real fixtures' `#description` text: the link form gives `tt33043892`,
    the plain-text form gives `tt0111503`, two distinct ids give none, and `tt12` gives none;
  - `isRatingCandidate`: `cat_new17` movie yes; `cat_new18` TV yes; `cat_new27` games no;
    `cat_new4` xxx no; soundtrack title in Movies no;
  - `mediaKindFromTitle`: `Dexter.Resurrection.S02E06…` gives tv, `True Lies 1994 …` gives movie;
  - `parseFindResponse`: type mismatch returns no rating; empty arrays return not found;
  - cache: TTL expiry, cap eviction, 180-day ceiling, `[urls, ts]` legacy read;
  - `redactKey`: `TEST_FAKE_KEY` is masked inside an error string;
  - source guard: the userscript contains no `eyJ…` / 32-hex literal.
- **Harness (`test/run.mjs`)**: the server already maps even ids to the poster page
  (`tt33043892`) and odd ids to the screens page (`tt0111503`).
  - `/movies/`: rows get `data-rb-rate="imdb"` pills linking to the right `tt`; the `cat_new27` and
    `cat_new4` rows on `/torrents.php` get none.
  - With `rbhl_tmdb_token = "TEST_FAKE_KEY"`: route `https://api.themoviedb.org/3/find/*` in
    `loader.mjs` to canned JSON (`test/fixtures/tmdb/find-tt0111503.json`, a hand-written minimal
    `movie_results` stub, not copied TMDb data). Assert `★` badges, at most 1 request per unique id
    (the server request log), no request for rows hidden by threshold or ignore, and no
    `Authorization` value in the page console.
  - 401 route: badges fall back to `imdb`, exactly 1 TMDb request is made, and the settings show
    "rejected".
  - 429 route with `Retry-After: 60`: the queue pauses and makes no further requests within the test window.
  - Perf `p1` re-run with ratings on and a warm cache: thresholds unchanged.
  - Every other external host stays blocked, as today.

## 9. Coexistence checklist (v6.5.0 features)

| Feature                                                 | Interaction           | Rule                                                                               |
| ------------------------------------------------------- | --------------------- | ---------------------------------------------------------------------------------- |
| Seen / ignore, anti-spam, threshold, search filter      | they hide rows        | hidden rows never intersect, so no fetch; badges on hidden rows stay as they are   |
| Column sort                                             | reorders `tr`s        | the badge lives inside the row; no re-processing on sort                           |
| Infinite scroll                                         | appends batches       | badge setup runs only for the batch's rows (`observeDocument` `rows`)              |
| Search highlight / hover tooltip / export / magnet copy | read the title anchor | the badge sits outside the anchor; export does not include it in v1                |
| Keyboard shortcuts                                      | —                     | the badge is a link; it does not take focus order before the title                 |
| Dark mode / legend                                      | styling               | page badge has fixed pill colours; panel field reuses panel rules; one legend line |

## 10. Open questions / deferred

- A TVDB id fallback (`/find/{id}?external_source=tvdb_id`) for TV rows with an artwork URL but no
  IMDb id. It needs more captures.
- OMDb as an opt-in second provider for users who want IMDb's own rating, with its 1,000/day cap
  surfaced in the UI.
- A rating column in CSV/JSON export.
- Hiding or filtering rows by rating (needs its own issue, because it would change hide semantics).

## Sources

All accessed 2026-12-06.

1. TMDb, "Rate Limiting": <https://developer.themoviedb.org/docs/rate-limiting>
2. TMDb, "API Terms of Use" (last updated 2023-10-20): <https://www.themoviedb.org/api-terms-of-use>
3. TMDb developer FAQ (free for non-commercial use with attribution; About/Credits placement): <https://developer.themoviedb.org/docs/faq>
4. TMDb, "Find By ID": <https://developer.themoviedb.org/reference/find-by-id>; "Finding Data": <https://developer.themoviedb.org/docs/finding-data>
5. OMDb API key page ("FREE! (1,000 daily limit)", Patreon tiers, CC BY-NC 4.0): <https://www.omdbapi.com/apikey.aspx>
6. OMDb Terms of Use: <https://www.omdbapi.com/legal.htm>
7. OMDb usage (`http://www.omdbapi.com/?apikey=[yourkey]&`): <https://www.omdbapi.com/>
8. IMDb Conditions of Use, "Robots and Screen Scraping": <https://www.imdb.com/conditions>
