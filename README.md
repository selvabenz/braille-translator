# Braille Translator

English and Indian-language text to Unicode Braille, with private browser processing and Microsoft Word import/export.

**Full software release: v1.0.0**, including a sideloadable Microsoft Word add-in. It is not certified for accessible publishing or embossing. A qualified Braille reader must review output. The engine remains the pinned, older Liblouis 3.2.0 browser build; upgrading it and independently validating each language remain tracked work.

- [Use the app](https://selvabenz.github.io/braille-translator/)
- [Project board](https://github.com/users/selvabenz/projects/6)
- [Roadmap](docs/ROADMAP.md)
- [Word and Bridge integration](docs/INTEGRATIONS.md)
- [Releases](https://github.com/selvabenz/braille-translator/releases)
- [Install the Word add-in](docs/WORD_ADDIN.md)

## Features

- English UEB Grade 1 and 12 Indian-language profiles: Hindi, Tamil, Telugu, Kannada, Malayalam, Bengali, Gujarati, Marathi, Punjabi (Gurmukhi), Odia, Assamese and Sanskrit.
- Local translation in a Web Worker; no text upload, account, analytics or remote translation API.
- Import plain text from `.docx` and `.txt`; copy Braille or download `.txt` / `.docx`.
- Paragraph boundaries preserved. Explicit rejection of unsupported scripts and emoji.
- Shared translation module with deterministic metadata for future Bridge integration.
- Word task-pane add-in: read selection, preview, insert after source, or explicitly replace. Changed selections block insertion.

Each profile uses its bundled upstream table, which may differ in coverage and rules. These are selectable profiles, not a claim of validation for every word, script variant, or Indian language. Urdu, Kashmiri, Sindhi, other languages, Grade 2 and back-translation are not implemented.

## Run locally

Install Node.js 22 or newer, then:

```sh
npm ci
npm run build
npm run preview
```

For development, run `node scripts/vendor.cjs` once, then `npm run dev`.

```sh
npm test
npm audit --audit-level=high
```

The built `dist` directory can be served by any static web server. Opening `index.html` with `file://` is not supported. Internet access is needed to load the hosted app and its tables; no offline installation/cache is implemented yet. Once loaded, translation executes locally.

## Word workflow

Use the [Word add-in](docs/WORD_ADDIN.md) inside Word, or import a `.docx` in the web app and export a new Braille `.docx`. The add-in preserves the source by default and requires an explicit choice to replace it. Use a font containing Braille Patterns (for example Segoe UI Symbol on Windows). File conversion handles text content; formatting, pictures, footnotes, headers and complex document structures are not preserved. Limits: 5 MB input file, 20,000 text characters.

## Architecture

`public/core.js` supplies language validation, paragraph handling and metadata. `public/translator-worker.js` loads Liblouis and a 36-file table bundle; `public/safe-engine.js` checks buffer lengths and complete input consumption. `src/translator.js` is the asynchronous browser interface. The Word task pane uses `src/word-host.js` for document access. Word file conversion stays in the browser. There is no application server or database.

CI tests translations, document-access logic, both browser flows and the Office manifest. Main deploys to GitHub Pages. Stable version tags publish full GitHub releases with a website archive, Word add-in installation ZIP, standalone manifest and SHA-256 checksums. Release builds repeat those checks and enforce tag/package/manifest version agreement. Source archives are available from GitHub's tag. See `.github/workflows` and [validation evidence](docs/VALIDATION.md).

## Contributing and licensing

See [CONTRIBUTING.md](CONTRIBUTING.md). Application code is GPL-3.0-or-later. Liblouis and its tables retain their upstream licensing; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Keep upstream headers intact when redistributing or replacing the engine and tables.
