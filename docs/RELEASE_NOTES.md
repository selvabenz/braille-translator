# Braille Translator v1.1.0

Full software release with the web app, Microsoft Word add-in installation package, standalone manifest and SHA-256 checksums.

## Changes

- 20 selectable profiles: English UEB Grades 1/2 and 18 Indian-language profiles. Additional profiles and back-translation are experimental.
- Document jobs up to 1,000,000 characters / 50,000 records, with progress, cancellation and a 20,000-character paragraph limit. Structured JSON preserves source text, references, notes and alignment metadata.
- Configurable six-dot BRF and PEF exports with wrapping, pagination, optional page numbers, XML metadata and explicit long-word handling.
- Installable web app with atomic, versioned offline caches. After a successful first online load/cache installation, offline reloads and translation work locally.
- Bridge export adapter bundle with publication-gate callbacks, source-change detection and metadata retention. Native Bridge UI/save binding is still pending.
- Safe 16/32-bit engine adapter, checksummed current-engine build tooling and an evidence-based language-review registry. The shipped engine remains Liblouis 3.2.0; the current-engine build has not been compiled or enabled.
- Word task pane retains selection reading, preview, source-preserving insertion and explicit replacement with changed-selection protection.

## Downloads

- `braille-translator-1.1.0-word-addin.zip`: manifest, Windows installation/removal scripts, installation guide and license. Extract to a permanent folder and follow INSTALL.md.
- `braille-translator-word-manifest.xml`: standalone manifest for Word web upload or administrator deployment.
- `braille-translator-1.1.0-site.zip`: built app and redistribution notices. Self-hosters must update and revalidate manifest URLs.
- `SHA256SUMS.txt`: checksums for the three downloads. GitHub supplies tagged source archives separately.

## Verification and limits

The release pipeline runs 60 automated tests, developer fixtures, browser/Word host-double checks, offline reload and publishing checks, Microsoft's manifest validator, dependency audit and production packaging. See [validation evidence](https://github.com/selvabenz/braille-translator/blob/v1.1.0/docs/VALIDATION.md).

Independent language review and physical embosser validation are deferred. No linguistic certification, screen-reader certification or device compatibility is claimed. Bodo, Dogri, Maithili and Santali are not enabled. Native Bridge integration and a current Liblouis upgrade remain open development work.

The Word add-in is sideloadable, not listed in Microsoft Marketplace. It requires WordApi 1.1 and Microsoft connectivity for Office.js. Windows Word insertion was manually verified in v1.0.0; v1.1.0 uses automated host-double regression checks, not a new native host certification. Word web/Mac/iPad and real-host Indic replacement remain unverified. Word selections are limited to 20,000 characters. File conversion handles plain text, not complex formatting.

[Install the Word add-in](https://github.com/selvabenz/braille-translator/blob/v1.1.0/docs/WORD_ADDIN.md) ? [Use the web app](https://selvabenz.github.io/braille-translator/)
