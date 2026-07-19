# Options de Déploiement

## Préparation au Déploiement

### 1. Build de Production
```bash
# Construire l'application pour la production
npm run build

# Prévisualiser le build
npm run preview
```

### 2. Optimisations de Build
```javascript
// vite.config.ts
export default defineConfig({
  build: {
    // Minification
    minify: 'terser',
    
    // Splitting de code
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          ui: ['./src/components/ui/']
        }
      }
    },
    
    // Génération de sourcemaps
    sourcemap: false, // true pour debug, false pour production
    
    // Taille des assets inline
    assetsInlineLimit: 4096, // 4kb
  }
})
```

### 3. Variables d'Environnement
```bash
# .env.production
VITE_API_URL=https://api.example.com
VITE_ENABLE_ANALYTICS=true
```

## Options de Déploiement

### 1. Netlify

#### Configuration
```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "16"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

#### Déploiement
```bash
# Installation de Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Déploiement
netlify deploy --prod
```

### 2. Vercel

#### Configuration
```json
// vercel.json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

#### Déploiement
```bash
# Installation de Vercel CLI
npm install -g vercel

# Login
vercel login

# Déploiement
vercel --prod
```

### 3. GitHub Pages

#### Configuration
```javascript
// vite.config.ts
export default defineConfig({
  base: '/nom-du-repo/', // Pour GitHub Pages
})
```

#### Déploiement
```bash
# Installation de gh-pages
npm install -D gh-pages

# Ajout du script dans package.json
# "deploy": "npm run build && gh-pages -d dist"

# Déploiement
npm run deploy
```

### 4. Firebase Hosting

#### Configuration
```json
// firebase.json
{
  "hosting": {
    "public": "dist",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(js|css)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      }
    ]
  }
}
```

#### Déploiement
```bash
# Installation de Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialisation
firebase init hosting

# Déploiement
firebase deploy --only hosting
```

### 5. AWS Amplify

#### Configuration
```yaml
# amplify.yml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm ci
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: dist
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
```

#### Déploiement
```bash
# Installation d'Amplify CLI
npm install -g @aws-amplify/cli

# Configuration
amplify configure

# Initialisation
amplify init

# Ajout du hosting
amplify add hosting

# Déploiement
amplify publish
```

## Optimisations pour la Production

### 1. Performance Web

#### Lazy Loading
```typescript
// src/App.tsx
import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

// Pages chargées normalement
import { HomePage } from '@/pages/Home';
import { LoginPage } from '@/pages/Login';

// Pages chargées en lazy loading
const DashboardPage = lazy(() => import('@/pages/Dashboard'));
const ProfilePage = lazy(() => import('@/pages/Profile'));
const SettingsPage = lazy(() => import('@/pages/Settings'));

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};
```

#### Optimisation des Images
```typescript
// src/components/ui/Image.tsx
import React from 'react';

interface ImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export const Image: React.FC<ImageProps> = ({
  src,
  alt,
  width,
  height,
  className = '',
  loading = 'lazy'
}) => {
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      className={className}
    />
  );
};
```

### 2. SEO

#### Helmet pour Meta Tags
```typescript
// src/components/SEO.tsx
import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  ogUrl?: string;
}

export const SEO: React.FC<SEOProps> = ({
  title,
  description = 'Description par défaut de l'application',
  keywords = 'react, typescript, vite',
  ogImage = '/og-image.jpg',
  ogUrl
}) => {
  const siteUrl = import.meta.env.VITE_SITE_URL || 'https://example.com';
  const fullUrl = ogUrl ? `${siteUrl}${ogUrl}` : siteUrl;
  
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={`${siteUrl}${ogImage}`} />
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={fullUrl} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${siteUrl}${ogImage}`} />
      
      <link rel="canonical" href={fullUrl} />
    </Helmet>
  );
};
```

### 3. Analytics

#### Google Analytics
```typescript
// src/services/analytics.ts
export const initAnalytics = () => {
  if (import.meta.env.PROD && import.meta.env.VITE_GA_ID) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${import.meta.env.VITE_GA_ID}`;
    document.head.appendChild(script);
    
    window.dataLayer = window.dataLayer || [];
    function gtag(...args: any[]) {
      window.dataLayer.push(args);
    }
    gtag('js', new Date());
    gtag('config', import.meta.env.VITE_GA_ID);
  }
};

export const trackEvent = (category: string, action: string, label?: string, value?: number) => {
  if (window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value
    });
  }
};
```

### 4. Sécurité

#### Headers de Sécurité
```javascript
// Pour Netlify (_headers)
/*
  X-Frame-Options: DENY
  X-XSS-Protection: 1; mode=block
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: default-src 'self'; script-src 'self' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://www.google-analytics.com; connect-src 'self' https://www.google-analytics.com;
*/
```

#### Sanitization des Entrées
```typescript
// src/utils/sanitize.ts
import DOMPurify from 'dompurify';

export const sanitizeHtml = (html: string): string => {
  return DOMPurify.sanitize(html);
};

export const sanitizeInput = (input: string): string => {
  return input.trim().replace(/[<>]/g, '');
};
```
