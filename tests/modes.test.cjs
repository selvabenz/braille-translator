const {test}=require('node:test'),assert=require('node:assert/strict');
const core=require('../public/core.js');
let engine;
require('node:test').before(async () => { engine = await require('../scripts/engine.cjs').loadEngine(); });

test('English Grade 2 uses contractions and back-translates',()=>{
  const result=core.translate(engine,{language:'en-g2',text:'the'});
  assert.equal(result.braille,'⠮');
  const reverse=core.translate(engine,{language:'en-g2',direction:'backward',text:'⠮'});
  assert.equal(reverse.output,'the');assert.equal(reverse.braille,null);
});
test('reverse translation rejects print input and preserves newlines',()=>{
  assert.throws(()=>core.translate(engine,{text:'abc',direction:'backward'}),/Unicode Braille/);
  assert.equal(core.translate(engine,{text:'⠁\n⠃',direction:'backward'}).output,'a\nb');
});
test('new language profiles are explicitly unvalidated',()=>{
  for(const id of ['ur','ne','kok','ks-Deva']) {
    const profile=core.languages.find(item=>item.id===id);
    const result=core.translate(engine,{text:profile.sample,language:id});
    assert.match(result.braille,/^[\u2800-\u28ff\s]+$/u);
    assert.equal(result.validation,'pending');
  }
});
