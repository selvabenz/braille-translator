const fs = require('node:fs');
const path = require('node:path');
const dest = path.resolve('public/vendor');
fs.mkdirSync(dest, { recursive: true });
for (const name of ['liblouis', 'liblouis-build']) {
  fs.cpSync(path.dirname(require.resolve(`${name}/package.json`)), path.join(dest, name), { recursive: true });
}
// Embed the selected tables and their dependency closure in a single asset.
// Avoid the legacy loader's synchronous/range HTTP requests in modern browsers.
const { languages } = require('../public/core.js');
const generated=path.resolve('engine/generated');
let tableRoot=path.dirname(require.resolve('liblouis-build/package.json')) + '/tables';
let engineManifest={kind:'legacy',version:'3.2.0',scripts:['liblouis-build/build-no-tables-utf16.js','liblouis/easy-api.js'],tables:'tables.json'};
if(fs.existsSync(path.join(generated,'verified.json'))){
  const crypto=require('node:crypto');
  const checksums=JSON.parse(fs.readFileSync(path.join(generated,'SHA256SUMS.json'),'utf8'));
  for(const [relative,expected] of Object.entries(checksums)){
    const target=path.resolve(generated,relative);
    if(!target.startsWith(generated+path.sep)||crypto.createHash('sha256').update(fs.readFileSync(target)).digest('hex')!==expected)throw new Error('Modern engine artifact integrity failed: '+relative);
  }
  const verified=JSON.parse(fs.readFileSync(path.join(generated,'verified.json'),'utf8'));
  const lock=JSON.parse(fs.readFileSync(path.join(generated,'source-lock.json'),'utf8'));
  if(verified.version!==lock.version||verified.sourceSha256!==lock.sourceSha256)throw new Error('Modern engine provenance does not match its source lock.');
  fs.cpSync(generated,path.join(dest,'modern-engine'),{recursive:true});
  tableRoot=path.join(generated,'tables');
  engineManifest={kind:'modular',version:verified.version,scripts:['modern-engine/liblouis.js'],tables:'tables.json',source:lock};
}
fs.writeFileSync(path.join(dest,'engine-manifest.json'),JSON.stringify(engineManifest,null,2));
const tables = {};
function add(name) {
  if (Object.hasOwn(tables, name)) return;
  const source = fs.readFileSync(path.join(tableRoot, name), 'utf8');
  tables[name] = source;
  for (const match of source.matchAll(/^\s*include\s+([^\s#]+)/gm)) add(match[1]);
}
add('unicode.dis');
for (const lang of languages) add(lang.table);
fs.writeFileSync(path.join(dest, 'tables.json'), JSON.stringify(tables));
console.log(`Bundled ${Object.keys(tables).length} translation table files.`);
const brf = Array(64).fill(null); brf[0] = ' ';
for (const match of fs.readFileSync(path.join(tableRoot, 'en-us-brf.dis'), 'utf8').matchAll(/^display\s+(\S+)\s+([1-6]+)\s*$/gm)) {
  const cell = [...match[2]].reduce((value, dot) => value | (1 << (Number(dot) - 1)), 0);
  brf[cell] = match[1] === '\\\\' ? '\\' : match[1];
}
if (brf.some(char => !char || char.length !== 1) || new Set(brf).size !== 64) throw new Error('Incomplete upstream BRF display table.');
fs.writeFileSync(path.join(dest, 'brf-map.json'), JSON.stringify(brf));
