# HANDOFF — rarbg-enhancer

> Living doc for resuming work on this repo (or handing off to another AI session). Update on every meaningful change. If something here is stale, fix it before doing anything else.

## Current state — 2026-12-06

- **Version**: `6.4.2` (on main, 496deba). `@name` carries no version (#41).
- **6.4.2**: perf fix (PR #97, merged): page watcher re-processed the whole document per added row. Live on 6.4.1: 1,150 rows, 38.7 s long tasks in ~58 s, worst freeze 1.94 s. Now only new rows, once per batch; harness at 1,440 rows worst freeze 2,265 ms -> 54 ms, late-page append 2.2 s -> ~0.1 s. Also: category blocking never worked on rargb.to (selector expected `/static/20/images/categories/`, site uses `/static/images/categories/`); now `img[src$="/cat_newN.gif"]`, covered on appended pages by tests f1-f4. Note "block XXX" is on by default, so t3 disables it.
- **6.4.1**: with "Hide rows below threshold" on, pages where filtering left nothing to scroll stuck on page 1 (live: 24 of 25 rows hidden). Auto-scroll assist now re-checks after infinite scroll starts, after each page and on resize, and shows a "Load more" status with the hidden-row count at its safety cap (fix PR #95, merged).
- **6.4.0**: hover-scrub screenshot gallery in the Thumbnails column (PR #93) plus high-resolution hover preview. Settings `hoverScrub` / `hoverPreview`, default on.
- **Live checks done (2026-12-06, rargb.to, Chrome)**: **6.4.2 verified live**: `/movies/` scrolled ~58 s with hide-below on (100 seeders): 2,500 rows / 100 pages, 559 visible, 0 long tasks over 50 ms, slowest frame 74 ms, frame p50 8 / p95 9 ms, 33 MB heap, 0 duplicates, 0 broken thumbnails. Same test on 6.4.1: 1,150 rows / 46 pages, 83 long tasks (38.7 s total, worst 1.94 s), per-page cost growing 239 -> 820 ms. 6.4.1 auto-load loaded pages 2-4 unscrolled (6.4.0 stayed at 1 visible row). 6.4.0 hover scrub, segment bar (one per image), full-res preview and restore on leave. 6.3.1: 0 broken thumbnails over 1,275 rows, `/torrents/N/` paging and search pages (140 rows / 7 pages) OK. Screenshot `test/artifacts/2026-12-06-v6.3.1-rargb-live.jpg`.
- **How tests work**: `test/run.mjs` serves real rargb.to captures from `test/fixtures/live` through `test/harness/server.mjs`; `npm test` and `npm run test:strict` enforce all harness tests. `npm run ci` also runs `test:color`, `test:pager`, `test:thumbs`, `test:hover` and `test:ui`.
- **Dashboard**: [`progress.json`](progress.json) is the source of truth; `npm run dashboard` renders [`docs/dashboard/index.html`](docs/dashboard/index.html). Claude artifact snapshot: [`docs/dashboard/artifact.html`](docs/dashboard/artifact.html).
- **Open follow-ups**:
  - 77 ESLint warnings, including `no-undef`; fix them, then flip `no-undef` to `error`.
  - Retry/backoff for failed page loads; CAPTCHA/challenge page mid-scroll; null-guards; lazy-load/remove the Tesseract blob. (Dedupe across pages: 0 duplicates seen live.)
  - Open feature issues: #8, #9, #10, #11, #15, #16, #17, #18, #19, #20, #21, #22, #23, #24, #25, #35, #45.
- _Last updated: 2026-12-06 18:15 MST_

### Previous state — 2026-05-01 (historical)

- **Version shipped**: `6.2.7`
- **Branch**: `main`
- **CI status**: passing (lint + header validate)
- **Repo visibility**: private
- **License**: MIT (sharmanhall + Faris Hijazi attribution preserved)
- **Working tree**: clean
- **Open in-flight PRs**: 7 historical drafts (#48–#54, see below) + 1 dependabot eslint upgrade #3 (held — see "Known landmines")

## Quick orientation for a fresh AI session

```bash
# Clone
gh repo clone tyhallcsu/rarbg-enhancer
cd rarbg-enhancer
npm install

# Run the same checks CI runs (must pass before any PR)
npm run ci

# Make a branch
git checkout -b fix/your-thing
# edit rarbg-enhancer.user.js, bump @version (and package.json + README badge), update CHANGELOG.md
# open PR — CI must pass before merge
```

**Repo layout**: see README. The userscript is a single `rarbg-enhancer.user.js` (~3500 lines). All behavior lives there. The `test/artifacts/` dir holds Playwright-driven verification screenshots from prior sessions.

## Version arc — what shipped when

| Version | PR | Highlights |
|---|---|---|
| 6.2.0 | (initial) | Seed of the merged userscript: v5 highlighter + RBHighlighter IIFE + RBSettingsPanel modal |
| 6.2.1 | [#38](https://github.com/tyhallcsu/rarbg-enhancer/pull/38) | Imported upstream screenshots/icons, fixed broken `@updateURL`/`@downloadURL` |
| 6.2.2 | [#39](https://github.com/tyhallcsu/rarbg-enhancer/pull/39) | Auto-scroll fix for filter-shrunk pages, GM_config panel restyle (closes #34) |
| 6.2.3 | [#40](https://github.com/tyhallcsu/rarbg-enhancer/pull/40) | First attempt at the FAB-doesn't-fire bug — moved listener to shadow root, didn't actually fix it. Cheap bugs #6 / #7 / #36 done |
| 6.2.4 | [#43](https://github.com/tyhallcsu/rarbg-enhancer/pull/43) | Second attempt at FAB bug — moved to document level. Still didn't work |
| 6.2.5 | [#44](https://github.com/tyhallcsu/rarbg-enhancer/pull/44) | **Third + final FAB fix**: register listener in PAGE WORLD via injected `<script>`. Sandbox-registered listeners don't receive cross-shadow click events under `@grant unsafeWindow` |
| 6.2.6 | [#46](https://github.com/tyhallcsu/rarbg-enhancer/pull/46) | Switch click forwarding (`<span>` → `<label>`), modal credits, legacy panel dark redesign with custom toggle switches via `appearance: none` |
| 6.2.7 | [#47](https://github.com/tyhallcsu/rarbg-enhancer/pull/47) | Switch sizing regression fix (the `.row label` rule was stretching switches). Esc-to-close + × button on legacy panel. Iframe sized to actually fit viewport |

## Architecture cheat-sheet

The userscript wraps everything in a main IIFE. Key modules at the bottom:

- **`RBHighlighter`** (~line 2244 of v6.2.7) — finds the seeder column dynamically (`.lista2t a[href*="seeders"]`), tags qualifying rows with `data-rb-hl="1"` and below-threshold rows with `data-rb-below="1"`. Pass is idempotent (wipes attrs first, retags). Uses MutationObserver on every `.lista2t > tbody`. Exposes `unsafeWindow.__rbhl = { settings, apply, reHighlight }`.
- **`RBSettingsPanel`** (~line 2664+) — Shadow-DOM modal. Builds DOM via `innerHTML` of a scaffold then moves children into the shadow root. Click delegation registers in PAGE WORLD via injected `<script>` (see "Known landmines" below). Exposes `unsafeWindow.__rbhlPanel = { open, close, toggle, isOpen, refreshCounter, dispatchAction, dispatchSetting }`.
- **`GM_config.init({ css, events, fields })`** (~line 286+) — legacy panel. The `css` field redesigns the iframe contents. The `events.open(doc)` callback injects the × close button. Outer iframe element is restyled via `addCss()` in the parent doc (see "Outer iframe" comment near line 731).
- **InfiniteScroll** — set up around line 786, exposed as `unsafeWindow.__infScroll` for `RBHighlighter.ensureScrollable()` to poke when filtering shrinks the page below the viewport.

Settings storage uses two namespaces:
- `rbhl_*` keys via `GM_setValue` — highlighter-specific (threshold, color, hideBelow, autoScrollAssist, enabled). Live-applied.
- `GM_config` storage — legacy enhancer toggles (largeThumbnails, infiniteScrolling, etc.). Reload-required.

## What's open / next

### Highest-priority quick wins (all under 50 LoC each)

| Issue | Title | Why it matters |
|---|---|---|
| **#41** | Drop version from `@name` | Each version still installs as a NEW script in TM (because TM keys on namespace+name). Fix is one line. **Eliminates the manual "disable old version" friction tax** that has been blocking smooth iteration |
| #6 | Switch `background:` shorthand to `background-color:` | ✅ done in 6.2.3 (close issue) |
| #7 | Idempotent highlight pass | ✅ done in 6.2.3 (close issue) |
| #34 | Restyle legacy panel | ✅ done in 6.2.6 (auto-closed via #46) |
| #42 | FAB click broken | ✅ done in 6.2.5 (auto-closed via #44) |
| #36 | Port upstream image-host rules | ✅ done in 6.2.3 (close issue) |
| #11 | Page summary bar above results | ✅ partially done — counter pills inside modal in 6.2.3. The "above the results table" version isn't done. Could close + dupe to #45 |
| #45 | Surface counts outside the modal (FAB tail or floating widget) | New feature request from 6.2.6 review. 4 design options spelled out in issue body. Recommended: Option A (FAB tail) |

### Open issues by milestone

- **v6.1 — filtering & performance**: #4 cache column index, #5 fake gradient decision, #8 multi-criteria filter, #9 client-side sort, #10 saved presets, #12 DEBUG flag toggle, #41 (above)
- **v6.2 — UX & QoL**: #13–#21 (color tier UX, color-blind palettes, dark mode, keyboard shortcuts, seen/ignore list, etc.), #45 (above)
- **v7.0 — stretch**: #22 anti-spam, #23 IMDb/TMDb enrichment, #24 export, #25 per-category presets

`gh issue list -R tyhallcsu/rarbg-enhancer --state open --limit 50` for the live view.

## Known landmines

These are the non-obvious gotchas I (and a successor) need to remember:

1. **Sandbox event-listener bridging is broken for cross-shadow click events under `@grant unsafeWindow`.** Listeners registered from the userscript's TM sandbox don't receive click events that originate inside our shadow root, regardless of where the listener is attached (FAB element, shadow root, document — none work). The fix: register handlers from PAGE WORLD via an injected `<script>` element that calls back into the sandbox via the exposed `unsafeWindow.__rbhlPanel.dispatch*` API. This is documented in v6.2.5's commit message and the in-file comment block above the script-injection code (~line 2900). **Don't try to "simplify" by going back to direct `addEventListener` on shadow elements.** Three versions and a Playwright debugging session were spent learning this.

2. **The `var meta = { rawmdb: function () { ... } }` wrapper at the top of the file is fragile.** Prettier-formatting it can break the regex-based reflection at the bottom of that function (which extracts `@include` URLs from comment text). The file is `.prettierignore`d AND `.eslintignore`d for this reason. #37 tracks dropping the wrapper entirely (matches what upstream did in their commit `1dffea4`).

3. **Each version installs as a NEW script in TM** because `@name` includes the version (`RARBG Enhancer + Highlighter (Merged) 6.2.7`). TM keys on namespace+name. **Until #41 lands, every fix-and-verify cycle requires manually disabling the previous version in the TM dashboard.** This is the highest-priority quick win available.

4. **GM_config save() always reloads the page.** The legacy panel's `Save` button calls `events.save` which we have set to `location.reload()`. This is upstream's design — the new floating modal exists partly to avoid this for highlighter settings.

5. **The `@require`d third-party libs** (jQuery, infinite-scroll, mousetrap, ocrad, GM_fetch, GM_config) are pinned to mid-2010s versions hosted on jsdelivr / raw.githubusercontent.com. If those URLs 404 or rate-limit, the userscript breaks. Long-term: vendor inline.

6. **uBlock Origin Lite is installed in the saved Playwright profile** at `~/.cache/playwright-tampermonkey-profile/` — handy because RARBG mirrors are ad-heavy. The profile snapshot is documented in `~/.claude/skills/playwright-tampermonkey/SKILL.md`.

7. **Free-tier private repos can't have branch protection.** `gh api .../branches/*/protection` returns 403. Both legacy branch protection and the newer Rulesets API are gated. Either upgrade to GitHub Pro or make the repo public to enable. Documented in the original repo-bootstrap report.

## Testing — Playwright + Tampermonkey

The skill at `~/.claude/skills/playwright-tampermonkey/` documents:
- Two approaches (real Tampermonkey + saved profile, vs. addInitScript with GM_* shim)
- Diagnostic snippets for "listener doesn't fire" bugs (in `diagnostics.js`)
- A runner script for headless CI-style verification
- A `restore-profile.sh` for restoring the Tampermonkey + uBlock profile

Saved profile: `~/.cache/playwright-tampermonkey-profile` (~128 MB)
Active MCP profile: `~/Library/Caches/ms-playwright/mcp-chrome-XXXXXX/` (hash-suffixed, latest one wins)

## In-flight PRs as of this writing (2026-05-01)

- **#48–#54** — historical draft PRs for the 7 squashed-merged feature branches. Reference snapshots only; safe to close + delete branches.
- **#3** — dependabot bump eslint 8 → 10. **Held**: eslint 9+ requires flat config (`eslint.config.js`); merging this without migrating breaks `npm run lint`. Fix path: either migrate config first OR keep eslint 8.
- **#1, #2** — dependabot bumps for actions/checkout and actions/setup-node — already merged.

## How to resume

If you're a successor AI session, start with:

1. `gh issue list -R tyhallcsu/rarbg-enhancer --state open --limit 50` — what's open
2. `gh pr list -R tyhallcsu/rarbg-enhancer --state open` — what's in flight (mostly the 7 historical drafts; ignore those)
3. **#41 is the obvious next move.** One-line change. Removes blocker. Then everything else iterates more smoothly.
4. After #41: pick from v6.1 milestone issues. The "cheap bugs" labeled `priority:medium` or `priority:high` with small scope are best.

## Sources of truth

- Userscript: [`rarbg-enhancer.user.js`](rarbg-enhancer.user.js) — single file, all behavior
- Settings reference: [`docs/SETTINGS.md`](docs/SETTINGS.md)
- Install: [`docs/INSTALL.md`](docs/INSTALL.md)
- Code walkthrough: [`docs/CODE-WALKTHROUGH.md`](docs/CODE-WALKTHROUGH.md)
- History: [`CHANGELOG.md`](CHANGELOG.md)
- Conventions: [`CONTRIBUTING.md`](CONTRIBUTING.md)
- Playwright testing: `~/.claude/skills/playwright-tampermonkey/SKILL.md`

## Round 15 — v6.5.0 (10 features via integration PR #100) — 2026-12-06 22:55 MST

Ten open feature issues built as parallel cli-subagent lanes, merged through one
integration PR (#100, squash `5a2978a`) after a single review gate. The review caught
**7 real cross-feature P1 regressions** that only surface when all ten features share one
file; each was fixed on-branch before merge:

- D1/D2, D3/D4, D7 — earlier rounds (fixed).
- **D8** — the #19 copy-magnet anchors (`a.torrent-mc` / `a.torrent-mc-all`) carry a
  `title` tooltip; `updateSearch` and `updateTorrentGroups` collected every `a[title]`
  in a row, so `-link` hid every row. Fix: exclude the helper anchors from those three
  selectors. Regression test `test/search-mc.test.mjs`.
- **D9** — the #19 copy toast used inline `z-index:2147483647`, which the ad-remover's
  `[style*="2147483647"]` selector deleted on sight. Fix: toast z-index one below the sentinel.
- **D10** — the #15 dark-mode lane added a `prefers-color-scheme: light` block that
  repainted the modal light for every light-mode user. Fix: dropped the light block.

Final head `8615c0f`, review PASS (0 defects), `npm run ci` green (all `test:*` wired).

| Feature | Issue | Lane |
|---|---|---|
| Export results to CSV/JSON | #24 | r-export |
| Anti-spam / ad-domain filtering | #22 | r-antispam |
| Search-term highlight | #21 | r-highlight |
| Row hover preview | #20 | r-hover |
| One-click magnet copy | #19 | r-magnet |
| Seen / already-viewed marking | #18 | r-seen |
| Keyboard shortcuts | #17 | r-keys |
| Column sort | #9 | r-sort |
| Dark mode | #15 | r-dark |
| Legend / color-tier help | #16 | r-legend |

Dashboard (`docs/dashboard/index.html`) regenerated from `progress.json` (`npm run dashboard`):
30/32 lanes merged, open roadmap 24 -> 14. Not published to Greasy Fork (owner's step).

## v6.6.0 — filter panel, presets, category presets, live counts — 2026-12-07 01:48 MST

Release PR from branch `release/v6.6.0` (cut from main `1ad89f8`). Timestamp written just
before the release commit. Merge, tag and GitHub release are the orchestrator's step.

**Shipped (all merged to main before the release PR):**

| Feature | Issue | PR |
|---|---|---|
| Multi-criteria filter panel | #8 | #108 |
| Saved filter presets | #10 | #110 |
| Per-category default presets | #25 | #111 |
| `highlighted / total` count on the ⚙ button | #45 | #107 |
| Summary bar above results | #11 | #107 |
| Image proxy opt-in (`ENABLE_IMAGE_PROXY`, default off) | #35 | #106 |
| p1 late-append perf floor raised to 100 ms | — | #109 |
| TMDb/IMDb enrichment design doc | #23 (design only) | #102 |

- Image proxy: the old proxy code was never called, so it was effectively off already. The
  toggle now really loads detail-page description images through `proxy.duckduckgo.com`.
- **#111 redesign**: category presets never write `rbhl_filters`. The filters in effect on a
  page are: per-tab session override (`rbhl_catPresetSession`, sessionStorage) ?? category
  preset (`rbhl_catPresets`) ?? the user's own filters (`rbhl_filters`). A hand edit or preset
  Apply on a category page becomes that tab's override for that category; "undo" drops to
  the user's own filters for the tab; turning auto-apply off reverts pages immediately.
- Release housekeeping: the six `test/review-pr*.test.mjs` proof files (PRs #100, #103, #107)
  were folded into export / sort / r-keys / magnet / dark / filters / counts suites with every
  assertion kept, then deleted. Every `test/*.test.mjs` is wired into `npm run ci`. The
  folded #107 case now waits (bounded) for the summary bar to catch up with an auto-scroll
  append; it raced in the full CI run once before that.

**Open issues remaining** (`gh issue list`, 2026-12-07): #23 only (TMDb enrichment; design done).

**Known flaky tests:**

- `test:keys` teardown once logged "Fetch response has been disposed" (Playwright teardown).
- p1 perf timing on busy machines (floor now 100 ms, #109).
- The review gate's local `npm run ci` failed on that noise and BLOCKED #109 and #111 even
  though the reviewers passed them and GitHub CI was green. Treat a lone timing/teardown
  failure as noise: re-run that suite alone once before blocking.
- ESLint: 85 warnings, 0 errors.

**Next steps:** TMDb phase 1 per [`docs/design/tmdb-enrichment.md`](docs/design/tmdb-enrichment.md) (#23).
Greasy Fork publish stays the owner's step.
# f1217x n3-rarbg handoff

- Issue #23: main already had `docs/design/tmdb-enrichment.md` (keys, budget, UX). Added
  `docs/design/tmdb-keys-and-rate-limits.md` for the gaps: per-host limits, backoff, failure-mode
  matrix, consolidated test plan with IDs.
- Docs only. Implementation phases remain open; issue not closed.
