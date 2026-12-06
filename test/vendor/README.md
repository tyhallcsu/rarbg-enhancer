# Vendored @require libraries (test-only)

Tests run offline, so local copies of the userscript's `@require` libraries stand in for
the CDN ones. They were downloaded on 2026-12-06 from the exact URLs in the userscript header:

| File | Source URL | sha256 |
| --- | --- | --- |
| `jquery-3.4.0.min.js` | https://code.jquery.com/jquery-3.4.0.min.js | `0497a8d2a9bde7db8c0466fae73e347a3258192811ed1108e3e096d5f34ac0e8` |
| `infinite-scroll.pkgd.min.js` | https://unpkg.com/infinite-scroll@3.0.5/dist/infinite-scroll.pkgd.min.js | `eac207de8dc809e58959d8a3d0663793312f6041f8c258e793bac26b271f0128` |
| `mousetrap.min.js` | https://raw.githubusercontent.com/ccampbell/mousetrap/master/mousetrap.min.js | `dac68f8e452bde0e1f12742d3e9742a412d29d877d2fea82e525d0506410bfc1` |
| `GM_fetch.js` | https://raw.githubusercontent.com/mitchellmebane/GM_fetch/master/GM_fetch.js | `9ad5e050b83beb4f9e03c7e07adf16a8a3a5d6540eddc220e0f7cf8f436038d7` |
| `gm_config.js` | https://raw.githubusercontent.com/sizzlemctwizzle/GM_config/2207c5c1322ebb56e401f03c2e581719f909762a/gm_config.js | `eb6a241052d33d0eeaae36416805d6f801b691c67c9a3be587f1115249bf2b69` |

`ocrad.js` (about 1.5 MB, used only for captcha OCR) isn't vendored. `test/harness/loader.mjs`
puts a stub `OCRAD` function in its place.

If a lane pins or changes an `@require` (bug E), update the matching file here and the
`REQUIRES` list in `test/harness/loader.mjs`.
