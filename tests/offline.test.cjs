const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const path=require('node:path');
function setup({fail=false}={}) {
  const handlers={},entries=new Map(),removed=[],requests=[];let claimed=false;
  const cache={addAll:async urls=>{requests.push(...urls);if(fail)throw new Error('offline');for(const req of urls)entries.set(req.url,{url:req.url});},match:async req=>entries.get(req.url)};
  const scope='https://example.test/app/';
  const caches={open:async()=>cache,keys:async()=>['braille-app-old','unrelated'],delete:async name=>removed.push(name)};
  const self={registration:{scope},location:{origin:'https://example.test'},clients:{claim:async()=>{claimed=true;}},addEventListener:(type,handler)=>handlers[type]=handler};
  vm.runInNewContext('const CACHE_NAME="braille-app-test";const PRECACHE=["./","core.js"];'+fs.readFileSync('scripts/service-worker.template.js','utf8'),{self,caches,Request,URL,fetch:async req=>({network:true,url:req.url})});
  async function dispatch(type,props={}){let task;handlers[type]({...props,waitUntil:p=>task=p,respondWith:p=>task=p});return await task;}
  return {dispatch,entries,removed,requests,get claimed(){return claimed;}};
}
test('cache installation is atomic and failed installs remove incomplete assets',async()=>{
  const good=setup();await good.dispatch('install');assert.equal(good.requests.length,2);
  const failed=setup({fail:true});await assert.rejects(failed.dispatch('install'));assert.deepEqual(failed.removed,['braille-app-test']);
});
test('activation removes only app caches and never forces an update mid-session',async()=>{
  const f=setup();await f.dispatch('activate');assert.deepEqual(f.removed,['braille-app-old']);assert.equal(f.claimed,true);
  assert.doesNotMatch(fs.readFileSync('scripts/service-worker.template.js','utf8'),/self\.skipWaiting\(/);
});
test('fetches only same-scope static GET resources, with no user document caching',async()=>{
  const f=setup();await f.dispatch('install');
  const cached=await f.dispatch('fetch',{request:new Request('https://example.test/app/core.js')});assert.equal(cached.url,'https://example.test/app/core.js');
  const before=f.entries.size;
  await f.dispatch('fetch',{request:new Request('https://example.test/app/document',{method:'POST',body:'private'})});
  await f.dispatch('fetch',{request:new Request('https://other.test/script.js')});
  assert.equal(f.entries.size,before);
});
test('cache revision covers the engine manifest, tables and core as one version',()=>{
  const {buildOffline}=require('../scripts/offline.cjs');
  const root=path.resolve('test-results/offline-build-fixture');
  const required=['index.html','word.html','app.webmanifest','core.js','safe-engine.js','documents.js','publication.js','translator-worker.js','vendor/tables.json','vendor/brf-map.json','vendor/engine-manifest.json','vendor/liblouis-build/build-no-tables-utf16.js','vendor/liblouis/easy-api.js'];
  for(const name of required){const file=path.join(root,name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,name);}
  const first=buildOffline(root),second=buildOffline(root);assert.equal(first.revision,second.revision);
  fs.writeFileSync(path.join(root,'vendor/tables.json'),'changed tables');
  assert.notEqual(buildOffline(root).revision,first.revision);
  assert.ok(first.assets.includes('vendor/engine-manifest.json'));
});
