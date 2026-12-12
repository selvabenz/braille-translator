# Integration guide

## Microsoft Word

The web app imports text from `.docx` and exports a new `.docx` containing Unicode Braille paragraphs. It does not replace source files. Formatting and complex objects are not retained. Unicode Braille in Word is visual/editable text; it is not a guarantee that an embosser can print it. Font availability affects the visible dots.

The v1.2.0 release includes an [Office task-pane add-in](WORD_ADDIN.md), HTTPS manifest, Home-tab command, Windows registration/removal scripts and Word web upload instructions. It reads a selected passage through WordApi 1.1, previews local translation, appends after source by default and replaces only through a separate explicit action. Insertion checks that the selected text still matches the source read into the pane.

## Bridge

Bridge is a local-first Bible translation QA workbench with a Svelte/Tauri front end and a Python engine. References reviewed: [repository README](https://github.com/Bridgeconn/bridge), `engine/` directory on GitHub, December 2026. No public Braille plugin interface was established during this implementation.

Today: copy **plain passage text** from Bridge, choose the language in this app, translate and export Word/text. Do not paste raw USFM markers: the translator treats text literally and is not a USFM parser.

The [Bridge adapter](../integrations/bridge/README.md) ships as `bridge/adapter.js` and preserves source/reference metadata with host gate/save callbacks. Native desktop development is available in [draft PR #803](https://github.com/selvabenz/bridge-personal/pull/803): offline worker, export panel, native atomic writer, existing publication gate, source-change rejection and preserved exact references/notes/alignment. It passed full frontend/Python regressions and real source/frozen worker exports. Actual installed desktop acceptance and upstream maintainer agreement/adoption remain pending. It is not installed by this translator release. No Scripture writer, parser or schema change is added.

## Translation contract

```js
// Browser, within this Vite project:
import { createTranslator } from './src/translator.js';
const translate = createTranslator();
const result = await translate({ language: 'ta', text: 'வணக்கம்' });
// {braille, language, table, engine, warnings}
```

The browser worker and `core.js` must be served from the same deployment base with `vendor/` beside them. Errors reject the promise. Single-selection limit: 20,000 UTF-16 code units. Document jobs support 1,000,000 characters / 50,000 records with 20,000 characters per paragraph. Publishing layout is a separate explicit operation; translation does not certify linguistic correctness.

For Node / an adapter proof of concept:

```js
const {loadEngine} = require('./scripts/engine.cjs');
const {translate} = require('./public/core.js');
const result = translate(await loadEngine(), {language:'hi',text:'abc'});
```

An alternative engine implements `translateString(tableList, text)`, `backTranslateString(tableList, text)` and `version()`. Tables must be available at the logical `tables/` path. The supplied adapter uses explicit character counts and checks complete input consumption instead of using the legacy Easy API translation buffer. A current-engine adapter must retain those checks and improve detection of unrepresentable input.
