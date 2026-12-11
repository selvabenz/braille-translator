import { defineConfig } from 'vite';
export default defineConfig({
  build: { target: 'es2022', rollupOptions: { input: {index:'index.html',word:'word.html','bridge-adapter':'integrations/bridge/adapter-entry.js'}, output:{entryFileNames:chunk=>chunk.name==='bridge-adapter'?'bridge/adapter.js':'assets/[name]-[hash].js'} } },
  optimizeDeps: { entries: ['index.html', 'word.html'] }
});
