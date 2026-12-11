# Delivery plan

## v0.1 alpha — evaluation foundation

Deliver a local-processing browser translator, 13 language profiles with smoke tests, text/Word import and export, reusable translation interface, GitHub CI, Pages deployment, prerelease archive, tracked issues and a project board.

Acceptance: all profile samples translate; English and basic Hindi/Tamil fixtures pass; invalid input fails clearly; browser translation and Word export work; deployment and release succeed. Profile smoke tests establish operability, not linguistic correctness.

## v0.2 — current engine and validated language coverage

1. Rebuild a current stable Liblouis release for browser use; publish reproducible build instructions, exact source commit, checksums and licenses. Replace the legacy npm build.
2. Partner with Braille readers / language experts. Agree on the applicable English UEB and Bharati Braille rules and profile-specific English mixing behavior.
3. Add independent golden fixtures for vowels, consonants, conjuncts, virama, punctuation, numerals, abbreviations and mixed text. Test unsupported symbols without silent drops or escaped output.
4. Add remaining Indian-language profiles only when reviewed fixtures and upstream tables exist. Track language, script and standard separately.

Acceptance: each language marked validated has reviewer sign-off and independent fixtures; remaining profiles are visibly experimental.

## v0.3 — Word integration

Ship a sideloadable Office task-pane add-in using Office.js, with translate-selection, preview and insert-at-cursor; preserve source text by default and require an explicit replace action. Test Word for Windows and Word web, including Tamil and Hindi. Add richer document import only with structural tests. Export Unicode Braille and explain the difference from embosser layout.

## v0.4 — Bridge integration

Add a Braille export action inside Bridge after agreeing the host interface with its maintainers. Translate verse text without changing translationCore/USFM source or alignment metadata. Carry book/chapter/verse identities separately, record language, engine/table versions and warnings, and export reviewable Word/text output. Provide local engine packaging and offline startup. Native integration needs changes and tests in Bridge; this repository does not silently modify that separate application.

## v1.0 — publication workflow

Add cells-per-line/pages, tactile layout rules, BRF/PEF export, embosser tests, keyboard/screen-reader audit, large-document processing and offline installation. Grade 2/back-translation need separate language decisions and review. Stable release requires reviewer sign-off for claimed languages, current engine, tested Word/Bridge integrations, accessibility review and documented device compatibility.

## Project operation

Use Todo → In Progress → Done. Assign issues to the relevant milestone; close only after acceptance evidence. Keep validation, add-in, native Bridge integration and embossing open until implemented. Every release must pass tests, build, dependency audit, browser checks and language review appropriate to its claims. Alpha tags publish prereleases; a future stable release must deliberately change the release workflow's prerelease setting after its gates pass.
