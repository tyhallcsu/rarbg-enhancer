# Design: API-key storage and rate limits for IMDb/TMDb lookups (issue #23)

Status: **design only**. No code changes. Companion to
[`tmdb-enrichment.md`](tmdb-enrichment.md), which holds the research, option comparison, badge UX
and phased plan. This page is the single reference for **keys, per-host limits, backoff, caching,
failure modes and tests**. Where the two overlap they agree. If they ever diverge, fix both.

## 1. Decisions in one table

| Topic           | Decision                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------------ |
| Provider        | TMDb with a **user-supplied** key. IMDb is only linked (`imdb.com/title/tt…/`), never fetched or scraped.          |
| Default key     | None. The script ships no key and no shared proxy. No key means no TMDb request, and the badge falls back to IMDb. |
| Key storage     | `GM_setValue("rbhl_tmdb_token")` only (Tampermonkey per-script storage).                                           |
| Key transport   | `Authorization: Bearer` header via `GM_xmlhttpRequest`. A 32-hex v3 key is sent as `api_key=` only as a fallback.  |
| Hosts           | `rargb.to` (existing, same-origin) and `api.themoviedb.org` (new `@connect`). Nothing else.                        |
| Laziness        | Fetch only for rows that intersect the viewport and yield an IMDb id.                                              |
| Cache           | By IMDb id, in GM storage. Hit 7 d, miss 2 d, never past 180 d.                                                    |
| Failure posture | Fail closed and quiet. Any error leaves the row with its IMDb link (or no badge), never breaks the page.           |

## 2. Where the key lives, and where it must never go

**Allowed:** `GM_setValue` / `GM_getValue` / `GM_deleteValue` under `rbhl_tmdb_token`, plus a
non-secret `rbhl_tmdb_state` (`ok` / `rejected` / `unset`).

**Forbidden, with the control that enforces each rule:**

| Sink                                        | Control                                                                                                                    |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Git history, fixtures, docs, CI logs        | No default key in source. Fixtures use the literal `TEST_FAKE_KEY`. Source-guard test fails on a 32-hex or `eyJ…` literal. |
| `localStorage`, cookies, DOM, page globals  | Only `GM_*` storage is used. The userscript sandbox keeps it away from the page.                                           |
| Requests to `rargb.to` or any non-TMDb host | The key is read only inside the TMDb request builder. The detail-fetch path never sees it.                                 |
| URLs (history, `finalUrl`, proxies, logs)   | Bearer header, not `api_key=` query. This is the reason OMDb (query-string only) is not the default.                       |
| `dlog` / `console.*`                        | Log call sites get the IMDb id and HTTP status only. `redactKey(s)` masks the stored key in any error string.              |
| Settings UI                                 | `type="password"`, `autocomplete="off"`, `spellcheck="false"`. After save it shows `••••` plus the last 4 characters.      |
| Export, backup, debug dump                  | Row export (CSV/JSON) never includes settings. Any future settings export must skip `rbhl_tmdb_token`.                     |
| Telemetry, issue templates                  | None exists. The debug-report helper, if added, must run `redactKey` first.                                                |

**Lifecycle.** Paste, then **Test key** (`GET /3/configuration`, 1 cheap call), then save. **Remove
key** calls `GM_deleteValue` and also clears `rbhl_tmdb_state`. Changing the key resets a
session-level `rejected` stop (see §5). Rating cache entries stay, because they are keyed by
IMDb id and hold no key material.

**Threat model, honestly.** GM storage is readable by Tampermonkey, other userscripts the user
installed, and anyone with the browser profile. That is the same trust level as every other
userscript secret. The TMDb read token is free, read-only and revocable, so the blast radius of a
leak is quota abuse on the user's own key. We state this in the settings help text.

## 3. Per-host rate limits

| Host                 | Used for                                  | Published limit                                                                         | Our limit                                                                                     |
| -------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `rargb.to`           | Detail-page fetch (thumbnails, IMDb id)   | None published. Site has threat-defence and captcha pages.                              | **Existing:** max 3 concurrent, pause 60 s on 429/403/defence page. Ratings reuse this queue. |
| `api.themoviedb.org` | `GET /3/find/{tt}` and `/3/configuration` | Legacy 40 req/10 s cap disabled 2019-12-16. Upper bound is "around 40 rps", respect 429 | **Max 2 concurrent, ≥ 250 ms between starts (≤ 4 rps)**, soft cap 1,000 calls per local day.  |
| `image.tmdb.org`     | Poster images (existing, `<img>` only)    | CDN, not the API                                                                        | No change. Not part of the key or the budget.                                                 |
| `www.imdb.com`       | Link only, user click                     | n/a                                                                                     | **Zero** script requests.                                                                     |

Each host gets its **own** queue and its own pause timer. A `rargb.to` 429 must not stall TMDb
lookups for ids already in hand, and a TMDb 401/429 must not stall thumbnails.

## 4. Backoff

Existing `rargb.to` behaviour is unchanged (fixed 60 s pause). For TMDb:

| Signal                       | Wait before the next TMDb request                                                                        |
| ---------------------------- | -------------------------------------------------------------------------------------------------------- |
| 429 with `Retry-After: n`    | `n` seconds (clamped to 5 s..600 s)                                                                      |
| 429 without the header       | 60 s                                                                                                     |
| 5xx, timeout (10 s), network | Per-id retry only: 2 s, then 8 s, each with ±25% jitter. Max 2 retries per id per session, then give up. |
| 401                          | No retry. Queue stopped (see §5).                                                                        |

Pausing applies to the whole TMDb queue, not just the failing id. In-flight jobs that were
paused fail as **transient** (nothing cached). After **3 × 429 in one session** the queue stops
for that session. There is no unbounded retry loop anywhere, and every retry counts against the
daily soft cap.

## 5. Failure modes

| #   | Failure                                             | Behaviour                                                                                                                                                        | Cached?       |
| --- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| 1   | No key configured                                   | No TMDb request ever. IMDb link badge only. Settings shows "Add a TMDb key for ratings".                                                                         | no            |
| 2   | Key rejected (401, `status_code` 7)                 | Stop the TMDb queue for the session, `rbhl_tmdb_state="rejected"`, fall back to IMDb link, settings says "Key rejected by TMDb". No retry until the key changes. | no            |
| 3   | 429                                                 | See §4. Rows keep the IMDb link and may retry on re-entering the viewport after the pause.                                                                       | no            |
| 4   | 5xx / timeout / offline                             | Transient. Row keeps the IMDb link. Retry bounds per §4.                                                                                                         | no            |
| 5   | 200, all result arrays empty                        | "Not on TMDb". No rating shown.                                                                                                                                  | negative, 2 d |
| 6   | 200, type mismatch (title says TV, TMDb says movie) | Treated as not found. Never show a rating for the wrong title.                                                                                                   | negative, 2 d |
| 7   | Malformed JSON or unexpected shape                  | Treated as transient. Logged without the body.                                                                                                                   | no            |
| 8   | Daily soft cap (1,000) reached                      | Badges show "—" with a tooltip that says why. Cached ids still render.                                                                                           | n/a           |
| 9   | Detail fetch hits threat-defence/captcha            | Existing 60 s pause, no negative cache. TMDb queue is not involved.                                                                                              | no            |
| 10  | GM storage write fails or is full                   | Keep working from memory for the session. Drop the oldest entries first (cap 3,000).                                                                             | partial       |
| 11  | Row hidden by seen/ignore/threshold/filter          | Never intersects, so never fetched.                                                                                                                              | n/a           |
| 12  | `@connect` host denied by Tampermonkey prompt       | Treated like a network failure. Settings shows "Browser blocked api.themoviedb.org".                                                                             | no            |

Rule of thumb: **only a definitive answer from TMDb (hit, or empty) is cached.** Errors are never
cached, so a bad hour cannot poison a week.

## 6. Caching

- **Detail queue:** `rbhl_thumb_cache` entry grows to `[urls[], ts, imdb]`. Old two-element
  entries read as `imdb` unknown and are re-fetched only when ratings are on and the row is visible.
- **Ratings:** `rbhl_rating_cache` = `{ tt: [kind, vote_average, vote_count, tmdbId, ts] }`.
  Keyed by IMDb id (not torrent id), so five rips of one film cost one call.
- **TTL:** 7 d hit, 2 d miss, **hard ceiling 180 d** (TMDb terms forbid caching beyond 6 months).
- **Cap:** 3,000 entries, evict oldest `ts`. Roughly 150 KB.
- **De-dup:** in-flight `Map<tt, waiters[]>`.
- **Write-back:** debounced 1 s. **Clear cache** button in settings.
- **Reads before network, always.** A fresh cache entry is rendered without touching the queue
  or the daily counter.

## 7. Privacy and volume tradeoffs

- With no key: TMDb learns nothing. With a key: TMDb sees the user's IP, key, and the IMDb ids of
  rows they actually scrolled to. It does not see page URLs or torrent names.
- `rargb.to` sees nothing new. The detail fetches are the ones thumbnails already make.
- Worst case with ratings on: ≤ 1 TMDb call per unique visible IMDb id per 7 days. A 2,500-row
  scroll costs at most as many same-origin fetches as thumbnails already do.
- Attribution required by TMDb terms (logo plus the "not endorsed" notice) ships with Phase 2c.

## 8. Test plan

IDs are for the PR checklist. All use `TEST_FAKE_KEY`. No test touches the real network, and the
harness keeps blocking every other external host.

**Unit (`test/rating.test.mjs`, `npm run test:rating`, added to `ci`)**

| ID  | Case                                                                                                                      |
| --- | ------------------------------------------------------------------------------------------------------------------------- |
| U1  | Source guard: userscript has no 32-hex or `eyJ…` literal outside comments.                                                |
| U2  | `redactKey("fail TEST_FAKE_KEY x")` masks the key. Short/empty key is a no-op, not a crash.                               |
| U3  | Request builder puts the token in `Authorization`, never in the URL. v3 fallback uses `api_key=` only for a 32-hex value. |
| U4  | Cache: hit TTL 7 d, miss TTL 2 d, 180 d ceiling, cap eviction, legacy `[urls, ts]` read.                                  |
| U5  | `parseFindResponse`: hit, empty, type mismatch, malformed, wrong shape.                                                   |
| U6  | Backoff calculator: `Retry-After` clamp, default 60 s, jitter bounds, retry cap of 2, 3×429 stop.                         |
| U7  | `budgetTick`: increments, rolls over at local midnight, soft cap at 1,000.                                                |
| U8  | Log call sites: a spy on `console` during a forced 401 and 429 never sees the token or an `Authorization` header.         |

**Harness (`test/run.mjs`, `loader.mjs` routes `api.themoviedb.org` to canned JSON)**

| ID  | Case                                                                                                                |
| --- | ------------------------------------------------------------------------------------------------------------------- |
| H1  | No key: 0 requests to `api.themoviedb.org`, IMDb pills render, no console errors.                                   |
| H2  | Key set: `★` badges render, ≤ 1 request per unique IMDb id, none for hidden rows.                                   |
| H3  | 401: exactly 1 TMDb request, badges fall back, settings shows "rejected", no retry after reload within the session. |
| H4  | 429 with `Retry-After: 60`: queue pauses, no further TMDb requests in the window, thumbnails unaffected.            |
| H5  | 5xx: ≤ 2 retries per id, nothing cached, then IMDb link.                                                            |
| H6  | Warm cache: 0 requests, 0 budget ticks, `p1` perf thresholds unchanged.                                             |
| H7  | Remove key: `rbhl_tmdb_token` is gone from storage and the next scroll sends 0 TMDb requests.                       |
| H8  | Non-media rows (games, xxx, soundtrack) never enter either queue.                                                   |

**Manual live check (once, by the maintainer, with their own key):** Test-key button for valid
and invalid keys, one real lookup, confirm the token appears in no URL in the browser devtools
network tab.

## 9. Acceptance mapping (issue #23)

| Criterion                                        | Where                           |
| ------------------------------------------------ | ------------------------------- |
| Key handling designed and documented before code | §2                              |
| Lazy and cached                                  | §3, §6, `tmdb-enrichment.md` §4 |
| Degrades gracefully with no key                  | §1, §5 row 1                    |
| Conservative movie/TV detection                  | `tmdb-enrichment.md` §6         |
| Privacy and request-volume tradeoffs             | §7, `tmdb-enrichment.md` §7     |
| No shared key, no prohibited scraping            | §1, §2                          |

The implementation (Phases 1–2) is **not** part of this change, so the issue stays open.
