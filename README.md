<div align="center">
  <img src="./assets/readme-icon.svg" alt="RARBG Enhancer UserScript icon" width="142">

  <h1>RARBG Enhancer</h1>

  <p><strong>A userscript fork that adds CAPTCHA handling, infinite scroll, thumbnails, mirror switching, magnet shortcuts, and UI controls for RARBG-style mirror pages.</strong></p>

  <p>
    <a href="./LICENSE"><img src="https://img.shields.io/github/license/tyhallcsu/rarbg-enhancer" alt="License"></a>
    <img src="https://img.shields.io/badge/type-userscript-31b37d" alt="Type: userscript">
    <img src="https://img.shields.io/badge/version-6.6.0-5965f2" alt="Version 6.6.0">
  </p>

  <p>
    <a href="#install">Install</a> &middot;
    <a href="#features">Features</a> &middot;
    <a href="#keyboard-shortcuts">Keyboard shortcuts</a> &middot;
    <a href="#license">License</a>
  </p>
</div>

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-6.6.0-green.svg)](rarbg-enhancer.user.js)
[![Install](https://img.shields.io/badge/install-userscript-orange.svg)](https://github.com/tyhallcsu/rarbg-enhancer/raw/main/rarbg-enhancer.user.js)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-supported-success.svg)](https://www.tampermonkey.net/)
[![Violentmonkey](https://img.shields.io/badge/Violentmonkey-supported-success.svg)](https://violentmonkey.github.io/)


Tampermonkey userscript for RARBG mirrors — seeder-based row highlighting, filtering, and a floating settings modal.


> A merged fork of [RARBG Enhancer 6](https://github.com/FarisHijazi/Rarbg-Enhancer-UserScript)
> by Faris Hijazi and [RARBG Torrents – Dynamic Column Highlighting v5](https://greasyfork.org/scripts/493324)
> by sharmanhall, with a Shadow-DOM floating settings modal added on top.

![Floating Shadow-DOM settings modal open on a live RARBG mirror — header reads "RARBG Enhancer V6.2.8" with live counter pills "200 rows / 12 highlighted / 188 hidden", followed by Seeder Highlighting controls (enable, threshold 100, color, hide-below) and Enhancer Shortcuts (large thumbnails, infinite scrolling, hide recommended, hover sound), with Full settings… and Reset buttons in the footer.](docs/screenshots/floating-settings-modal-hero.png)

## Features

### New in this fork (6.2.x)
- **Dynamic seeder-column detection + threshold-based row coloring** — finds the seeder column by scanning for `.lista2t a[href*="seeders"]`, so it survives column reordering across mirrors. Defaults: highlight at `≥100` seeders, color `#c0edc8`. Both configurable.
- **Hide rows below threshold** — optional filter to declutter low-seeder rows. Composes cleanly with the enhancer's existing row-hiding logic.
- **`MutationObserver`-driven** — re-highlights on every row mutation (including infinite-scroll-appended rows) instead of polling every second.

### Floating settings modal

The headline UX of this fork (see hero image above). Click the bottom-right green **⚙** button on any RARBG mirror page and a card-style settings panel opens.

- **Live counter pills** — `200 rows · 12 highlighted · 188 hidden` updates on every highlight pass, so the threshold's effect is visible without scrolling the table.
- **Settings apply live** — toggles in the **Seeder Highlighting** section (enable, threshold, color, hide-below, auto-scroll-when-filtered-short) take effect immediately. No reload. Persists via `GM_setValue` under the `rbhl_*` namespace.
- **Enhancer shortcuts** — the four most-toggled legacy options (large thumbnails, infinite scrolling, hide recommended, hover sound) are surfaced in the same panel. Marked "(reload required)" — they read from `GM_config` storage which the enhancer reads at boot.
- **Keyboard** — `Esc` closes, `Ctrl`+`/` toggles. Click the dark scrim or the × in the header to dismiss.
- **Shadow-DOM isolated** — the panel attaches an open shadow root so RARBG's aggressive page CSS (and any user-installed Stylus rules) can't leak in or break the layout.
- **Escape hatch** — `Full settings…` in the footer opens the legacy `GM_config` panel for everything not surfaced in the modal (mirrors list, image search engine, category blocks, etc.).

### Filters, presets and live counts (6.6.0)
- **Filters panel** (settings modal → Filters): hide rows by seeders (min/max), leechers, seed/leech ratio, size range (e.g. `700 MB` to `4 GB`), category, title regex (must match / must not match) and uploader (trusted-only or block list). Applies live, including to rows loaded by infinite scroll; an invalid regex or size shows an inline error. "Reset filters" clears them.
- **Saved filter presets**: save the current filters under a name, then Apply, Rename or Delete them in one click. Presets hold filters only (not the seeder threshold or hide-below).
- **Per-category default presets**: pick a saved preset for Movies, TV, Games, Music, Software, Anime, XXX or Other; opening that category (and its subcategory pages) applies it automatically with an "Auto-applied … · undo" note. Category presets never overwrite your own filters, and a hand edit on a category page wins for that category in that tab. Switch off with "Auto-apply category presets".
- **Count on the ⚙ button**: a live `highlighted / total` count beside the gear. Switch off with "Show count on the gear button".
- **Summary bar above results**: loaded, visible and highlighted rows, average seeders and median size of the visible rows, updated as you filter, sort, ignore or scroll. Switch off with "Summary bar above results".
- **Image proxy toggle** ("Enable Image Proxy", off by default): when on, description images on torrent detail pages load through `proxy.duckduckgo.com`, which may help with blocked image hosts. Reload after changing it.

### Auto-solve threat-defence CAPTCHA
![Automatic CAPTCHA solver](docs/screenshots/Screenshot_auto-captcha.gif)

### Infinite scrolling — auto-append the next page
![Infinite scrolling](docs/screenshots/infinit-scroll.gif)

### Adds thumbnails to torrent rows
![Adding thumbnails](docs/screenshots/Screenshot_thumbnails-before-after.gif)

Posters and screenshots are loaded lazily from each torrent's detail page (a few requests at a time) and cached, so revisiting a list is fast. Rows with no image show an icon.

### Hover gallery
Move the cursor left-right across a thumbnail to scrub through all of that torrent's screenshots; a segment bar shows which one you are on. Rest the cursor for a moment and a larger, high-resolution preview opens. Both behaviours can be switched off in the settings panel (`hoverScrub`, `hoverPreview`; on by default).

### Live check on rargb.to
![v6.3.1 on rargb.to /movies/ with thumbnails visible](test/artifacts/2026-12-06-v6.3.1-rargb-live.jpg)

### Image search links — fetch description thumbnails + extra Google Images
![Extra thumbnails](docs/screenshots/extra_thumbnails.gif)

### Magnet + .torrent download shortcuts on every row
### Mirror dropdown to swap between RARBG mirrors
![Mirror dropdown](docs/screenshots/Screenshot_Rarbg_mirrorDropdown.png)

### "Download all torrents" button
![Download all](docs/screenshots/Screenshot_Rarbg_download_all_torrents.png)

### Disables redirect-overlay ads where the entire page is a hidden link

## Install

### Prerequisites

A userscript manager. Pick one:

<table>
<tr>
<td align="center"><a href="https://www.tampermonkey.net/"><img src="docs/icons/tampermonkey_logo.png" width="60"></a></td>
<td><b>Tampermonkey</b><br>Chrome, Edge, Firefox, Safari, Opera<br><a href="https://www.tampermonkey.net/">tampermonkey.net</a></td>
</tr>
<tr>
<td align="center">🐒</td>
<td><b>Violentmonkey</b><br>Chrome, Edge, Firefox<br><a href="https://violentmonkey.github.io/">violentmonkey.github.io</a></td>
</tr>
</table>

### One-click install

<a href="https://github.com/tyhallcsu/rarbg-enhancer/raw/main/rarbg-enhancer.user.js"><img src="docs/icons/download_button.png" width="60"></a>

👉 **[Install rarbg-enhancer.user.js](https://github.com/tyhallcsu/rarbg-enhancer/raw/main/rarbg-enhancer.user.js)**

Your userscript manager will detect the file and prompt to install. Review the metadata block + `@require`d libraries and click **Install**.

> **Install / update note**: since 6.3.0 the script is named "RARBG Enhancer + Highlighter (Merged)" (no version number in `@name`, #41), so Tampermonkey installs it as a **new** script. Delete any old "RARBG Enhancer + Highlighter (Merged) 6.2.x" entry once to avoid running both. Later updates install in place.

> **Auto-update**: the `@updateURL` / `@downloadURL` headers point at this repo's `main` branch raw URL. Tampermonkey will check for updates on its check interval (default: once a day) and apply them silently.

### Manual install

1. Download [`rarbg-enhancer.user.js`](rarbg-enhancer.user.js).
2. **Tampermonkey** → **Dashboard → Utilities → Import from file**, or drag the file onto the dashboard.

See [`docs/INSTALL.md`](docs/INSTALL.md) for screenshots.

## Configuration

Click the green **⚙** button in the bottom-right of any RARBG mirror page to open the floating settings modal. See [`docs/SETTINGS.md`](docs/SETTINGS.md) for the full reference.

| Setting | Default | What it does |
|---|---|---|
| Enable highlighting | `on` | Master switch. Off → no row coloring, no hiding. |
| Seeder threshold | `100` | Rows with seeders **≥** this value are highlighted. |
| Highlight color | `#c0edc8` | Background color applied to highlighted rows. |
| Hide rows below threshold | `off` | When on, rows below threshold are hidden. |
| Auto-scroll when filtered short | `on` | Force the next page to load if filtering shrinks the page below the viewport. Capped at 8 consecutive auto-loads. |
| Large thumbnails | (enhancer) | Toggles enhancer's large-thumbnail mode. |
| Infinite scrolling | (enhancer) | Toggles enhancer's infinite scroll. |
| Hide recommended torrents | (enhancer) | Removes the "recommended" sidebar block. |
| Thumbnail hover sound | (enhancer) | Plays a click sound on thumbnail hover. |
| Show count on the gear button | `on` | Live `highlighted / total` count beside the ⚙ button. |
| Summary bar above results | `on` | Loaded / visible / highlighted rows, avg seeders and median size above the table. |
| Filters | (empty) | Multi-criteria filter panel; saved presets and per-category presets live in the same section. |
| Auto-apply category presets | `on` | Applies the preset chosen for a category when you open that category's pages. |
| Enable Image Proxy | `off` | Loads detail-page description images through `proxy.duckduckgo.com`. Reload required. |

Highlight settings persist across reloads under `GM_setValue` keys `rbhl_enabled`, `rbhl_threshold`, `rbhl_color`, `rbhl_hideBelow`, `rbhl_autoScrollAssist`, `rbhl_fabCounter`, `rbhl_summaryBar`, `rbhl_filters`, `rbhl_presets`, `rbhl_catPresets`. Enhancer toggles persist via the legacy `GM_config` storage. Highlight settings apply live; enhancer toggles need a reload.

You can also open the legacy full settings panel by clicking **"Open full settings…"** in the modal, by pressing `Ctrl+/`, or via the green **⚙ Script Settings** tab the script injects into the page navbar.

## Keyboard shortcuts

Inherited from the upstream enhancer:

- `/` — focus the search bar
- `` ` `` — toggle thumbnail sizes (small ↔ large; useful on slow connections)
- `Ctrl+S` — save an HTML file containing the page + torrent/magnet links
- `d` (on a torrent page) — download the torrent + sample images + HTML page + summary
- `← / →` — navigate between paginated pages
- `Ctrl+/` — open the legacy GM_config settings panel
- `=` / `-` — increment/decrement thumbnail image size

## Supported mirrors

Tested on rargb.to (list, category and search pages). Other mirrors below are matched by the script but are not individually tested.

The userscript declares explicit `@match` rules for these hosts (each also with `www.`):

```
rarbg.to        rarbgproxy.to   rarbgmirror.com  rarbgget.org
rarbg2018.org   rargb.to        rarbgunblock.com proxyrarbg.org
rarbgaccess.org rarbg.is        rarbggo.to
```

A single anchored `@include` regex (`rarbg` / `rargb` in the hostname) covers unknown clones.

Mirrors differ in markup, so the script keeps a `MIRROR_PROFILES` table (selectors
for `table`, `row`, `pager`, `nextLink`, `thumbAttr`) looked up via
`getMirrorProfile(hostname)`. The `default` profile uses `.lista2t` / `#pager_links`.
To support a mirror with different markup, add an entry keyed by a hostname regex.

> ⚠ The official `rarbg.to` is down, but this script continues to work on the
> [active mirrors](https://rargb.to/) listed above.

## Development

### File layout

```
.
├── rarbg-enhancer.user.js          # the userscript (single-file deliverable)
├── scripts/
│   └── validate-header.js          # CI: parses @-fields, asserts JS validity
├── docs/
│   ├── INSTALL.md                  # detailed install walkthrough
│   ├── SETTINGS.md                 # full settings reference
│   ├── CODE-WALKTHROUGH.md         # adapted from upstream docs.md
│   ├── icons/                      # README assets
│   └── screenshots/                # demo gifs / pngs (from upstream)
├── .github/
│   ├── ISSUE_TEMPLATE/             # bug + feature forms
│   ├── PULL_REQUEST_TEMPLATE.md
│   ├── workflows/ci.yml            # lint + validate on push/PR
│   └── dependabot.yml
├── CHANGELOG.md
├── CONTRIBUTING.md
├── HANDOFF.md
└── package.json                    # devDeps only (eslint, prettier)
```

### Local testing

The fastest loop:

1. Open Tampermonkey → **Dashboard**.
2. Find **RARBG Enhancer + Highlighter (Merged)** → click the script name → built-in editor opens.
3. Paste your local edits in. Save.
4. Hard-reload a RARBG mirror page (`Cmd-Shift-R` / `Ctrl-Shift-R`).

Some browsers require enabling **Developer mode** for Tampermonkey before file-based loading works — see [Tampermonkey FAQ](https://www.tampermonkey.net/faq.php).

### Scripts

```bash
npm install            # install eslint + prettier
npm run lint           # ESLint over scripts/
npm run format         # Prettier write
npm run validate       # parse @-fields + JS syntax check
npm run ci             # what GitHub Actions runs
```

## Troubleshooting

**Infinite scroll stops, skips or repeats a page**

- Check that the `infiniteScrolling` setting is on (settings modal).
- Reload the page; if the mirror showed a Cloudflare/CAPTCHA check, solve it in the tab first.
- Still broken? [Open an issue](https://github.com/tyhallcsu/rarbg-enhancer/issues) with the mirror URL and the browser console log.

**Only one row shows / page won't load more with Hide rows below threshold on**

- Update to 6.4.1+; the script loads further pages automatically and shows Load more if it stops.

**Page freezes for a second or more after scrolling far**

- Update to 6.4.2+.
- Verified live on rargb.to (2026-12-06): 2,500 rows scrolled with no main-thread stall over 50 ms.

**Blocking a category (Movies, TV, XXX, ...) removes nothing**

- Update to 6.4.2+; earlier versions looked for the wrong icon path on rargb.to.

**Thumbnails or pagination break**

- If thumbnails or pagination break, open an issue with the page URL and a console screenshot.

**Thumbnails are blank**

- The image host may be blocking requests from your network or mirror. Try another mirror.
- Toggle `largeThumbnails` with the backtick (`` ` ``) key, or in settings, then reload.

## Credits

- **Dynamic seeder-column highlighting (v5)** — [sharmanhall](https://greasyfork.org/scripts/493324)
- **RARBG Enhancer 6 (base)** — [Faris Hijazi](https://github.com/FarisHijazi/Rarbg-Enhancer-UserScript) (original) + tyhallcsu (this fork)
- **Helper code + magnet-link generation** — [darkred](https://greasyfork.org/en/users/2160-darkred)
- **Original "add magnet link" idea** — [Cisco](https://greasyfork.org/en/users/16455-cisco)
- **Screenshots and icons** under `docs/screenshots/` and `docs/icons/` are from the upstream [Rarbg-Enhancer-UserScript](https://github.com/FarisHijazi/Rarbg-Enhancer-UserScript) repository, used under MIT.

## License

[MIT](LICENSE) © 2026 sharmanhall, with attribution to prior authors above. This script is for educational purposes — it does not promote piracy, it's a UI-improvement tool for an existing website.
