const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const profiles=require('../public/core.js').languages;
const lock=require('../engine/source-lock.json');
const {requiredCategories}=require('./review-kit.cjs');
function auditReviews(registry,root=path.resolve('validation')){
  if(registry.schema!=='braille-translator/reviews@1'||!Array.isArray(registry.reviews))throw new Error('Invalid review registry.');
  const seen=new Set();
  for(const review of registry.reviews){
    if(!profiles.some(profile=>profile.id===review.profile)||seen.has(review.profile))throw new Error('Unknown or duplicate review profile.');seen.add(review.profile);
    if(review.status!=='approved')continue;
    if(!review.reviewer?.trim()||!review.standard?.trim()||!review.evidenceUrl?.startsWith('https://')||!/^\d{4}-\d{2}-\d{2}$/.test(review.reviewedAt)||review.independent!==true)throw new Error('Approved profiles require an identified independent reviewer, standard, date and evidence.');
    const date=new Date(review.reviewedAt+'T00:00:00Z');
    if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==review.reviewedAt||date.getTime()>Date.now())throw new Error('Use a valid review date that is not in the future.');
    if(review.engineVersion!==lock.version||review.engineSourceSha256!==lock.sourceSha256)throw new Error('Independent approval must match the pinned engine and table source.');
    const file=path.resolve(root,review.fixturesFile || '');
    if(!file.startsWith(root+path.sep))throw new Error('Review fixtures must stay inside the validation directory.');
    const bytes=fs.readFileSync(file),fixtures=JSON.parse(bytes);
    if(crypto.createHash('sha256').update(bytes).digest('hex')!==review.fixturesSha256||fixtures.independent!==true||!fixtures.cases?.length||fixtures.cases.some(item=>item.profile!==review.profile||typeof item.text!=='string'||typeof item.expected!=='string'))throw new Error('Reviewed fixtures are missing, not independent or do not match their approved checksum.');
    const categories=new Set(fixtures.cases.map(item=>item.category));
    if(requiredCategories(profiles.find(profile=>profile.id===review.profile)).some(category=>!categories.has(category)))throw new Error('Independent fixtures do not cover the required language/mode categories.');
  }
  return profiles.map(profile=>({profile:profile.id,status:registry.reviews.find(review=>review.profile===profile.id)?.status==='approved'?'approved':'pending'}));
}
if(require.main===module)(async()=>{
  const statuses=auditReviews(JSON.parse(fs.readFileSync('validation/reviews.json','utf8')));
  const engine=await require('./engine.cjs').loadEngine(),core=require('../public/core.js');
  for(const fixture of JSON.parse(fs.readFileSync('validation/fixtures.json','utf8')).cases){
    if(core.translate(engine,{text:fixture.text,language:fixture.profile}).braille!==fixture.expected)throw new Error('Regression fixture failed: '+fixture.profile+' '+fixture.category);
  }
  for(const review of JSON.parse(fs.readFileSync('validation/reviews.json','utf8')).reviews.filter(item=>item.status==='approved')){
    for(const fixture of JSON.parse(fs.readFileSync(path.resolve('validation',review.fixturesFile),'utf8')).cases){
      if(core.translate(engine,{text:fixture.text,language:fixture.profile,direction:fixture.direction || 'forward'}).output!==fixture.expected)throw new Error('Independent regression failed: '+fixture.profile+' '+fixture.category);
    }
  }
  console.log(`Development fixtures pass. Independent reviews: ${statuses.filter(item=>item.status==='approved').length}/${statuses.length}.`);
})().catch(error=>{console.error(error);process.exitCode=1;});
module.exports={auditReviews};
