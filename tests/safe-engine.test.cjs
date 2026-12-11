const {test}=require('node:test'),assert=require('node:assert/strict');
const safeEngine=require('../public/safe-engine.js');
function runtime(width,{partial=false}={}){
  const buffer=new ArrayBuffer(65536),freed=[];let pointer=8;
  const c={HEAPU16:new Uint16Array(buffer),HEAPU32:new Uint32Array(buffer),_malloc:bytes=>{const p=pointer;pointer+=Math.ceil(bytes/8)*8;return p;},_free:p=>freed.push(p),setValue:(p,v)=>new DataView(buffer).setInt32(p,v,true),getValue:p=>new DataView(buffer).getInt32(p,true),ccall:(name,type,args,values)=>{
    const [,input,length,output,outLength]=values,heap=width===2?c.HEAPU16:c.HEAPU32;
    const count=c.getValue(length);heap.set(heap.slice(input/width,input/width+count),output/width);c.setValue(outLength,count);
    if(partial)c.setValue(length,count-1);return 1;
  }};
  return {engine:safeEngine({capi:c,charSize:()=>width,version:()=> 'test'}),freed};
}
test('modern 32-bit engine adapter counts code points, not UTF-16 units',()=>{
  const f=runtime(4);assert.equal(f.engine.translateString('table','A😀B'),'A😀B');assert.equal(f.freed.length,4);
});
test('legacy 16-bit engine adapter retains UTF-16 code units',()=>{
  const f=runtime(2);assert.equal(f.engine.translateString('table','A😀B'),'A😀B');assert.equal(f.freed.length,4);
});
test('incomplete consumption is rejected and all buffers are freed',()=>{
  const f=runtime(4,{partial:true});assert.throws(()=>f.engine.translateString('table','abc'),/before the end/);assert.equal(f.freed.length,4);
});
