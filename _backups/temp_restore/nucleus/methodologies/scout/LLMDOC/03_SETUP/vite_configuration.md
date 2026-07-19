# Configuration Vite

## vite.config.ts
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  
  // Résolution des chemins
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@types': path.resolve(__dirname, './src/types'),
      '@styles': path.resolve(__dirname, './src/styles'),
    },
  },
  
  // Configuration du serveur de développement
  server: {
    port: 3000,
    open: true,
    host: true,
  },
  
  // Configuration du build
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
        },
      },
    },
  },
  
  // Configuration des tests
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
  
  // Variables d'environnement
  define: {
    __DEV__: JSON.stringify(process.env.NODE_ENV === 'development'),
  },
})
```

## Configuration Avancée

### Optimisation des Images
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    // Plugin pour l'optimisation des images
    {
      name: 'image-optimization',
      generateBundle(options, bundle) {
        // Logique d'optimisation des images
      }
    }
  ],
  
  // Configuration des assets
  assetsInclude: ['**/*.glb', '**/*.gltf'],
  
  // Configuration CSS
  css: {
    modules: {
      localsConvention: 'camelCase',
    },
    preprocessorOptions: {
      scss: {
        additionalData: `@import "src/styles/variables.scss";`
      }
    }
  },
})
```

### Configuration Proxy pour API
```typescript
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^/api/, '')
      }
    }
  }
})
```

### Optimisation pour Production
```typescript
export default defineConfig(({ command, mode }) => {
  const config = {
    plugins: [react()],
    
    build: {
      // Minification
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: mode === 'production',
          drop_debugger: mode === 'production',
        },
      },
      
      // Optimisation des chunks
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('react')) {
                return 'react-vendor';
              }
              return 'vendor';
            }
          },
        },
      },
      
      // Configuration des assets
      assetsDir: 'assets',
      assetsInlineLimit: 4096, // 4kb
    },
  };
  
  return config;
});
```
