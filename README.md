# Braille Translator

English and Indian-language text to Unicode Braille, with private browser processing and Microsoft Word import/export.

**Status: v0.1.0-alpha.2.** This is a usable first release for evaluation. It is not certified for accessible publishing or embossing. A qualified Braille reader must review output. The browser engine is the pinned, older Liblouis 3.2.0 JavaScript build; updating it is a priority before a production release.

- [Use the app](https://selvabenz.github.io/braille-translator/)
- [Project board](https://github.com/users/selvabenz/projects/6)
- [Roadmap](docs/ROADMAP.md)
- [Word and Bridge integration](docs/INTEGRATIONS.md)
- [Releases](https://github.com/selvabenz/braille-translator/releases)

## Features

- English UEB Grade 1 and 12 Indian-language profiles: Hindi, Tamil, Telugu, Kannada, Malayalam, Bengali, Gujarati, Marathi, Punjabi (Gurmukhi), Odia, Assamese and Sanskrit.
- Local translation in a Web Worker; no text upload, account, analytics or remote translation API.
- Import plain text from `.docx` and `.txt`; copy Braille or download `.txt` / `.docx`.
- Paragraph boundaries preserved. Explicit rejection of unsupported scripts and emoji.
- Shared translation module with deterministic metadata for future Bridge integration.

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

Import a `.docx` document, choose its language, translate, then select **Export Word .docx**. The result opens in Word as editable Unicode Braille paragraphs. Use a font containing Braille Patterns (for example Segoe UI Symbol on Windows). This converts text content only; formatting, pictures, footnotes, headers and complex document structures are not preserved. Limits: 5 MB input file, 20,000 text characters. No Word add-in is shipped yet.

## Architecture

`public/core.js` is a small engine-independent wrapper: language allowlist, validation, paragraph handling, and translation metadata. `public/translator-worker.js` loads a separately distributed Liblouis engine and tables. `src/translator.js` is the asynchronous browser interface. Word conversion stays in the browser. There is no server or database.

CI tests translations and builds on every main push and pull request. Main deploys to GitHub Pages. Version tags create a prerelease with a downloadable static-site archive; see `.github/workflows`. Release gates and planned production work are in the roadmap.

## Contributing and licensing

See [CONTRIBUTING.md](CONTRIBUTING.md). Application code is GPL-3.0-or-later. Liblouis and its tables retain their upstream licensing; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Keep upstream headers intact when redistributing or replacing the engine and tables.
