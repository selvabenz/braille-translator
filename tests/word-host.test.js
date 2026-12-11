import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWordHost } from '../src/word-host.js';

function fixture(text = 'Hello') {
  const writes = [];
  const selection = { text, load: () => {}, insertText: (text, location) => {
    const inserted = { text, location, font: {} }; writes.push(inserted); return inserted;
  } };
  const context = { document: { getSelection: () => selection }, sync: async () => {} };
  const office = { onReady: async () => ({ host: 'Word' }), HostType: { Word: 'Word' }, context: { requirements: { isSetSupported: () => true } } };
  const word = { run: callback => callback(context), InsertLocation: { end: 'End', replace: 'Replace' } };
  return { host: createWordHost(office, word), office, selection, writes };
}
test('connects only to Word with the required API', async () => {
  const f = fixture(); await f.host.ready();
  f.office.onReady = async () => ({ host: 'Excel' });
  await assert.rejects(f.host.ready(), /Microsoft Word/);
  f.office.onReady = async () => ({ host: 'Word' });
  f.office.context.requirements.isSetSupported = () => false;
  await assert.rejects(f.host.ready(), /WordApi 1.1/);
});
test('reads selected text and rejects empty selection', async () => {
  const f = fixture(); assert.equal(await f.host.readSelection(), 'Hello');
  f.selection.text = '   ';
  await assert.rejects(f.host.readSelection(), /Select the source/);
});
test('inserts after source by default with a Braille-capable font', async () => {
  const f = fixture(); await f.host.write({ source: 'Hello', braille: '⠓' });
  assert.deepEqual(f.writes, [{ text: '\r⠓', location: 'End', font: { name: 'Segoe UI Symbol' } }]);
  assert.equal(f.selection.text, 'Hello');
});
test('explicit replace is separate from append', async () => {
  const f = fixture(); await f.host.write({ source: 'Hello', braille: '⠓', replace: true });
  assert.equal(f.writes[0].location, 'Replace');
  assert.equal(f.writes[0].text, '⠓');
});
test('selection changes block writes', async () => {
  const f = fixture('Another passage');
  await assert.rejects(f.host.write({ source: 'Hello', braille: '⠓' }), /selection changed/);
  assert.equal(f.writes.length, 0);
});
test('missing translation never writes to Word', async () => {
  const f = fixture();
  await assert.rejects(f.host.write({ source: 'Hello', braille: '' }), /Read and translate/);
  assert.equal(f.writes.length, 0);
});
