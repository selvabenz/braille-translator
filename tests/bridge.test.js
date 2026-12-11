import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createBridgeExporter,readBridgeRecords} from '../src/bridge-export.js';
function fixture() {
  const verse={text:'\\w abc|lemma="x"\\w*',display:{plain:'abc',notes:[{kind:'footnote',text:'note'}],styles:[],warnings:[]},alignment:{preserved:true}};
  const chapter={verses:{'1':verse,'2a':{...verse,text:'b',display:{...verse.display,plain:'b'}}},headings:{'1':[{text:'Heading'}]}};
  const saved=[];const bridge={chapterVerseData:async()=>structuredClone(chapter),chapterVerses:async()=>({verses:['1','2a']})};
  return {chapter,bridge,saved,options:{bridge,authorizeExport:async()=>({allowed:true}),saveDocument:async file=>{saved.push(file);return true;},translate:async request=>({braille:'⠁',output:'⠁',records:request.records.map(source=>({source,translation:{braille:'⠁'}}))})}};
}
test('reads Bridge parsed text and preserves body source, verse segments and metadata',async()=>{
  const f=fixture(),before=JSON.stringify(f.chapter);const records=await readBridgeRecords(f.bridge,{book:'GEN',chapters:['1']});
  assert.equal(records[0].text,'abc');assert.equal(records[1].reference.verse,'2a');
  assert.equal(records[0].metadata.notes[0].text,'note');assert.equal(records[0].metadata.headings[0].text,'Heading');
  assert.equal(JSON.stringify(f.chapter),before);
});
test('requires a real host gate and records explicit overrides',async()=>{
  const f=fixture();assert.throws(()=>createBridgeExporter({...f.options,authorizeExport:null}),/publication gate/);
  for(const permission of [{allowed:false},{allowed:true,overridden:true}]){
    const exporter=createBridgeExporter({...f.options,authorizeExport:async()=>permission});
    await assert.rejects(exporter.export({book:'GEN',chapters:['1']}),/gate|decision/);
  }
  assert.equal(f.saved.length,0);
});
test('exports a source-fingerprinted snapshot without editing the project',async()=>{
  const f=fixture();const result=await createBridgeExporter(f.options).export({book:'GEN',chapters:['1']});
  assert.equal(result.saved,true);const json=JSON.parse(f.saved[0].content);
  assert.match(json.provenance.sourceSha256,/^[a-f0-9]{64}$/);assert.equal(json.records[0].source.metadata.alignment.preserved,true);
});
test('source changes and parser warnings block export',async()=>{
  const f=fixture();const exporter=createBridgeExporter({...f.options,translate:async request=>{f.chapter.verses['1'].text='changed';return {output:'⠁',braille:'⠁'};}});
  await assert.rejects(exporter.export({book:'GEN',chapters:['1']}),/source changed/);assert.equal(f.saved.length,0);
  f.chapter.verses['1'].display.warnings=['unclosed marker'];
  await assert.rejects(readBridgeRecords(f.bridge,{book:'GEN',chapters:['1']}),/parser warnings/);
});
test('cancellation never invokes the output writer',async()=>{
  const f=fixture(),controller=new AbortController();controller.abort();
  await assert.rejects(createBridgeExporter(f.options).export({book:'GEN',chapters:['1'],signal:controller.signal}),{name:'AbortError'});
  assert.equal(f.saved.length,0);
});
