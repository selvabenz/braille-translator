import './style.css';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import mammoth from 'mammoth/mammoth.browser';
import { createTranslator } from './translator';

await import(/* @vite-ignore */ new URL('core.js', document.baseURI).href);
const core = window.BrailleCore;

const $ = id => document.getElementById(id);
const translate = createTranslator();
let result = null;
let generation = 0;
let importing = false;
for (const lang of core.languages) $('language').add(new Option(lang.name, lang.id));
function status(message, error = false) { $('status').textContent = message; $('status').classList.toggle('error', error); }
function invalidate() {
  generation++;
  result = null;
  $('output').value = '';
  for (const id of ['copy', 'txt', 'word']) $(id).disabled = true;
  $('count').textContent = `${$('source').value.length.toLocaleString()} / 20,000`;
  $('metadata').textContent = 'Powered by Liblouis';
  status('');
}
$('source').addEventListener('input', invalidate);
$('language').addEventListener('change', invalidate);
$('sample').onclick = () => { $('source').value = core.languages.find(x => x.id === $('language').value).sample; invalidate(); };
$('translate').onclick = async () => {
  if (importing) return;
  const revision = generation;
  $('translate').disabled = true;
  status('Translating on your device…');
  try {
    const next = await translate({ text: $('source').value, language: $('language').value });
    if (revision !== generation) return;
    result = next;
    $('output').value = next.braille;
    $('metadata').textContent = `Liblouis ${next.engine} · ${next.table}`;
    for (const id of ['copy', 'txt', 'word']) $(id).disabled = false;
    status('Translation ready. Review the Braille before publishing.');
  } catch (error) { if (revision === generation) status(error.message, true); }
  finally { $('translate').disabled = importing; }
};
function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText(result.braille); status('Braille copied.'); }
  catch { status('Clipboard unavailable. Select the output and copy it manually.', true); }
};
$('txt').onclick = () => download(new Blob([result.braille], { type: 'text/plain;charset=utf-8' }), `braille-${result.language}.txt`);
$('word').onclick = async () => {
  if (!result) return;
  const snapshot = result;
  try {
    const doc = new Document({ creator: 'Braille Translator', title: 'Braille translation', sections: [{ children:
      snapshot.braille.split('\n').map(text => new Paragraph({ children: [new TextRun({ text, font: 'Segoe UI Symbol', size: 28 })], spacing: { after: 120 } }))
    }] });
    download(await Packer.toBlob(doc), `braille-${snapshot.language}.docx`);
    status('Word document exported. A font with Unicode Braille support is required.');
  } catch (error) { status(`Word export failed: ${error.message}`, true); }
};
$('file').onchange = async event => {
  const file = event.target.files[0]; if (!file) return;
  invalidate();
  const revision = generation;
  importing = true; $('translate').disabled = true;
  try {
    if (file.size > 5 * 1024 * 1024) throw new Error('Choose a file smaller than 5 MB.');
    const ext = file.name.toLowerCase().split('.').pop();
    if (!['docx', 'txt'].includes(ext)) throw new Error('Choose a .docx or .txt file.');
    const text = ext === 'docx' ? (await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value : await file.text();
    if (text.length > 20000) throw new Error('This file exceeds 20,000 characters. Import a shorter passage.');
    if (revision !== generation) return;
    $('source').value = text; invalidate();
    status('Text imported. Formatting, headers, and images are not preserved.');
  } catch (error) { if (revision === generation) status(error.message, true); }
  finally { importing = false; $('translate').disabled = false; event.target.value = ''; }
};
for (const id of ['translate', 'sample', 'file']) $(id).disabled = false;
invalidate();
