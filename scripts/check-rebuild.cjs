const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {root}=require('./engine.cjs').verifyBundle();
const generated=path.resolve('engine/generated');
const expected=JSON.parse(fs.readFileSync(path.join(root,'SHA256SUMS.json'),'utf8'));
for(const name of ['liblouis.js','liblouis.wasm','upstream-source.tar.gz',...Object.keys(expected).filter(name=>name.startsWith('tables/'))]) {
  const actual=crypto.createHash('sha256').update(fs.readFileSync(path.join(generated,name))).digest('hex');
  if(actual!==expected[name])throw new Error('Rebuild differs from committed engine bundle: '+name);
}
console.log('Fresh JS/WASM build and all bundled tables reproduce the committed checksums.');
