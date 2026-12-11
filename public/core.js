(function (root) {
  const languages = [
    ['en', 'English · UEB Grade 1', 'en-ueb-g1.ctb', 'Hello world'],
    ['hi', 'Hindi', 'hi-in-g1.utb', 'नमस्ते'],
    ['ta', 'Tamil', 'ta-ta-g1.ctb', 'வணக்கம்'],
    ['te', 'Telugu', 'te-in-g1.utb', 'నమస్కారం'],
    ['kn', 'Kannada', 'kn.tbl', 'ನಮಸ್ಕಾರ'],
    ['ml', 'Malayalam', 'ml-in-g1.utb', 'നമസ്കാരം'],
    ['bn', 'Bengali', 'bn.tbl', 'নমস্কার'],
    ['gu', 'Gujarati', 'gu-in-g1.utb', 'નમસ્તે'],
    ['mr', 'Marathi', 'mr-in-g1.utb', 'नमस्कार'],
    ['pa', 'Punjabi · Gurmukhi', 'pa.tbl', 'ਸਤਿ'],
    ['or', 'Odia', 'or-in-g1.utb', 'ନମସ୍କାର'],
    ['as', 'Assamese', 'as-in-g1.utb', 'নমস্কাৰ'],
    ['sa', 'Sanskrit', 'sa-in-g1.utb', 'नमस्ते']
  ].map(([id, name, table, sample]) => ({ id, name, table, sample }));

  function translate(engine, { text, language = 'en' } = {}) {
    const lang = languages.find(x => x.id === language);
    if (!lang) throw new Error('Choose a supported language.');
    if (typeof text !== 'string' || !text.trim()) throw new Error('Enter some text to translate.');
    if (text.length > 20000) throw new Error('Use at most 20,000 characters per translation.');
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(text)) throw new Error('Remove control characters from the input.');
    const normalized = text.normalize('NFC').replace(/\r\n?/g, '\n');
    const scripts = { en: null, hi: [0x900,0x97f], ta: [0xb80,0xbff], te: [0xc00,0xc7f], kn: [0xc80,0xcff], ml: [0xd00,0xd7f], bn: [0x980,0x9ff], gu: [0xa80,0xaff], mr: [0x900,0x97f], pa: [0xa00,0xa7f], or: [0xb00,0xb7f], as: [0x980,0x9ff], sa: [0x900,0x97f] };
    for (const char of normalized) {
      const cp = char.codePointAt(0), range = scripts[language];
      const common = /^[\x20-\x7e\t\n\u00a0\u2018-\u201d\u2013\u2014\u2026]$/u.test(char);
      if (!common && !(range && cp >= range[0] && cp <= range[1])) {
        throw new Error('Unsupported character or script. Remove emoji and choose the language matching your text.');
      }
    }
    const tables = `tables/unicode.dis,tables/${lang.table}`;
    const braille = normalized.split('\n').map(line => {
      if (!line.trim()) return line;
      const result = engine.translateString(tables, line);
      if (typeof result !== 'string') throw new Error(`Translation failed for ${lang.name}.`);
      if (/[^\u2800-\u28ff\t ]/u.test(result)) {
        throw new Error('This text contains characters the selected table cannot translate. Remove emoji or choose the matching language.');
      }
      return result;
    }).join('\n');
    return { braille, language, table: lang.table, engine: engine.version(),
      warnings: ['Alpha: rules require review by a qualified Braille reader. Unicode output is not an embosser-ready layout.'] };
  }
  const api = { languages, translate };
  if (typeof module === 'object') module.exports = api;
  else root.BrailleCore = api;
})(typeof self !== 'undefined' ? self : globalThis);
