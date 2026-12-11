const {test} = require('node:test');
const assert = require('node:assert/strict');
const engineRaw = require('liblouis'); engineRaw.enableOnDemandTableLoading();
const engine = require('../public/safe-engine.js')(engineRaw);
const core = require('../public/core.js');
const {recordsFrom,translateDocument} = require('../public/documents.js');
test('large document preserves records, source and reference identities',async () => {
  const records = Array.from({length:1000},(_,i)=>({id:String(i),reference:{book:'GEN',chapter:1,verse:String(i+1)},text:'abc '.repeat(25).trim(),alignment:{untouched:true}}));
  const before = JSON.stringify(records); const progress=[];
  const result = await translateDocument(core,engine,{records,language:'en'},{progress:p=>progress.push(p)});
  assert.equal(result.records.length,1000);
  assert.equal(JSON.stringify(records),before);
  assert.deepEqual(result.records[0].source,records[0]);
  assert.equal(result.records[999].translation.braille,'⠁⠃⠉ '.repeat(25).trim());
  assert.deepEqual(progress.at(-1),{done:1000,total:1000});
});
test('document does not silently split long paragraphs or accept duplicate IDs', () => {
  assert.throws(()=>recordsFrom({text:'a'.repeat(20001)}),/paragraph/);
  assert.throws(()=>recordsFrom({records:[{id:'a',text:'a'},{id:'a',text:'b'}]}),/unique/);
  assert.throws(()=>recordsFrom({records:[{text:5}]}),/text string/);
});
test('cancellation does not return a partial document', async () => {
  let done = 0;
  await assert.rejects(translateDocument(core,engine,{text:'abc\ndef'},{progress:()=>done++,isCancelled:()=>done>0}),/cancelled/);
});
test('paragraph boundaries survive Windows newline normalization',async () => {
  assert.equal((await translateDocument(core,engine,{text:'a\r\n\r\nb'})).braille,'⠁\n\n⠃');
});
