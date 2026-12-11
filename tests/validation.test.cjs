const {test}=require('node:test'),assert=require('node:assert/strict');
const {auditReviews}=require('../scripts/validation.cjs');
test('unreviewed profiles are never upgraded by passing software tests',()=>{
  assert.ok(auditReviews({schema:'braille-translator/reviews@1',reviews:[]}).every(item=>item.status==='pending'));
});
test('missing human evidence cannot approve a profile',()=>{
  assert.throws(()=>auditReviews({schema:'braille-translator/reviews@1',reviews:[{profile:'en',status:'approved'}]}),/independent reviewer/);
});
