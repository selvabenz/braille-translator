const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '../engine/bundle');

function verifyBundle(directory = root) {
  const sums = JSON.parse(fs.readFileSync(path.join(directory, 'SHA256SUMS.json'), 'utf8'));
  for (const required of ['liblouis.js', 'liblouis.wasm', 'source-lock.json', 'verified.json', 'upstream-source.tar.gz']) {
    if (!Object.hasOwn(sums, required)) throw new Error(`Engine checksum missing: ${required}`);
  }
  for (const [relative, expected] of Object.entries(sums)) {
    const file = path.resolve(directory, relative);
    if (!file.startsWith(directory + path.sep) || crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') !== expected) {
      throw new Error(`Engine artifact integrity failed: ${relative}`);
    }
  }
  const lock = JSON.parse(fs.readFileSync(path.join(directory, 'source-lock.json'), 'utf8'));
  const verified = JSON.parse(fs.readFileSync(path.join(directory, 'verified.json'), 'utf8'));
  if (lock.version !== verified.version || lock.sourceSha256 !== verified.sourceSha256 || verified.charSize !== 4) throw new Error('Engine provenance mismatch.');
  if (sums['upstream-source.tar.gz'] !== lock.sourceSha256) throw new Error('Engine corresponding source does not match its pin.');
  function inspect(folder) {
    for (const entry of fs.readdirSync(folder, {withFileTypes:true})) {
      const file = path.join(folder, entry.name), relative = path.relative(directory, file).replaceAll('\\', '/');
      if (entry.isSymbolicLink()) throw new Error('Engine bundle must not contain symbolic links.');
      if (entry.isDirectory()) inspect(file);
      else if (relative !== 'SHA256SUMS.json' && !Object.hasOwn(sums, relative)) throw new Error(`Unverified engine file: ${relative}`);
    }
  }
  inspect(directory);
  return { lock, verified, root: directory };
}

async function loadEngine(directory = root) {
  const {lock} = verifyBundle(directory);
  const factory = require(path.join(directory, 'liblouis.js'));
  const c = await factory({ locateFile: name => path.join(directory, name) });
  c.FS.mkdir('/tables');
  for (const name of fs.readdirSync(path.join(directory, 'tables'))) {
    c.FS.writeFile('/tables/' + name, fs.readFileSync(path.join(directory, 'tables', name)));
  }
  const raw = {capi: c, charSize: () => c.ccall('lou_charSize', 'number', [], []), version: () => c.ccall('lou_version', 'string', [], [])};
  if (raw.version() !== lock.version || raw.charSize() !== 4) throw new Error('Engine runtime does not match its pin.');
  return require('../public/safe-engine.js')(raw);
}

module.exports = {loadEngine, verifyBundle};
