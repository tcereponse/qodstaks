import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@gateway': path.resolve(__dirname, './src/gateway'),
      '@transmission': path.resolve(__dirname, './src/transmission'),
      '@substation': path.resolve(__dirname, './src/substation'),
      '@microgrid': path.resolve(__dirname, './src/microgrid'),
      '@enduser': path.resolve(__dirname, './src/enduser')
    }
  },
  server: {
    port: 5173,
    open: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          ui: ['@nextui-org/react', 'framer-motion'],
          state: ['zustand']
        }
      }
    }
  }
});