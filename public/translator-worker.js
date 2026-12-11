/* All engine and table files are served locally; user text never leaves this worker. */
importScripts('./core.js', './safe-engine.js', './documents.js');
let engine;
const ready = (async () => {
  const vendor=new URL('./vendor/',self.location.href);
  const response=await fetch(new URL('engine-manifest.json',vendor));
  if(!response.ok)throw new Error('Engine manifest could not load. Reload the page.');
  const manifest=await response.json();
  for(const script of manifest.scripts){
    const url=new URL(script,vendor);
    if(!url.href.startsWith(vendor.href))throw new Error('Invalid engine asset path.');
    importScripts(url.href);
  }
  let raw;
  if(manifest.kind==='modular'){
    const c=await createLiblouis({locateFile:name=>new URL('modern-engine/'+name,vendor).href});
    raw={capi:c,charSize:()=>c.ccall('lou_charSize','number',[],[]),version:()=>c.ccall('lou_version','string',[],[]),setDataPath:path=>c.ccall('lou_setDataPath','number',['string'],[path])};
  }else if(manifest.kind==='legacy')raw=liblouis;
  else throw new Error('Unsupported engine package.');
  if(raw.version()!==manifest.version)throw new Error('Engine and manifest versions do not match.');
  const fs=raw.capi.FS;
  try{fs.lookupPath('/tables');}catch{fs.mkdir('/tables');}
  raw.setDataPath('/');
  const tablesResponse=await fetch(new URL('tables.json',vendor));
  if(!tablesResponse.ok)throw new Error('Translation tables could not load. Reload the page.');
  for(const [name,content] of Object.entries(await tablesResponse.json())){
    if(/[\/\\]/.test(name))throw new Error('Invalid translation table path.');
    fs.writeFile(`/tables/${name}`,content);
  }
  engine=safeEngine(raw);
})();
self.onmessage = async ({ data }) => {
  try {
    await ready;
    const result = data.document ? await BrailleDocuments.translateDocument(BrailleCore,engine,data.request, {
      progress: progress => {if(progress.done===progress.total||progress.done%20===0)self.postMessage({id:data.id,progress});},
      yieldControl: () => new Promise(resolve => setTimeout(resolve,0))
    }) : BrailleCore.translate(engine,data.request);
    self.postMessage({id:data.id,result});
  } catch (error) {
    self.postMessage({ id: data.id, error: error.message || 'Translation failed.' });
  }
};
