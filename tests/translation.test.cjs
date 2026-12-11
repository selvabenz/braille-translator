const { test } = require('node:test');
const assert = require('node:assert/strict');
const rawEngine = require('liblouis');
rawEngine.enableOnDemandTableLoading();
const engine = require('../public/safe-engine.js')(rawEngine);
const { languages, translate } = require('../public/core.js');

test('English letters, numbers, case and paragraphs', () => {
  assert.equal(translate(engine, { text: 'abc 123\nHello' }).braille, '⠁⠃⠉ ⠼⠁⠃⠉\n⠠⠓⠑⠇⠇⠕');
});
for (const lang of languages) {
  test(`${lang.name}: table compiles and translates its sample`, () => {
    const result = translate(engine, { text: lang.sample, language: lang.id });
    assert.match(result.braille, /^[\u2800-\u28ff\s]+$/u);
    assert.ok(result.braille.trim().length);
    assert.equal(result.table, lang.table);
  });
}
test('Hindi and Tamil basic vowel fixtures', () => {
  assert.equal(translate(engine, { text: 'अ', language: 'hi' }).braille, '⠁');
  assert.equal(translate(engine, { text: 'அ', language: 'ta' }).braille, '⠁');
});
test('rejects invalid input and unsupported characters', () => {
  for (const request of [{ text: '' }, { text: 'x', language: 'xx' }, { text: 'a'.repeat(20001) }, { text: '\x00' }, { text: '😀' }]) {
    assert.throws(() => translate(engine, request));
  }
});
test('preserves blank lines and normalizes Windows line endings', () => {
  assert.equal(translate(engine, { text: 'a\r\n\r\nb' }).braille, '⠁\n\n⠃');
});
test('long capital and punctuation expansions are never silently truncated', () => {
  const text = 'Aa '.repeat(5000).trim();
  const output = translate(engine, { text }).braille;
  assert.equal(output.split(' ').length, 5000);
  assert.ok(output.split(' ').every(word => word === '⠠⠁⠁'));
});
