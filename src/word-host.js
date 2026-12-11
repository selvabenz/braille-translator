// Only this adapter touches the Word document; translation remains local.
export function createWordHost(office = globalThis.Office, word = globalThis.Word) {
  return {
    async ready() {
      if (!office?.onReady) throw new Error('Open this add-in inside Microsoft Word. See the installation guide.');
      let timer;
      const info = await Promise.race([
        office.onReady(),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Word did not connect. Reopen the task pane.')), 15000); })
      ]).finally(() => clearTimeout(timer));
      word ||= globalThis.Word;
      if (info.host !== office.HostType.Word || !word?.run) throw new Error('This add-in requires Microsoft Word.');
      if (!office.context.requirements.isSetSupported('WordApi', '1.1')) throw new Error('Your Word version does not support WordApi 1.1. Update Office to use this add-in.');
    },
    async readSelection() {
      return word.run(async context => {
        const range = context.document.getSelection();
        range.load('text');
        await context.sync();
        if (!range.text.trim()) throw new Error('Select the source text in your Word document first.');
        return range.text;
      });
    },
    async write({ source, braille, replace = false }) {
      if (!source?.trim() || !braille?.trim()) throw new Error('Read and translate a selection before inserting.');
      return word.run(async context => {
        const selection = context.document.getSelection();
        selection.load('text');
        await context.sync();
        if (selection.text !== source) throw new Error('The Word selection changed. Select and read the source again before inserting.');
        // Default: append a new Braille paragraph after the selected source.
        // Replace is only requested by the explicit checkbox + replace button.
        const wordText = braille.replace(/\r?\n/g, '\r');
        const inserted = selection.insertText(replace ? wordText : `\r${wordText}`, replace ? word.InsertLocation.replace : word.InsertLocation.end);
        inserted.font.name = 'Segoe UI Symbol';
        await context.sync();
      });
    }
  };
}
