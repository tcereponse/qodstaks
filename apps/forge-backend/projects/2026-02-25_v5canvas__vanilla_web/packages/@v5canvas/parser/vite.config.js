import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'V5CanvasParser',
      fileName: (format) => `index.${format}.js`
    }
  }
});