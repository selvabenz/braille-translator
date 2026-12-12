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

test('multiline Indic append preserves source and converts output to Word paragraphs', async () => {
  const source='\u0ba4\u0bae\u0bbf\u0bb4\u0bcd\r\u0939\u093f\u0928\u094d\u0926\u0940';
  const f=fixture(source);
  await f.host.write({source,braille:'\u2801\n\n\u2803'});
  assert.equal(f.writes[0].text,'\r\u2801\r\r\u2803');
  assert.equal(f.writes[0].location,'End');
  assert.equal(f.selection.text,source);
});

test('multiline replacement remains explicit and refuses a stale Indic selection', async () => {
  const source='\u0939\u093f\u0928\u094d\u0926\u0940\r\u0ba4\u0bae\u0bbf\u0bb4\u0bcd';
  const f=fixture(source);
  await f.host.write({source,braille:'\u2801\n\u2803',replace:true});
  assert.equal(f.writes[0].text,'\u2801\r\u2803');
  assert.equal(f.writes[0].location,'Replace');
  f.selection.text+=' changed';
  await assert.rejects(f.host.write({source,braille:'\u2801',replace:true}),/selection changed/);
  assert.equal(f.writes.length,1);
});
