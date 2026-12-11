# Release validation

## Automated checks

- 18 translation checks: all 13 profile samples, exact English case/numeral output, Hindi/Tamil basic vowels, input rejection, line endings and a 5,000-word output-completeness check.
- Word-host adapter checks: host/API support, read/empty selection, insertion that preserves source, explicit replacement, changed-selection and empty-output guards.
- Browser application: all 13 profiles, exact English output, Word export XML and re-import, invalid input, no page errors and mobile overflow checks.
- Word task pane: real browser and translator with an explicit Office.js test double, covering English insertion, Hindi/Tamil replacement, selection-change and empty-selection guards, non-Word hosts and 360px layout.
- Microsoft's office-addin-manifest 3.0.1 validator passes the HTTPS production manifest.
- Production build and dependency audit pass. Packaging checks stable version/tag/manifest agreement and required files, then emits checksums.

The simulated Office.js tests are not a claim that the app was tested in every Word version.

## Actual Word desktop check

On Windows with Microsoft Word 16.0.20625.20174, the dependency-free installer successfully registered the production manifest. Braille Translator appeared under Developer Add-ins and added its Translate to Braille Home-ribbon command. In a fresh local Word document, the selected text `Hello world` was read through Office.js, translated in the task pane, and inserted into Word as Braille after the source. The source remained visible and unchanged; the insert control disabled after the write. This was observed in the actual Word application, separately from the automated host double.

Word on the web, Mac/iPad and real-host Hindi/Tamil replacement have not been manually verified. Hindi/Tamil task-pane replacement and changed-selection guards are covered by the browser host-double tests. Those remaining host-matrix checks must not be reported as completed native verification.

## Reproduce

Use Node.js 22 and Python 3.12. Run npm ci, npm test, npm run build, npm run validate:manifest and npm run package:release.

Install playwright==1.63.0 for browser checks. Linux: python -m playwright install --with-deps chromium. Windows tests use installed Edge. Serve dist on port 4173, then run python tests/browser_smoke.py and python tests/word_addin_smoke.py. Each accepts a base URL for deployed checks.

These checks establish software behavior, not independent language certification, screen-reader compatibility, complex document formatting or embosser compatibility. Native Bridge integration and Mac/iPad host verification remain open.
