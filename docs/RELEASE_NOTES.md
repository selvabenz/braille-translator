# Braille Translator v1.0.0

Full GitHub release with a Microsoft Word task-pane add-in, browser app, installation instructions and checksums.

## Included

- Word Home-tab command and task pane: read selected source, choose a language, preview Braille and insert after source. Replacement is a separate explicit action. Changed selections block insertion.
- English UEB Grade 1 and 12 Indian-language profiles, translated locally in a worker.
- Web app Word/text import, Unicode Braille Word/text export, copy and mobile layout.
- Windows registration/removal scripts, Word web upload instructions and an HTTPS production manifest.
- Translation, host-adapter, browser, task-pane and Microsoft manifest validation checks.

## Downloads

- `braille-translator-1.0.0-word-addin.zip`: manifest, Windows installation/removal scripts, installation guide and license. Extract to a permanent folder and follow INSTALL.md.
- `braille-translator-word-manifest.xml`: upload in Word on the web or use for Microsoft 365 administrator deployment.
- `braille-translator-1.0.0-site.zip`: built app and notices for static hosting. Self-hosters must update the manifest URLs and revalidate it.
- `SHA256SUMS.txt`: SHA-256 checksums for the three downloads. GitHub also provides source ZIP/tar archives for this tag.

## Compatibility and known limits

Requires WordApi 1.1 plus a modern browser/WebView2. This is a sideloadable add-in, not a Microsoft Marketplace listing. Internet is required to load app assets and Office.js; selection text is translated locally. See docs/VALIDATION.md for the exact test matrix and host evidence.

The legacy Liblouis 3.2.0 tables have not been independently reviewed for every language. A full software release does not certify linguistic accuracy. Have a qualified Braille reader review output before publication. Selection limit: 20,000 characters; imported files: 5 MB. File conversion handles plain text and does not preserve complex formatting. Mac/iPad host behavior, Grade 2, back-translation, embosser layout and native Bridge integration are not included.

Install: https://github.com/selvabenz/braille-translator/blob/main/docs/WORD_ADDIN.md

Web app: https://selvabenz.github.io/braille-translator/
