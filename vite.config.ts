import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    forwardConsole: false,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    // Dil kabukları kendi çeviri parçasını önceden yükler (tools/build-language-homes.mjs).
    manifest: true,
    rolldownOptions: {
      input: {
        index: fileURLToPath(new URL('./index.html', import.meta.url)),
        // Güncellemeler sayfasının yorum ve oy betiği; tools/build.py sayfaya sabit adıyla (/assets/gelisim.js) bağlar.
        gelisim: fileURLToPath(new URL('./src/gelisim/gelisim.ts', import.meta.url)),
      },
      output: {
        entryFileNames: (chunk) => (chunk.name === 'gelisim' ? 'assets/gelisim.js' : 'assets/[name]-[hash].js'),
      },
    },
  },
});
