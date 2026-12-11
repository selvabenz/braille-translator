/* All engine and table files are served locally; user text never leaves this worker. */
importScripts('./vendor/liblouis-build/build-no-tables-utf16.js', './vendor/liblouis/easy-api.js', './core.js', './safe-engine.js');
const engine = safeEngine(liblouis);
liblouis.getFilesystem().mkdir('/tables');
liblouis.setDataPath('/');
const ready = fetch(new URL('./vendor/tables.json', self.location.href)).then(async response => {
  if (!response.ok) throw new Error('Translation tables could not load. Reload the page.');
  const tables = await response.json();
  for (const [name, content] of Object.entries(tables)) {
    liblouis.getFilesystem().writeFile(`/tables/${name}`, content);
  }
});
self.onmessage = async ({ data }) => {
  try {
    await ready;
    self.postMessage({ id: data.id, result: BrailleCore.translate(engine, data.request) });
  } catch (error) {
    self.postMessage({ id: data.id, error: error.message || 'Translation failed.' });
  }
};
