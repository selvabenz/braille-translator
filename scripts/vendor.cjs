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
const tableRoot = path.dirname(require.resolve('liblouis-build/package.json')) + '/tables';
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
