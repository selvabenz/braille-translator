(function (root) {
  // The legacy Easy API sizes buffers in bytes but passes lengths as characters.
  // Call the C API with explicit character counts and check full consumption.
  function safeEngine(engine) {
    const c = engine.capi;
    return {
      version: () => engine.version(),
      translateString(tables, text) {
        const width = engine.charSize();
        if (width !== 2) throw new Error('This adapter requires the pinned UTF-16 engine.');
        const capacity = text.length * 16 + 256;
        const input = c._malloc((text.length + 1) * width);
        const output = c._malloc(capacity * width);
        const inputLength = c._malloc(4), outputLength = c._malloc(4);
        try {
          c.stringToUTF16(text, input, (text.length + 1) * width);
          c.setValue(inputLength, text.length, 'i32');
          c.setValue(outputLength, capacity, 'i32');
          const success = c.ccall('lou_translateString', 'number', ['string','number','number','number','number','number','number','number'], [tables,input,inputLength,output,outputLength,0,0,0]);
          if (!success) throw new Error('The selected translation table could not be loaded.');
          if (c.getValue(inputLength, 'i32') !== text.length) throw new Error('Translation stopped before the end of the input.');
          const count = c.getValue(outputLength, 'i32');
          if (count < 0 || count >= capacity) throw new Error('Translation exceeded its output buffer.');
          let result = '';
          for (let i = 0; i < count; i++) result += String.fromCharCode(c.HEAPU16[(output >> 1) + i]);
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
