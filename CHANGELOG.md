# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [6.6.0] — 2026-12-07

### Added

- Filters panel in the settings modal: hide rows by seeders (min/max), leechers, seed/leech ratio, size range, category, title regex (must / must not match) and uploader (trusted-only or block list). Applies live, including to infinite-scroll pages; composes with hide-below-threshold, search, the ignore list and spam hiding; invalid regex or size shows an inline error (#8).
- Saved filter presets: save the current filters under a name, then Apply, Rename or Delete them. If stored presets can't be read (e.g. after a downgrade) the panel offers "Reset presets" (#10).
- Per-category default presets for Movies, TV, Games, Music, Software, Anime, XXX and Other, auto-applied on that category's pages (subcategories included) with an "Auto-applied … · undo" note. Category presets never write your own filters; a hand edit on a category page wins for that category in that tab. Off switch: "Auto-apply category presets" (#25).
- Live `highlighted / total` count beside the ⚙ button; off switch: "Show count on the gear button" (#45).
- Summary bar above the results: loaded, visible and highlighted rows, average seeders and median size of the visible rows, updated as you filter, sort, ignore or scroll; off switch: "Summary bar above results" (#11).

### Changed

- The image proxy is now opt-in: new setting `ENABLE_IMAGE_PROXY` ("Enable Image Proxy"), default off. It was effectively off already because nothing called the proxy code; turning the toggle on now really loads detail-page description images through `proxy.duckduckgo.com` (at page load and for images added later; reload after changing). Ported from upstream 1.6.36 (#35).

### Tests

- The p1 late-append perf floor is 100 ms so shared CI runners stop failing on noise (#109).
- New suites: `test:filters`, `test:presets`, `test:catpresets`, `test:counts`, `test:proxy`.
- Reviewer proofs from PRs #100, #103 and #107 (`test/review-pr*.test.mjs`) folded into the feature suites (export, sort, r-keys, magnet, dark, filters, counts); every `test/*.test.mjs` file now runs in `npm run ci`.

### Docs

- Design for IMDb/TMDb rating badges: `docs/design/tmdb-enrichment.md` (#23; design only, no code yet).

## [6.5.0] — 2026-12-06

### Added

- Export visible results to JSON/CSV and copy to clipboard (#24).
- Anti-spam suspicion scoring with a per-row badge and opt-in hiding by threshold (#22).
- Search-term highlighting in result titles, HTML-escaped and toggleable (#21).
- Row hover/focus tooltip showing size, seeders/leechers, category, uploader and date; no network calls (#20).
- Quick per-row magnet copy plus a copy-all-visible bulk action (#19).
- Seen / ignore list: hide ignored releases and mark seen ones, persisted by row id, with a clear option (#18).
- Keyboard shortcuts — H (toggle hidden), M (modal), / (focus filter), J/K (move selection) — suppressed while typing (#17).
- Client-side column sort by seeders, leechers, size or title, with a size parser (KB/MB/GB/TB) for correct numeric order (#9).
- Dark-mode-aware styling for the script's own UI via `prefers-color-scheme` (#15).
- Color-tier legend in the modal, generated from the same tier definitions the row coloring uses (#16).

## [6.4.2] — 2026-12-06

### Fixed

- Multi-second freezes while scrolling large result lists. Measured live on rargb.to with 6.4.1: 1,150 rows, 38.7 s of long tasks in ~58 s, worst freeze 1.94 s, growing with every page. Cause: the page watcher re-processed the whole document once per added row, plus forced layout per row and a per-row table scan. Now only new rows are processed, once per batch. Harness at 1,440 rows: worst freeze 2,265 ms -> 54 ms; late-page append 2.2 s -> ~0.1 s.
- Blocking a category (Movies, TV, XXX, ...) never removed rows on rargb.to: the selector expected /static/20/images/categories/; it now matches rargb.to's /static/images/categories/ icons, on appended pages too.

### Changed

- 'block XXX' now defaults to off. It never worked on rargb.to before this release, so defaulting it on would suddenly hide rows. If you previously saved settings with it on, it stays on — turn it off in Full settings.

### Verified

- 6.4.2 verified live on rargb.to (2026-12-06, `/movies/`, ~58 s scroll, hide-below on): 2,500 rows / 100 pages, 0 long tasks over 50 ms, slowest frame 74 ms, frame p95 9 ms, 33 MB heap.
- Same test on 6.4.1: 1,150 rows / 46 pages, 83 long tasks totalling 38.7 s (worst 1.94 s, 43 over 200 ms), frame p95 17 ms, per-page cost growing 239 -> 820 ms.
- 0 duplicate rows, 0 broken thumbnails, 1 header row on 6.4.2.
- 6.4.1 auto-load verified live on rargb.to (2026-12-06).

## [6.4.1] — 2026-12-06

### Fixed

- With "Hide rows below threshold" on, pages where filtering left nothing to scroll stayed stuck on page 1 (observed live on rargb.to: 24 of 25 rows hidden, no further pages ever loaded). The auto-scroll assist now re-checks after infinite scroll starts, after each page, and on resize, and shows a "Load more" status with the hidden-row count when its safety cap is reached.

### Verified

- Hover-scrub segment bar verified live on rargb.to (2026-12-06).

## [6.4.0] — 2026-12-06

### Added

- **Hover-scrub screenshot gallery** in the Thumbnails column: move the cursor left-right over a thumbnail to cycle through all of that torrent's screenshots; a segment bar shows the position.
- **High-resolution hover preview**: a short hover opens a larger preview using full-size image URLs (tmdb `original`, Chevereto `.th` removal, imgbox `_o`, thumbsnap `/i/<id>.png` with `/s/` and thumbnail fallbacks).
- Settings `hoverScrub` and `hoverPreview` (both default on), with toggles in the settings modal.

### Fixed

- Description "MORE" images restored: fetched same-origin instead of through `GM_fetch`, which hit Cloudflare.
- Removed the undefined `endImageCycle` handler and the remote cursor image.
- thumbsnap previews: thumbnails are `/t/<id>.<ext>` (160px crop) and `/i/<id>.<ext>` does not exist; the chain is now `/i/<id>.png`, `/i/<id>.<ext>`, `/s/<id>.<ext>`, then the thumbnail.

### Verified live

- v6.3.1 on rargb.to: 0 broken thumbnails across 1,275 rows; `/torrents.php` paging works (screenshot: `test/artifacts/2026-12-06-v6.3.1-rargb-live.jpg`).

### Tests

- Reviewer proofs for the hover gallery (description link follows the scrubbed image, v6.3.x cached posters still scrub, no flicker on portrait-to-landscape) folded into `test/hover.test.mjs`.

## [6.3.1] — 2026-12-06

6.3.0 reported thumbnail and pagination fixes that were only verified against invented test pages; on rargb.to every thumbnail was broken and `/torrents.php` stopped after page 1. This release fixes them against markup captured from the real site.

### Fixed

- **Thumbnails**: loaded lazily from each torrent's detail page (max 3 concurrent requests, cached).
- **Icons**: fallback icons are inline `data:` URLs; no more requests to the dead `dyncdn.me` host.
- **Pagination**: `/torrents.php` pages through `/torrents/N/`; a page that returns zero rows shows "Load more" instead of "End of results".
- **Version badge**: the modal reads its version from the script header (`GM_info`) instead of a hardcoded string.
- **Hover sound**: no longer throws when the browser blocks playback without a user gesture.

### Tests

- The harness now uses live rargb.to captures (`test/fixtures/live`) and models a dead `dyncdn.me`; all 10 harness tests are enforced (`npm test`), plus colour, pager, thumbnail and UI suites in `npm run ci`.

## [Unreleased]

### Fixed

- Restored matching for `proxyrarbg.to` and `unblockedrarbg.org` mirrors
  (explicit `@match` entries; the `@include` fallback now accepts
  `rarbg`/`rargb` anywhere within a hostname label).

## [6.3.0] — 2026-12-06

### Fixed

- **Thumbnails**: `setThumbnail` used `onLoad` (never fired); now real `onload`/`onerror` with a big → small → icon fallback chain. `extractThumbnailSrc` parses `onmouseover` with a regex (single, double and escaped quotes, `data-src` and inline `<img>` fallbacks, URL-validated) instead of fixed char offsets. Adds `.com/i-1/` and `/1s/` host rules to the thumbnail path (#36).
- **Pagination**: infinite scroll reads the next-page link from each newly loaded page instead of reusing page 1's pager positions, so it no longer skips, repeats or stops early; never loads a page twice; shows an "End of results" row; offers a "Load more" retry when a page fails. The append handler finds the File column from the appended page's header, handles every appended item, and adds thumbnails and DL/ML links to new rows immediately.
- **Dependencies**: all `@require` libraries pinned to exact versions/commits on jsDelivr with `#sha256=` SRI; jQuery 3.4.0 → 3.7.1. The header validator rejects floating `@require` URLs.
- **Mirrors**: explicit `@match` list plus one anchored `@include` fallback replace the junk `@include` entries; `MIRROR_PROFILES` scaffolding added for per-mirror selectors.
- **Highlighter**: polling timers replaced by a single `MutationObserver` (#4); highlights are cleared on rows that no longer qualify when the threshold changes (#7).

### Added

- Highlight colour is a 5-tier log-scale gradient with WCAG-based black/white text (#5, #6, #13) and a new colour-blind-safe "Palette" setting (#14).
- Menu command "Toggle debug logging" (`rbhl_debug`) (#12).
- Offline Playwright fixture harness: `npm test`, `npm run test:strict`, `npm run test:color`.
- Status dashboard (`progress.json`, `npm run dashboard`, `docs/dashboard/`) and `.github/CODEOWNERS`.

### Changed

- `// @name` no longer includes a version number (#41). Tampermonkey installs 6.3.0 as a new script one time; delete the old "…6.2.x" entry. Later updates install in place.
- Console logging is off by default (gated by `rbhl_debug`); the `meta.rawmdb` wrapper is removed and metadata is read from `GM_info` (#37).
- CI lints the userscript and runs the fixture tests.

## [6.2.8] — 2026-04-30

### Changed

- **README hero image** is now an original screenshot of the floating
  Shadow-DOM settings modal open on a live `rargb.to` page, showing the
  live counter pills (rows / highlighted / hidden) and all toggle
  sections. Replaces the upstream-inherited general-page screenshot
  that didn't surface the differentiating feature of this fork. Old
  asset (`docs/screenshots/Screenshot_Rarbg_general.png`) is preserved
  on disk for reference.
- **README "New in this fork" section** gains a dedicated subsection
  for the floating settings modal, calling out the live-applied counter
  pills, `Esc` / `Ctrl`+`/` keyboard shortcuts, click-outside-to-close
  scrim, and Shadow-DOM isolation from RARBG's page CSS.
- **Auto-update note** in README and `docs/INSTALL.md` no longer warns
  about the private-repo limitation. With the repo public, Tampermonkey's
  `@updateURL` polling works transparently.
- **In-file CHANGELOG comment block** at the top of
  `rarbg-enhancer.user.js` was stale (still labeled "Merged build
  6.2.0"). Truncated to a one-liner pointer to `CHANGELOG.md` so the
  per-version history has a single source of truth.

### Added

- `@contributor Cisco` line in the userscript header — README's Credits
  block already credited Cisco for the original "add magnet link" idea,
  but the header didn't. Now consistent across both.
- `docs/PUBLISH-AUDIT.md` — pre-publication audit captured ahead of
  this release, useful as a checklist for future polish passes.

### Fixed

- `docs/INSTALL.md` no longer points at issue [#34](https://github.com/tyhallcsu/rarbg-enhancer/issues/34)
  as "tracked for a redesign" — the legacy GM_config redesign actually
  shipped in v6.2.6 (closed via [#46](https://github.com/tyhallcsu/rarbg-enhancer/pull/46)).

## [6.2.7] — 2026-05-01

### Fixed

- **Modal toggle switches stretched full-width across their row** —
  regression from v6.2.6's `<span class="switch">` → `<label class="switch">`
  swap. The CSS rule `.row label { flex: 1 1 auto; … }` was generic
  enough to match both the outer text label AND the new inner switch
  label, so flex stretched the switch to fill the right column.
  Fix: tightened the selector to `.row > label:not(.switch)`. Switches
  now render at 38×22 again. Click-forwarding from the v6.2.6 fix is
  preserved.
- **Legacy `GM_config` panel had no Esc-to-close** — added a parent-
  document keydown listener that calls `GM_config.close()` when Esc
  fires AND the iframe is currently visible. Doesn't fire for normal
  Esc presses elsewhere.
- **Legacy panel had no discoverable × button** — added one to the panel
  header via `GM_config.init({ events: { open(doc) {…} } })`. Styled to
  match the modal's × (32×32, hover lightens). The native Close button
  at the bottom is preserved.
- **Legacy panel often overflowed the viewport** — capped iframe to
  `min(85vh, 720px)` × `min(90vw, 640px)` and centered it via
  `inset: 50% auto auto 50%; transform: translate(-50%, -50%)`. Content
  scrolls inside the iframe rather than spilling.

## [6.2.6] — 2026-05-01

### Fixed

- **Toggle switches in the modal weren't clickable** — only the row's text
  label forwarded clicks to the input. Clicking the visible switch element
  did nothing. Fix: changed the switch container from `<span class="switch">`
  to `<label class="switch">` so clicking anywhere inside the switch (slider,
  pill body, or the hidden input) toggles natively. The `.switch` CSS
  selector still applies, so the styling is unchanged.

### Changed

- **Legacy `GM_config` panel completely redesigned** to match the floating
  modal. Always-dark theme (no more `prefers-color-scheme` branch — the
  modal is always dark, the panel matches). Native checkboxes are now
  styled via `appearance: none` into the same toggle-switch look as the
  modal. Native radios get matching custom rendering. Section headers use
  the same uppercase blue-cyan label + underline aesthetic. Save button
  uses the same gradient. Mirrors textarea bumped to 12 lines tall with
  monospace font and dark bg.
- The GM_config iframe element itself (chrome around the panel) gets a
  rounded 14px corner, shadow drop, no black border. Applied via the outer
  document's stylesheet block since `GM_config.init({ css })` only injects
  inside the iframe.

### Added

- Modal footer credits line: `by sharmanhall · github.com/tyhallcsu/rarbg-enhancer`,
  with both pieces linking to the repo.

## [6.2.5] — 2026-05-01

### Fixed

- **FAB click + every modal control still didn't fire in v6.2.4** (re-opens
  and re-closes #42). The v6.2.4 hypothesis ("listener on shadow root vs
  document") was wrong. The actual constraint is stricter: under
  `@grant unsafeWindow`, sandbox-registered listeners don't receive click
  events that ORIGINATE inside our shadow root, regardless of where the
  listener is attached. Mousetrap's `Ctrl+/` worked all along because that
  keydown originates in light DOM.

  Fix: register the delegated click / input / change listeners from
  page-world context by injecting a `<script>` element into the document.
  The handlers call back into the sandbox via `unsafeWindow.__rbhlPanel`'s
  new `dispatchAction(action)` and `dispatchSetting(key, value, isGmc)`
  methods.

  Verification path: install v6.2.5, click the green ⚙ FAB. Modal should
  open. Click each toggle switch — should apply live. Click ×, scrim, or
  Reset — all should respond.

### Changed

- `unsafeWindow.__rbhlPanel` API extended:
  - `dispatchAction(action)` — handles `toggle` / `close` / `open-legacy` / `reset`
  - `dispatchSetting(key, value, isGmc)` — applies a highlighter or GM_config setting

  These are the entry points the page-world delegated handler calls into.
  External callers may continue to use `open` / `close` / `toggle` /
  `isOpen` / `refreshCounter` (unchanged).

### Notes

- Three-version learning curve concluded: shadow-DOM event delegation under
  `@grant unsafeWindow` requires page-world handler registration. Documented
  in `~/.claude/skills/playwright-tampermonkey/SKILL.md` as a known gotcha.

## [6.2.4] — 2026-05-01

### Fixed

- **Floating ⚙ FAB still didn't fire on real user clicks in v6.2.3** (#42).
  The v6.2.3 fix moved the click handler from a per-element listener to a
  delegated listener on the shadow root — which fixed nothing. Empirical
  finding: under `@grant unsafeWindow`, click events on shadow-root
  descendants don't trigger listeners that the userscript's sandbox
  attached to the shadow root, even for trusted clicks. The Mousetrap
  `Ctrl+/` binding kept working because it lives on `document`.

  Fix: moved click + input + change listeners off the shadow root and onto
  `document`, using `event.composedPath()` to detect events that crossed
  our shadow boundary. The walk stops at the host element so we never
  match clicks outside our widget.

  Verified end-to-end on `rargb.to/tv/`:
  - Real user FAB click toggles the modal
  - All toggle switches inside the modal apply live
  - All buttons (Full settings… / Reset / ×) work
  - Ctrl+/ still toggles, Esc still closes

### Notes

- This is the third attempt at this bug (v6.2.2 wrong → v6.2.3 wrong → v6.2.4 right).
  The lesson is that shadow-DOM event delegation under `@grant unsafeWindow`
  needs document-level listeners + composedPath, not shadow-root-level
  listeners. Documented in `~/.claude/skills/playwright-tampermonkey/SKILL.md`.

## [6.2.3] — 2026-04-30

### Fixed

- **Floating ⚙ button click was a no-op on first page load.** Verified live
  on `rargb.to/tv/` via Playwright: bootstrap completed and the FAB rendered
  with all panel children present, but the click listener bound directly to
  the FAB element never fired. Switched the panel to a single delegated
  click handler at the shadow-root level, with `data-action` attributes
  driving each interactive element. Fix is also more resilient to future
  DOM rebuilds. (issue surfaced during this PR's playwright testing)
- **`background` shorthand on highlighted rows clobbered inherited row
  striping** (#6). Switched the highlight CSS rule to `background-color`
  so RARBG's own row-stripe images stay visible.
- **Stale `data-rb-hl` / `data-rb-below` attributes could leak across
  passes** (#7). Highlight pass is now idempotent: it wipes both
  attributes off every `tr.lista2` first, then re-tags. Eliminates leaks
  on threshold change, SPA navigation, and transitional NaN seeder reads.

### Changed

- **Settings modal redesigned end-to-end.** New card-style panel with:
  - Larger 52px gradient FAB with hover/active microinteractions
  - Real header with version badge + 30px circular × close button
  - Live counter pills at the top: rows / highlighted / hidden
  - Custom toggle switches replacing native checkboxes
  - Sectioned scroll body + sticky footer with primary/secondary buttons
  - `Esc` and `Ctrl`+`/` keyboard hints in a styled footer
  - Honors `prefers-reduced-motion`
- **`Ctrl+/` now toggles the new modal** instead of opening the legacy
  `GM_config` panel. The legacy panel is still reachable via the modal's
  "Full settings…" button, the green ⚙ Script Settings navbar tab, or the
  Tampermonkey menu command.
- Exposes `unsafeWindow.__rbhlPanel = { open, close, toggle, isOpen,
refreshCounter }` so external code (and the Mousetrap binding) can drive
  the modal.

### Added

- Two image-host replacement rules ported from upstream
  [FarisHijazi/Rarbg-Enhancer-UserScript](https://github.com/FarisHijazi/Rarbg-Enhancer-UserScript)
  (commits `1dffea4`, `7504c39`, `841c35d`): `.com/i-1/` → `.com/1/`
  and `/1s/` → `/1/`. (#36)
- `test/artifacts/` directory under the repo for Playwright-driven test
  screenshots. Excluded from lint via existing globs; first artifacts
  committed as before/after evidence for this PR.

## [6.2.2] — 2026-04-30

### Fixed

- **Auto-scroll stalls when rows are filtered out.** When `Hide rows below
threshold` removes enough rows that the remaining content is shorter than
  the viewport (or the user is already past the new bottom), no scroll
  events fire and InfiniteScroll never advances. `RBHighlighter` now
  detects this after every pass and calls `infScroll.loadNextPage()`
  directly. Capped at 8 consecutive auto-loads, with the counter resetting
  on any user-initiated scroll. New `rbhl_autoScrollAssist` setting
  (default on) toggles the behavior. The `infScroll` instance is now
  exposed via `unsafeWindow.__infScroll` for the highlighter to poke.

### Changed

- **Restyled the legacy `GM_config` settings panel** (closes #34). Replaced
  the one-line CSS string passed to `GM_config.init({ css })` with a
  ~110-line stylesheet that gives the panel a proper card container,
  flex-laid-out fields, real button hierarchy, monospace `mirrors`
  textarea (10 lines tall, was clipped to 2), and full
  `prefers-color-scheme: dark` support. Selectors are all `#GM_config`-
  prefixed so nothing leaks into the page itself.

### Added

- New floating-modal toggle: **"Auto-scroll when filtered short"**
  (`rbhl_autoScrollAssist`, default `true`).

## [6.2.1] — 2026-04-30

### Added

- Real demo screenshots and icons under `docs/screenshots/` and `docs/icons/`,
  imported from upstream
  [FarisHijazi/Rarbg-Enhancer-UserScript](https://github.com/FarisHijazi/Rarbg-Enhancer-UserScript)
  under MIT. README and `docs/INSTALL.md` now use them in place of placeholders.
- `docs/CODE-WALKTHROUGH.md` — adapted from upstream `docs.md`, with notes
  about the highlighter's column detection and CSS attribute approach.
- `@homepageURL` and `@supportURL` userscript-header fields pointing at this
  repo and its issues page.

### Changed

- Fixed `@updateURL` and `@downloadURL` to point at the canonical raw URL of
  this repo (`tyhallcsu/rarbg-enhancer` on `main`). Previously pointed at a
  non-existent fork URL.
- Normalized `@updateURL` capitalization (was `@updateUrl`).
- Updated `@namespace` to match the actual repo (`tyhallcsu/rarbg-enhancer`).

### Notes

- Auto-update via `@updateURL` will not work while the repo is private —
  GitHub raw URLs require authentication for private repos. Re-install via
  the install link or make the repo public for transparent auto-updates.

## [6.2.0] — 2026-04-30

### Added

- **Seeder-based row highlighting** — ported from "RARBG Torrents – Dynamic Column Highlighting v5"
  by sharmanhall. Detects the seeder column dynamically by scanning for
  `.lista2t a[href*="seeders"]`, so it survives column reordering across mirrors.
- **Hide rows below seeder threshold** — toggleable filter that hides any row whose
  seeder count is below the configured threshold. Uses a `data-rb-below` attribute
  - CSS rule, so it composes cleanly with the enhancer's existing inline-style
    hiding (search filter, hide-empty-torrents).
- **Floating modal settings panel** — bottom-right ⚙ button opens a Shadow-DOM
  modal with controls for: highlight enable/disable, seeder threshold, highlight
  color, hide-below-threshold toggle, and shortcuts to existing enhancer toggles
  (large thumbnails, infinite scroll, hide recommended, hover sound).
  Closes on `Esc`, click-outside, or the explicit × button. Settings apply live
  (no reload required).
- New persistence namespace `rbhl_*` (separate from the legacy `GM_config` keys),
  storing: `rbhl_enabled`, `rbhl_threshold`, `rbhl_color`, `rbhl_hideBelow`.
- Tooling: ESLint, Prettier, EditorConfig, header validator, GitHub Actions CI,
  Dependabot, issue + PR templates.

### Changed

- Replaced the v5 highlighter's `setInterval(highlightTorrents, 1000)` polling
  with a `MutationObserver` attached to every `.lista2t > tbody`. A 3-second
  fallback interval engages only when no tbody is present at attach time.
- Highlight color is now applied via a stylesheet rule keyed off
  `tr.lista2[data-rb-hl="1"]` instead of inline `row.style.background`, so the
  enhancer's own row-level features keep working.
- Bumped `@version` from `6.0.1` to `6.2.0`.

### Credits

- v5 Dynamic Column Highlighting logic — sharmanhall ([greasyfork.org/scripts/493324](https://greasyfork.org/scripts/493324))
- Original RARBG Enhancer 6 — Faris Hijazi
- Additional code — darkred ([greasyfork.org/users/2160-darkred](https://greasyfork.org/en/users/2160-darkred))

## [6.0.1] — Pre-merge baseline

Last release of the upstream "RARBG Enhancer Fork 6.0.1 (WORKS)" before this
repository began. See the userscript header for prior history.

[Unreleased]: https://github.com/tyhallcsu/rarbg-enhancer/compare/v6.2.8...HEAD
[6.2.8]: https://github.com/tyhallcsu/rarbg-enhancer/compare/v6.2.7...v6.2.8
[6.2.7]: https://github.com/tyhallcsu/rarbg-enhancer/compare/v6.2.6...v6.2.7
[6.2.6]: https://github.com/tyhallcsu/rarbg-enhancer/compare/v6.2.5...v6.2.6
[6.2.5]: https://github.com/tyhallcsu/rarbg-enhancer/compare/v6.2.4...v6.2.5
[6.2.4]: https://github.com/tyhallcsu/rarbg-enhancer/compare/v6.2.3...v6.2.4
[6.2.3]: https://github.com/tyhallcsu/rarbg-enhancer/compare/v6.2.2...v6.2.3
[6.2.2]: https://github.com/tyhallcsu/rarbg-enhancer/compare/v6.2.1...v6.2.2
[6.2.1]: https://github.com/tyhallcsu/rarbg-enhancer/compare/v6.2.0...v6.2.1
[6.2.0]: https://github.com/tyhallcsu/rarbg-enhancer/releases/tag/v6.2.0
