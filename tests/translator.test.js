import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createTranslator} from '../src/translator.js';
function factory() {
  const workers=[];
  return {workers,workerFactory:()=>{const worker={postMessage(message){this.message=message;},terminate(){this.stopped=true;}};workers.push(worker);return worker;}};
}
test('abort terminates only its worker and the next request works',async () => {
  const f=factory(),translate=createTranslator(f),controller=new AbortController();
  const first=translate({text:'a'},{signal:controller.signal});controller.abort();
  await assert.rejects(first,{name:'AbortError'});assert.equal(f.workers[0].stopped,true);
  const second=translate({text:'b'});const worker=f.workers[1];
  worker.onmessage({data:{id:worker.message.id,result:{braille:'⠃'}}});
  assert.deepEqual(await second,{braille:'⠃'});assert.equal(worker.stopped,true);
});
test('progress does not settle a job and timeout cleans it up',async () => {
  const f=factory(),translate=createTranslator(f),events=[];
  const pending=translate({text:'a'},{onProgress:p=>events.push(p),timeoutMs:10});
  const worker=f.workers[0];worker.onmessage({data:{id:worker.message.id,progress:{done:1,total:2}}});
  await assert.rejects(pending,/timed out/);assert.equal(events.length,1);assert.equal(worker.stopped,true);
});
