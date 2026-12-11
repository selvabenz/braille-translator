# Bridge integration development bundle

This adapter targets Bridge's existing `chapter.verseData` / `chapter.verses` frontend client methods. It uses the engine's `VerseDisplay.plain` output, never parses USFM in the frontend, preserves verse order and references, and stores raw text, notes, headings, styles and alignments in structured export metadata. Translation never writes back into a project. Source fingerprints are checked again before saving.

The Vite build emits `dist/bridge/adapter.js`. Package the entire built `dist` tree under a local Bridge application asset directory, preserving paths. Import `loadBridgeBraille` from the emitted adapter. No runtime network service or third engine vendor tree is required; engine/table assets load from the same local asset directory.

The host must supply:

```js
const exporter = await loadBridgeBraille({
  bridge, // existing chapterVerseData / chapterVerses methods
  authorizeExport: async request => {
    // Call Bridge's publication gate for this exact scope. Deny by default.
    // Any explicit override must be recorded through Bridge's decision ledger.
    return {allowed: false};
  },
  saveDocument: async ({suggestedName, content, mediaType, companions, provenance}) => {
    // Use Bridge's native save dialog and output writer. Write a new export,
    // outside the source project, only after the user chooses a destination.
    // Persist provenance / recorded gate decision with the export. For formats
    // other than JSON, save all structured-source companion files as part of
    // the same checked export, then return {saved:true,companionsSaved:true}.
    return false;
  }
});
await exporter.export({book:'GEN',chapters:['1'],language:'ta',format:'docx',signal,onProgress});
```

The callbacks are deliberately mandatory: this adapter cannot bypass Bridge's publication gate or invent an export writer. It supports JSON, Word, text, BRF and PEF. Notes/headings remain metadata unless Bridge adds a separately reviewed rendering policy. Language/embosser review is still required.

**Integration status:** adapter development and contract tests are present in this repository. The separate Bridge checkout has not been modified or packaged with these assets. A Bridge-side UI, publication-gate binding, output writer and source/frozen/desktop tests are still required before issue #5 can close. Workspace approval is required to change the separate Bridge checkout; the account's approval-review usage limit currently prevents that step.
