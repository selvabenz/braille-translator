const {test}=require('node:test'),assert=require('node:assert/strict');
const {auditReviews}=require('../scripts/validation.cjs');
const {prepareReviewKit,requiredCategories}=require('../scripts/review-kit.cjs');
test('unreviewed profiles are never upgraded by passing software tests',()=>{
  assert.ok(auditReviews({schema:'braille-translator/reviews@1',reviews:[]}).every(item=>item.status==='pending'));
});

test('review forms contain no generated expected translations or invented approvals',()=>{
  const kit=prepareReviewKit();assert.equal(kit.profiles.length,20);
  for(const profile of kit.profiles){
    assert.equal(profile.independent,false);assert.equal(profile.reviewer,null);
    assert.ok(profile.fixtures.cases.every(item=>item.expected===null));
  }
  assert.ok(requiredCategories({id:'en-g2',grade:2}).includes('contractions'));
  assert.ok(requiredCategories({id:'ur',grade:1}).includes('joining'));
});

test('old-engine approvals cannot certify the current tables',()=>{
  assert.throws(()=>auditReviews({schema:'braille-translator/reviews@1',reviews:[{profile:'en',status:'approved',reviewer:'Fictional test reviewer',standard:'Test-only standard',reviewedAt:'2026-01-01',evidenceUrl:'https://example.com/test-only',independent:true,engineVersion:'3.2.0',engineSourceSha256:'0'.repeat(64)}]}),/pinned engine/);
});
test('missing human evidence cannot approve a profile',()=>{
  assert.throws(()=>auditReviews({schema:'braille-translator/reviews@1',reviews:[{profile:'en',status:'approved'}]}),/independent reviewer/);
});
