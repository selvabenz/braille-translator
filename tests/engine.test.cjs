const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {verifyBundle,loadEngine}=require('../scripts/engine.cjs');

test('production engine executes the pinned current release',async()=>{
  const {lock}=verifyBundle();
  const engine=await loadEngine();
  assert.equal(engine.version(),lock.version);
  assert.equal(engine.version(),'3.40.0');
});
test('modified WASM and unlisted table files are refused',()=>{
  fs.mkdirSync('test-results',{recursive:true});
  const copy=fs.mkdtempSync(path.resolve('test-results/engine-integrity-'));
  fs.cpSync('engine/bundle',copy,{recursive:true});
  fs.writeFileSync(path.join(copy,'tables/injected.ctb'),'always a 1');
  assert.throws(()=>verifyBundle(copy),/Unverified engine file/);
  fs.unlinkSync(path.join(copy,'tables/injected.ctb'));
  fs.appendFileSync(path.join(copy,'liblouis.wasm'),'tampered');
  assert.throws(()=>verifyBundle(copy),/integrity failed/);
});
test('a checksum manifest cannot omit the production engine',()=>{
  const copy=fs.mkdtempSync(path.resolve('test-results/engine-missing-'));
  fs.writeFileSync(path.join(copy,'SHA256SUMS.json'),'{}');
  assert.throws(()=>verifyBundle(copy),/checksum missing/);
});
