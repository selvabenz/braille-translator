# Braille Translator v1.2.0

Full software release with the web app, Microsoft Word add-in, standalone manifest, independent-review forms and SHA-256 checksums.

## Changes

- Production now requires pinned Liblouis 3.40.0 WASM. A fresh source/toolchain rebuild matched the committed engine bytes. Complete corresponding source, licenses, provenance and per-file checksums ship with the app.
- Unsupported characters that Liblouis would escape are rejected instead of presenting escape sequences as valid Braille. All 20 profiles run on the modern engine; independent approvals remain 0/20.
- Independent-review forms record standards, reviewers, engine identity and category coverage without inventing expected Braille or sign-off. Approved fixtures must match the current engine source.
- Improved language annotations, labels, contrast and keyboard access. Automated axe checks cover web and Word panes. Real service-worker tests cover upgrade, browser restart, offline translation and old-cache removal.
- Word regressions include multiline Indic text and stale-selection protection. Additional real-host acceptance remains pending.
- Native Bridge development is available in [draft PR #803](https://github.com/selvabenz/bridge-personal/pull/803): offline Word/text/BRF/PEF/JSON packages with publication gates and preserved references, notes and alignment. It has not been merged or released by Bridge.

## Downloads

- `braille-translator-1.2.0-word-addin.zip`: manifest, Windows installation/removal scripts, guide and license.
- `braille-translator-word-manifest.xml`: standalone manifest for Word web upload or administrator deployment.
- `braille-translator-1.2.0-site.zip`: built app, engine corresponding source, licenses and documentation.
- `braille-translator-1.2.0-independent-review-kit.json`: blank forms for qualified reviewers. Expected outputs and approvals are deliberately empty.
- `SHA256SUMS.txt`: checksums for all four downloads. GitHub supplies tagged source archives separately.

## Verification and limits

The pipeline runs 68 Node tests, developer fixtures, five browser suites, Microsoft's manifest validator, dependency audit and verified production packaging. See [validation evidence](https://github.com/selvabenz/braille-translator/blob/v1.2.0/docs/VALIDATION.md).

Human/device validation was deferred. No linguistic, screen-reader or embosser certification is claimed. Grade 2, back-translation and newer profiles remain experimental. Bodo, Dogri, Maithili and Santali are not enabled. Unicode Braille in Word does not establish tactile publishing compatibility.

The Word add-in is sideloadable, not in Microsoft Marketplace. It requires WordApi 1.1 and Microsoft connectivity for Office.js. Native Windows evidence is historical v1.0.0 evidence; v1.2.0 adds host-double regressions. Word web/Mac/iPad and real-host Indic/multiline acceptance remain pending. Selections are limited to 20,000 characters; file conversion handles plain text rather than complex formatting.

[Install the Word add-in](https://github.com/selvabenz/braille-translator/blob/v1.2.0/docs/WORD_ADDIN.md) · [Use the web app](https://selvabenz.github.io/braille-translator/)
