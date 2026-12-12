# Development status for v1.2.0

Development comes first; human/device validation follows, as requested. Issues stay open where acceptance needs external evidence.

| Issue | Included development | Remaining acceptance |
| --- | --- | --- |
| #2 Current engine — closed | Pinned Liblouis 3.40.0 / Emscripten 7.0.5 WASM, corresponding source, licenses, checksums; fresh byte-for-byte rebuild and CI/deployment passed | None for the engine upgrade scope. |
| #3 Expert validation | Engine-bound review registry, required category coverage and blank review kit | Qualified reviewers, standards and independent fixtures; deferred. |
| #5 Native Bridge | [Draft PR #803](https://github.com/selvabenz/bridge-personal/pull/803), desktop UI, atomic writer, existing publication gate, offline runtime, preserved references/notes/alignment; source/frozen regression evidence | Actual desktop acceptance and Bridge maintainer agreement/adoption. No upstream release is claimed. |
| #6 Publishing | Six-dot wrapping/pagination, optional page numbers, explicit long-word handling, BRF display-map conversion and PEF XML | Language-specific layout review and physical embosser validation. |
| #7 Languages/modes | 20 profiles on the pinned engine; undefined-character guard; experimental back-translation; review forms | Independent language/Grade 2/reverse fixtures. Bodo, Dogri, Maithili and Santali remain disabled. |
| #8 Offline/documents/accessibility | Million-character jobs, cancellation, structured references; tested upgrade/restart/offline worker; axe and keyboard checks | Manual installation UX, screen-reader and forced-colors/reflow audits. Office.js requires Microsoft connectivity. |
| #9 Word matrix | English/Indic host doubles, multiline insert/replace and stale-selection tests; host acceptance checklist | Word web/Mac/iPad, real-host Indic/multiline and screen-reader validation; deferred. |

## Verification

68 Node tests and developer fixtures, five browser suites, build, audit, Microsoft manifest validation and version-consistent packages. Independent approvals remain 0/20. See [validation](VALIDATION.md), [review handoff](INDEPENDENT_REVIEW.md), [accessibility](ACCESSIBILITY.md) and [host acceptance](HOST_ACCEPTANCE.md).

Bridge proposal: 2,001 frontend tests, 6,344 Python tests with three expected failures, standalone Svelte diagnostics with zero errors/warnings, production build, source/frozen real-worker exports in five formats and general final frozen-sidecar smoke. Actual desktop and human/device checks remain pending. Historical v1.1.0 is immutable and used the older engine.
