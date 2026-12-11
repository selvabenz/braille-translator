(function (root) {
  // The legacy Easy API sizes buffers in bytes but passes lengths as characters.
  // Call the C API with explicit character counts and check full consumption.
  function safeEngine(engine) {
    const c = engine.capi;
    return {
      version: () => engine.version(),
      backTranslateString(tables,text) { return this.translateString(tables,text,true); },
      translateString(tables, text, backward = false) {
        const width = engine.charSize();
        if (![2,4].includes(width)) throw new Error('The engine must use 16-bit or 32-bit characters.');
        const characters = width === 2 ? text.split('').map(char=>char.charCodeAt(0)) : [...text].map(char=>char.codePointAt(0));
        const capacity = characters.length * 16 + 256;
        const input = c._malloc((characters.length + 1) * width);
        const output = c._malloc(capacity * width);
        const inputLength = c._malloc(4), outputLength = c._malloc(4);
        try {
          if (![input,output,inputLength,outputLength].every(pointer=>Number.isInteger(pointer)&&pointer>0)) throw new Error('The translation engine could not allocate its buffers.');
          function run(mode) {
            const heap = width === 2 ? c.HEAPU16 : c.HEAPU32;
            heap.set(characters,input / width);heap[input / width + characters.length] = 0;
            c.setValue(inputLength, characters.length, 'i32');
            c.setValue(outputLength, capacity, 'i32');
            const success = c.ccall(backward ? 'lou_backTranslateString' : 'lou_translateString', 'number', ['string','number','number','number','number','number','number','number'], [tables,input,inputLength,output,outputLength,0,0,mode]);
            if (!success) throw new Error('The selected translation table could not be loaded.');
            if (c.getValue(inputLength, 'i32') !== characters.length) throw new Error('Translation stopped before the end of the input.');
            const count = c.getValue(outputLength, 'i32');
            if (count < 0 || count >= capacity) throw new Error('Translation exceeded its output buffer.');
            let value = '';
            const outputHeap = width === 2 ? c.HEAPU16 : c.HEAPU32;
            for (let i = 0; i < count; i++) value += String.fromCodePoint(outputHeap[output / width + i]);
            return value;
          }
          const result = run(0);
          // noUndefined (128) drops unknown characters/dots. Never return that
          // potentially incomplete result: compare it with normal translation
          // and refuse differences, including Braille-encoded escape sequences.
          if (run(128) !== result) throw new Error('This text contains characters or Braille cells the selected table cannot translate.');
          return result;
        } finally {
          c._free(input); c._free(output); c._free(inputLength); c._free(outputLength);
        }
      }
    };
  }
  if (typeof module === 'object') module.exports = safeEngine;
  else root.safeEngine = safeEngine;
})(typeof self !== 'undefined' ? self : globalThis);
