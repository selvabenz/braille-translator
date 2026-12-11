# v0.1.0-alpha.2

Includes a startup fix: translation and import controls wait for app initialization, so clicks during slower network loading are not lost.

First evaluation release: private browser translation using pinned Liblouis 3.2.0, English UEB Grade 1 and 12 Indian-language profiles, text/Word import, Unicode Braille text/Word export, GitHub Pages deployment and translation tests.

Limits: legacy engine/tables; language smoke tests are not expert validation; text-only document conversion; 20,000-character passages / 5 MB files; no Word add-in, native Bridge plugin, raw USFM parser, Grade 2, back-translation, BRF/PEF pagination or embosser certification. Internet is required to load the hosted app and table assets. Have a qualified Braille reader review output.

Download the static-site archive and serve its `dist` folder over HTTP(S), or use the hosted app. See README and the project board for next milestones.
