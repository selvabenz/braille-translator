# Release validation - v1.1.0

## Automated checks

- 60 Node tests: 20 profile samples, English fixtures, Word-host adapter guards, reverse modes, document/source preservation, cancellation, buffer completeness, BRF/PEF layout, cache lifecycle, Bridge gate/source protections and review-registry safeguards.
- Developer translation fixtures pass; independently approved profiles remain 0/20.
- Browser application: original 13 profile regressions, exact English output, Word export XML/re-import, input rejection and mobile overflow.
- Word task pane: real browser and translator with an explicit Office.js test double, covering English insertion, Hindi/Tamil replacement, selection-change/empty-selection guards, non-Word hosts and 360px layout.
- Additional browser checks: the distributed Bridge adapter entry and real-worker export through host test callbacks, large-job cancellation, structured reference round trip, BRF download, PEF XML, Grade 2 back-translation and offline reload/new Urdu worker.
- Production build, dependency audit, Microsoft's office-addin-manifest 3.0.1 validator and version-consistent packaging.

The host-double tests do not certify actual Word versions. Native evidence below was gathered for v1.0.0; it was not repeated for v1.1.0. Build tooling for a modern Liblouis engine has not been compiled or verified; the release uses the legacy 3.2.0 engine. Remaining work is tracked in [development status](DEVELOPMENT_STATUS.md).

## Actual Word desktop check

For v1.0.0, on Windows with Microsoft Word 16.0.20625.20174, the dependency-free installer successfully registered the production manifest. Braille Translator appeared under Developer Add-ins and added its Translate to Braille Home-ribbon command. In a fresh local Word document, the selected text `Hello world` was read through Office.js, translated in the task pane, and inserted into Word as Braille after the source. The source remained visible and unchanged; the insert control disabled after the write. This was observed in the actual Word application, separately from the automated host double.

Word on the web, Mac/iPad and real-host Hindi/Tamil replacement have not been manually verified. Hindi/Tamil task-pane replacement and changed-selection guards are covered by the browser host-double tests. Those remaining host-matrix checks must not be reported as completed native verification.

## Reproduce

Use Node.js 22 and Python 3.12. Run npm ci, npm test, npm run build, npm run validate:manifest and npm run package:release.

Install playwright==1.63.0 for browser checks. Linux: python -m playwright install --with-deps chromium. Windows tests use installed Edge. Serve dist on port 4173, then run python tests/browser_smoke.py and python tests/word_addin_smoke.py and python tests/features_smoke.py. Each accepts a base URL for deployed checks.

These checks establish software behavior, not independent language certification, screen-reader compatibility, complex document formatting or embosser compatibility. Native Bridge integration and Mac/iPad host verification remain open.
