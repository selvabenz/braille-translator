// Bridge-facing integration logic. It only reads parsed verses and writes a new
// export through explicit host callbacks; it never edits Scripture or alignment.
function stable(value) {
  if (Array.isArray(value)) return '[' + value.map(stable).join(',') + ']';
  if (value && typeof value === 'object') return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + stable(value[key])).join(',') + '}';
  return JSON.stringify(value);
}
async function digest(value) {
  const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(stable(value)));
  return [...new Uint8Array(buffer)].map(byte => byte.toString(16).padStart(2,'0')).join('');
}
function cancelled(signal) { if (signal?.aborted) throw new DOMException('Export cancelled.','AbortError'); }
export async function readBridgeRecords(bridge, {book, chapters}, signal) {
  if (typeof book !== 'string' || !book || !Array.isArray(chapters) || !chapters.length || new Set(chapters.map(String)).size !== chapters.length) throw new Error('Select a book and distinct chapters to export.');
  const records = [];
  for (const chapter of chapters) {
    cancelled(signal);
    const data = await bridge.chapterVerseData(String(chapter));
    const order = await bridge.chapterVerses(String(chapter));
    if (!Array.isArray(order.verses)) throw new Error('Bridge did not return the verse order.');
    for (const verse of order.verses) {
      const item = data.verses[String(verse)];
      if (!item?.display || typeof item.display.plain !== 'string') throw new Error(`Bridge's parsed plain text is unavailable at ${book} ${chapter}:${verse}. Raw USFM is never translated.`);
      if (item.display.warnings?.length) throw new Error(`Resolve Bridge parser warnings at ${book} ${chapter}:${verse} before Braille export.`);
      records.push({id:`${book}.${chapter}.${verse}`,reference:{book,chapter:String(chapter),verse:String(verse)},text:item.display.plain,
        metadata:{rawVerse:item.text,notes:structuredClone(item.display.notes || []),styles:structuredClone(item.display.styles || []),alignment:structuredClone(item.alignment),headings:structuredClone(data.headings?.[String(verse)] || [])}});
    }
  }
  return records;
}
export function createBridgeExporter({bridge,translate,authorizeExport,saveDocument,publication,brfMap,renderWord}) {
  if (typeof authorizeExport !== 'function' || typeof saveDocument !== 'function') throw new Error('Bridge must supply its publication gate and explicit export-save callback.');
  return {
    async export({book,chapters,language='en',format='json',layout={},signal,onProgress}) {
      if (!['json','txt','brf','pef','docx'].includes(format)) throw new Error('Choose JSON, text, Word, BRF or PEF.');
      if(!Array.isArray(chapters)||!chapters.length)throw new Error('Select chapters to export.');
      cancelled(signal);
      const authorization = await authorizeExport({book,chapters:chapters.map(String),format,kind:'braille'});
      if (authorization?.allowed !== true) throw new Error('Bridge publication gate did not authorize this export.');
      if (authorization.overridden && !authorization.recordId) throw new Error('A publication-gate override must have a recorded decision ID.');
      const records = await readBridgeRecords(bridge,{book,chapters},signal),fingerprint = await digest(records);
      const result = await translate({records,language},{document:true,signal,onProgress});
      cancelled(signal);
      if (await digest(await readBridgeRecords(bridge,{book,chapters},signal)) !== fingerprint) throw new Error('The source changed during translation. Export again from the current project.');
      const exportResult = {...result,provenance:{book,chapters:chapters.map(String),sourceSha256:fingerprint,publicationGate:structuredClone(authorization),notesPolicy:'Only body text is translated. Notes, styles, raw verses, headings and alignment are retained in the structured JSON source/export or companion.'}};
      let content,mediaType;
      if (format === 'json') { content=JSON.stringify(exportResult,null,2);mediaType='application/json'; }
      else if (format === 'txt') {content=result.output ?? result.braille;mediaType='text/plain;charset=utf-8';}
      else if (format === 'docx') {
        if (!renderWord) throw new Error('Word renderer is not installed in this Bridge bundle.');
        content=await renderWord(exportResult);mediaType='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      } else {
        if (!publication) throw new Error('Publication layout module is unavailable.');
        const pages=publication.paginate(result.braille,layout);
        content=format==='brf'?publication.brf(pages,brfMap):publication.pef(pages,{title:`${book} Braille export`,language,description:`Source SHA-256 ${fingerprint}; independent validation pending.`});
        mediaType=format==='brf'?'text/plain':'application/x-pef+xml';
      }
      cancelled(signal);
      const companions=format==='json'?[]:[{suggestedName:`${book}-braille.source.json`,content:JSON.stringify(exportResult,null,2),mediaType:'application/json'}];
      const saved = await saveDocument({suggestedName:`${book}-braille.${format}`,content,mediaType,companions,provenance:exportResult.provenance});
      if(format!=='json'&&saved&&!(saved.saved===true&&saved.companionsSaved===true))throw new Error('The host must save the structured source/reference companion alongside this export.');
      return {saved:typeof saved==='object'?saved?.saved===true:!!saved,provenance:exportResult.provenance,records:result.records?.length ?? records.length};
    }
  };
}
