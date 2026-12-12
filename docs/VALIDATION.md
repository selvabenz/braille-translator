# Release validation — v1.2.0

## Automated checks

- 68 Node tests: engine integrity, 20 profile samples, English fixtures, undefined-character rejection, Word guards/multiline Indic, reverse modes, source preservation, cancellation, buffer completeness, BRF/PEF layout, caches, Bridge contracts and review safeguards.
- Liblouis 3.40.0 / Emscripten 7.0.5 exact-source rebuild: [successful run](https://github.com/selvabenz/braille-translator/actions/runs/48813141517). Engine JS/WASM, selected tables and source archive matched committed bytes.
- Browser application: profile regressions, exact English output, Word XML/re-import, rejection and mobile overflow.
- Word pane: real browser/translator with an explicit Office.js double; English insertion, Hindi/Tamil replacement, changed/empty selection guards, non-Word hosts and narrow layout.
- Feature browser suite: distributed Bridge adapter and worker, gate/save callbacks, cancellation, references, BRF download, PEF XML, Grade 2 reverse and offline reload/new worker.
- Accessibility: axe WCAG rules on web/Word panes; keyboard translation and tab reachability including import and publishing. Incomplete axe results require human inspection. This is not a screen-reader audit.
- Offline upgrade: waiting service worker, preserved active-tab input, activation after old tabs close, offline browser restart, fresh Tamil translation, old-cache removal and no persisted source input.
- Build, dependency audit, Microsoft's office-addin-manifest 3.0.1 validator and version-consistent archives. Packaging refuses altered or non-pinned engine bundles.

Developer fixtures pass; independent approvals remain 0/20. These checks establish software behavior, not language, tactile publishing or native host certification. See [development status](DEVELOPMENT_STATUS.md).

## Native Word evidence

Historical v1.0.0: Windows Word 16.0.20625.20174 loaded the registered production manifest and Home-ribbon command. In a fresh document, `Hello world` was read through Office.js, translated and inserted as Braille after unchanged source. Insert disabled afterward. This was observed in actual Word; it has not been repeated as v1.2.0 native certification.

Word web/Mac/iPad and real-host Indic replacement, multiline and screen-reader flows remain unverified. Follow [HOST_ACCEPTANCE.md](HOST_ACCEPTANCE.md) when validation resumes.

## Native Bridge development

[Draft PR #803](https://github.com/selvabenz/bridge-personal/pull/803), based on upstream 133e49c6, passed 2,001 frontend tests, 6,344 Python tests (three expected failures), standalone Svelte diagnostics (zero errors/warnings), build, source/frozen real-worker exports in five formats with unchanged Scripture hashes and general frozen-sidecar smoke. Its docs distinguish source, frozen and desktop evidence. Installed desktop UI/save-dialog acceptance and upstream adoption remain pending.

## Reproduce

Use Node.js 22 and Python 3.12. Run `npm ci`, `npm test`, `npm run build`, `npm run validate:manifest` and `npm run package:release`. `npm run review:prepare` generates blank reviewer forms.

Install `playwright==1.63.0`. Linux: `python -m playwright install --with-deps chromium`; Windows uses installed Edge. Serve `dist` on port 4173 and run `python tests/browser_smoke.py`, `python tests/word_addin_smoke.py`, `python tests/features_smoke.py`, `python tests/accessibility_smoke.py` and `python tests/offline_upgrade_smoke.py`. The first four accept a base URL; the upgrade test serves disposable builds itself. CI and release workflows repeat these checks.
