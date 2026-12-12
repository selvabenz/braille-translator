# Accessibility and offline verification

Automated checks cover keyboard-only translation, focusable import/export controls, opening page-layout controls, and axe-core WCAG A/AA checks on the web UI and Word task pane with an explicit Office.js host double. Source/output fields have descriptions and language annotations; Indic/Urdu source uses automatic direction, and Braille output uses an explicit Braille language/direction where appropriate. Text contrast and visible control boundaries have been strengthened.

Run `tests/accessibility_smoke.py` against a served build. Its detailed `test-results/accessibility.json` separates violations from items needing manual review. The current automated run reports zero violations; a decorative glyph contrast item remains incomplete in axe and is not a screen-reader result.

`tests/offline_upgrade_smoke.py` uses disposable builds, an HTTP server and a persistent browser profile. It verifies that a waiting update preserves the open tab, activates after old tabs close, removes the old app cache, survives closing/reopening the browser offline, translates using a new worker and does not cache user-entered text. Unit checks also cover failed atomic installs and cache-scope/version safeguards.

Still pending: actual PWA installation UX on target browsers/OSs; screen-reader audits with recorded versions; zoom/reflow and forced-colors inspection; real Word-host accessibility. [Host acceptance](HOST_ACCEPTANCE.md) records those separately. Human/device validation was deferred by the user, and automated checks do not certify accessible publishing or tactile output.
