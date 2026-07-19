import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'V5CanvasCore',
      fileName: (format) => `index.${format}.js`
    },
    rollupOptions: {
      external: ['@v5canvas/parser'],
      output: {
        globals: {
          '@v5canvas/parser': 'V5CanvasParser'
        }
      }
    }
  }
});