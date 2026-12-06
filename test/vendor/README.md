# Vendored @require libraries (test-only)

Tests run offline, so local copies of the userscript's `@require` libraries stand in for
the CDN ones. They were downloaded on 2026-12-06.

| File | Source URL (from the userscript header) | sha256 (base64, = the SRI) |
| --- | --- | --- |
| `jquery.min.js` | https://cdn.jsdelivr.net/npm/jquery@3.7.1/dist/jquery.min.js | `/JqT3SQfawRcv/BIHPThkBvs0OEvtFFmqPF/lYI/Cxo=` |
| `infinite-scroll.pkgd.min.js` | https://cdn.jsdelivr.net/npm/infinite-scroll@3.0.5/dist/infinite-scroll.pkgd.min.js | `6sIH3o3ICeWJWdij0GY3kzEvYEH4wljnk7rCaycfASg=` |
| `mousetrap.min.js` | https://cdn.jsdelivr.net/npm/mousetrap@1.6.5/mousetrap.min.js | `2saPjkUr3g4fEnQtPpdCpBLSnYd9L+qC5SXQUGQQv8E=` |
| `GM_fetch.js` | https://cdn.jsdelivr.net/gh/mitchellmebane/GM_fetch@e9f8aa00af862665625500e2c2459840084226b4/GM_fetch.js | `mtXgULg760+eA8fget8WqKOl1lQO3cIg4PfPj0NgONc=` |
| `gm_config.js` | https://cdn.jsdelivr.net/gh/sizzlemctwizzle/GM_config@2207c5c1322ebb56e401f03c2e581719f909762a/gm_config.js | `62okEFLTPQ7qrjZBaAXW+AG2kcZ8mjvlh/ERUkm/K2k=` |

`test/harness/loader.mjs` reads the `@require` lines from the userscript header, in order. It maps
each one to `test/vendor/<basename>` and checks the file against the URL's `#sha256=` SRI.
If a library is missing or its hash doesn't match, the run fails. When an `@require` changes,
download the new file here and update this table.

`ocrad.js` (about 1.5 MB, used only for captcha OCR) isn't vendored. `test/harness/loader.mjs`
puts a stub `OCRAD` function in its place.

