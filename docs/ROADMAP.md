# Delivery plan

## v1.2.0 development

Ships the verified Liblouis 3.40.0 engine, strict unsupported-character handling, independent-review handoff, accessibility checks and real offline-upgrade tests. Native Bridge development is preserved in draft PR #803, pending desktop acceptance and upstream adoption.

## v1.1.0 development release

Adds 20 selectable profiles, experimental back-translation, cancellable document jobs, reference-preserving JSON, BRF/PEF layout and exports, offline web caching and a Bridge export adapter bundle. The Word installation package is versioned with the app. See [development status](DEVELOPMENT_STATUS.md) for remaining acceptance criteria: independent human/device validation remains open; engine and native Bridge development advanced in v1.2.0.

## v1.0.0 software release

Includes the local-processing browser app, 13 selectable language profiles, Word/text import and export, a sideloadable Word task-pane add-in, installation/removal scripts, checksummed downloads, GitHub Pages, CI and a public project board.

The add-in provides selected-text reading, preview, source-preserving insertion and explicit replacement. It checks selected text before writes. Automated tests cover translation, document access, task-pane flows and manifest validation. See VALIDATION.md for actual host evidence.

## Current engine and validated languages

The pinned Liblouis 3.40.0 browser engine is compiled and independently rebuilt byte for byte, with source and licenses included. Recruit qualified Braille readers, agree applicable UEB/Bharati rules and add independent fixtures for consonants, vowels, conjuncts, virama, numerals, punctuation and mixed scripts. Mark a profile validated only with reviewer sign-off. Extend coverage when reviewed tables exist. These remain open issues after the software release.

## Broader Word compatibility

Expand real-host validation across Word Windows/web/Mac versions and administrator deployment configurations. Improve document formatting retention, large-passage processing and keyboard/screen-reader accessibility. Retain protection against unintended replacement and stale-selection writes.

## Native Bridge integration

Agree a host interface with Bridge maintainers and add an offline Braille export action. Extract verse text with Bridge's parser; preserve reference identities and alignment metadata. Never translate USFM syntax or overwrite source. This requires a separate Bridge patch and host tests.

## Publication workflow

Cells-per-line/pages, BRF/PEF exports, offline caching, large-document jobs, experimental Grade 2 and back-translation are included in v1.1.0. Tactile layout review and embosser tests remain pending. Certified publication readiness requires current rules, expert review, accessibility evaluation and device compatibility. It is distinct from shipping a full software release.

## Release operation

Use Todo -> In Progress -> Done; close issues only with acceptance evidence. Stable tags must match package/manifest versions. The release workflow repeats tests, audit, build, Microsoft manifest validation and browser tests before publishing full releases with installation assets and checksums. Use clear feature/fix commits and release notes that identify shipped functionality and remaining limits. Keep old prerelease tags immutable and do not claim Marketplace approval.
