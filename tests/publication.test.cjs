const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { paginate, brf, pef } = require('../public/publication.js');
test('word wrapping and pagination preserve cells in order', () => {
  const source = Array(20).fill('⠁⠃⠉').join(' ');
  const layout = paginate(source, { cols: 8, rows: 4 });
  assert.equal(layout.pages.length, 3);
  assert.ok(layout.pages.every(page => page.length <= 4 && page.every(row => row.length <= 8)));
  assert.equal(layout.pages.flat().join(' '), source);
});
test('explicit page breaks and blank rows survive', () => {
  assert.deepEqual(paginate('⠁\n\n⠃\f⠉').pages, [['⠁','','⠃'],['⠉']]);
});
test('page numbers reserve a row at the specified starting number', () => {
  const layout = paginate('⠁\n⠃\n⠉\n⠙', { cols: 8, rows: 4, pageNumbers: true, firstPage: 12 });
  assert.equal(layout.pages.length, 2);
  assert.equal(layout.pages[0][3], '     ⠼⠁⠃');
  assert.equal(layout.pages[1][3], '     ⠼⠁⠉');
});
test('no silent cell splitting or eight-dot loss', () => {
  assert.throws(() => paginate('⠁'.repeat(9), {cols:8}), /exceeds/);
  assert.deepEqual(paginate('⠁'.repeat(9), {cols:8,overflow:'split'}).pages[0],['⠁'.repeat(8),'⠁']);
  for (const input of ['text','⡀']) assert.throws(() => paginate(input), /six-dot/);
  for (const opts of [{cols:0},{rows:3},{duplex:'false'}]) assert.throws(() => paginate('⠁',opts));
});
test('BRF uses the official upstream display mapping and form feeds', () => {
  const map = JSON.parse(fs.readFileSync('public/vendor/brf-map.json','utf8'));
  assert.equal(brf(paginate('⠁⠃⠉\n⠼⠁⠃⠉\f⠠⠓⠑⠇⠇⠕'),map), 'ABC\r\n#ABC\f,HELLO');
  const all = Array.from({length:64},(_,i)=>String.fromCharCode(0x2800+i)).join('');
  assert.equal(new Set(brf(paginate(all,{cols:80}),map)).size,64);
});
test('PEF has Braille-only rows and escapes metadata', () => {
  const result = pef(paginate('⠁ ⠃'),{title:'A & <B>',language:'ta'});
  assert.match(result,/<dc:title>A &amp; &lt;B&gt;<\/dc:title>/);
  assert.match(result,/<row>⠁⠀⠃<\/row>/);
  assert.match(result,/version="2008-1"/);
  assert.match(result,/duplex="false"/);
});
