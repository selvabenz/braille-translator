import {createTranslator} from '../../src/translator';
import {createBridgeExporter} from '../../src/bridge-export';
import {Document,Packer,Paragraph,TextRun} from 'docx';
export async function loadBrailleRuntime() {
  const root=new URL('../',import.meta.url);
  for(const name of ['core.js','publication.js'])await import(/* @vite-ignore */ new URL(name,root).href);
  const response=await fetch(new URL('vendor/brf-map.json',root));
  if(!response.ok)throw new Error('Bridge Braille display map is unavailable.');
  const brfMap=await response.json();
  const translate=createTranslator({workerFactory:()=>new Worker(new URL('translator-worker.js',root))});
  return {translate,publication:globalThis.BraillePublication,brfMap,profiles:globalThis.BrailleCore.languages,renderWord:async result=>{
    const paragraphs=result.records.flatMap(record=>[
      new Paragraph({children:[new TextRun({text:`${record.source.reference.book} ${record.source.reference.chapter}:${record.source.reference.verse}`,bold:true})]}),
      ...record.translation.braille.split('\n').map(text=>new Paragraph({children:[new TextRun({text,font:'Segoe UI Symbol',size:28})]}))
    ]);
    return new Uint8Array(await Packer.toArrayBuffer(new Document({sections:[{children:paragraphs}]})));
  }};
}
export async function loadBridgeBraille(host) {
  const runtime=await loadBrailleRuntime();
  return {...createBridgeExporter({...host,...runtime}),profiles:runtime.profiles};
}
