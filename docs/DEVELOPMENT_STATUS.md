# Development status after v1.1.0

The user requested development first, with human/device validation afterward. This release packages the completed development below; issue completion still requires its remaining acceptance criteria. It does not mark every open issue complete.

| Issue | Included development | Remaining work |
| --- | --- | --- |
| #2 Current engine | Pinned Liblouis 3.40.0 / Emscripten 7.0.5 WASM bundle, full corresponding source, licenses and per-file checksums; all 20 profiles and 63 Node tests pass with the current engine; browser/Word/offline regressions pass | Fresh byte-for-byte rebuild and CI/deployment evidence must pass before closure. |
| #3 Expert language validation | Fixture/review registry that refuses incomplete approval; all profiles pending | Independent reviewers, standards and approved fixtures, deferred by the user. |
| #5 Native Bridge | Read-only adapter for parsed verse APIs, reference/notes/alignment retention, gate/save contracts and stale-source fingerprints; browser bundle | Bridge UI, publication-gate binding and native save writer in the separate Bridge checkout, plus its required verification. The adapter is not installed in Bridge. |
| #6 Publishing | Six-dot wrapping/pagination, optional numeral page numbers, explicit long-word splitting, BRF display-map conversion and PEF XML exports | Language-specific layout review and physical embosser validation. |
| #7 Languages/modes | 20 profiles: English Grades 1/2 and 18 Indian-language profiles; experimental back-translation | Current-engine compatibility and independent fixtures. Bodo, Dogri, Maithili and Santali are not enabled; unsupported script variants are not conflated. |
| #8 Offline/documents/accessibility | PWA manifest; atomic versioned caches; million-character jobs, progress/cancellation and structured references; keyboard/contrast improvements | Manual installation/upgrade UX and real screen-reader audit. Word Office.js needs Microsoft connectivity. |
| #9 Word host matrix | Host-independent adapter and browser tests, including Hindi/Tamil replacement guards | Word web/Mac/iPad, real-host Indic replacement/multiline and screen-reader validation, deferred. |

## Verification

The release checks cover 63 automated tests and developer fixtures, production build, dependency audit, Microsoft manifest validation, web/Word browser flows, structured source round trips, cancellation, BRF/PEF and offline reload with a new translation worker. Independent language approvals remain zero. See [validation evidence](VALIDATION.md).

Current development requires the compiled Liblouis 3.40.0 bundle. Published v1.1.0 remains immutable and used the older engine. Native Bridge work is being implemented separately against current upstream; completion of all open issues is not claimed.
