import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@gateway': path.resolve(__dirname, './src/gateway'),
      '@transmission': path.resolve(__dirname, './src/transmission'),
      '@substation': path.resolve(__dirname, './src/substation'),
      '@microgrid': path.resolve(__dirname, './src/microgrid'),
      '@enduser': path.resolve(__dirname, './src/enduser'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
})