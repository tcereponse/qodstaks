# DEV_GUIDE.md - Guide d'Implémentation Technique Avancée

## 1. SETUP & INITIALISATION

### Prérequis
```bash
# Vérifier les versions requises
node --version  # >= 18.0.0
git --version   # >= 2.25.0
```

### Installation & Lancement
```bash
# 1. Cloner le projet
git clone <repository-url>
cd page_

# 2. Structure initiale (déjà configurée)
# index.html, style.css, script.js sont présents à la racine

# 3. Servir localement (optionnel - plusieurs méthodes)
# Méthode 1: Python (simple)
python3 -m http.server 8000

# Méthode 2: Node.js avec serve
npx serve .

# 4. Ouvrir dans le navigateur
# http://localhost:8000
```

### Variables d'Environnement
Aucune variable d'environnement requise pour ce projet vanilla web statique.

### Structure Canonique Validée
```
page_/
├── index.html          # Niveau 5 - EndUser (UI)
├── style.css           # Niveau 4 - Microgrid (Style/Données)
├── script.js           # Niveau 3 - Substation (Logique)
└── DEV_GUIDE.md        # Documentation technique
```

## 2. STANDARDS DE CODE & CONVENTIONS

### HTML (index.html)
```html
<!-- BON - Structure sémantique et accessible -->
<header class="page-header" role="banner">
  <nav class="main-nav" aria-label="Navigation principale">
    <a href="/" class="logo-link">
      <img src="logo.svg" alt="Tiger IA - Retour à l'accueil" width="120" height="40">
    </a>
  </nav>
</header>

<main id="main-content" class="page-main">
  <section class="hero-section" aria-labelledby="hero-heading">
    <h1 id="hero-heading" class="hero-heading">L'Intelligence au Service de la Précision</h1>
    <p class="hero-subtext">Solutions IA sur mesure pour votre entreprise</p>
  </section>
</main>

<!-- MAUVAIS - Structure non-sémantique -->
<div class="header">
  <div class="nav">
    <div class="logo"></div>
  </div>
</div>
```

### CSS (style.css)
```css
/* BON - Utilisation des variables CSS et BEM-like */
:root {
  --color-primary: #ff6b35;    /* Orange Tigre */
  --color-secondary: #1a1a2e;  /* Bleu Nuit */
  --color-accent: #f8f9fa;     /* Blanc Cassé */
  --spacing-unit: 1rem;
  --transition-base: 0.3s ease;
}

.tiger-hero {
  position: relative;
  padding: calc(var(--spacing-unit) * 4);
  background: linear-gradient(135deg, var(--color-secondary), #16213e);
}

.tiger-hero__heading {
  font-size: clamp(2rem, 5vw, 3.5rem);
  color: var(--color-accent);
  margin-bottom: calc(var(--spacing-unit) * 1.5);
}

.tiger-hero__heading--highlight {
  color: var(--color-primary);
}

/* MAUVAIS - Styles inline et spécificité excessive */
div.hero h1.title.main.big.orange {
  color: #ff6b35 !important;
  font-size: 48px;
}
```

### JavaScript (script.js)
```javascript
// BON - Module pattern avec IIFE pour éviter la pollution globale
(function() {
  'use strict';
  
  const TigerApp = {
    // Configuration
    config: {
      animationDuration: 300,
      breakpoints: {
        mobile: 768,
        tablet: 1024,
        desktop: 1200
      }
    },
    
    // Initialisation
    init() {
      this.setupEventListeners();
      this.handleResponsiveBehavior();
      this.animateHeroOnLoad();
    },
    
    // Gestionnaires d'événements
    setupEventListeners() {
      const navToggle = document.querySelector('[data-nav-toggle]');
      if (navToggle) {
        navToggle.addEventListener('click', this.handleNavToggle.bind(this));
      }
      
      // Gestion du scroll avec debounce
      window.addEventListener('scroll', this.debounce(this.handleScroll, 100));
    },
    
    // Debounce pour optimiser les performances
    debounce(func, wait) {
      let timeout;
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout);
          func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
      };
    },
    
    // Autres méthodes...
  };
  
  // Initialiser quand le DOM est prêt
  document.addEventListener('DOMContentLoaded', () => TigerApp.init());
})();

// MAUVAIS - Variables globales et code non structuré
var clicked = false;
function doSomething() {
  // code spaghetti
}
```

### Règles de Nommage
- **Variables/Fonctions** : `camelCase` (JavaScript), `kebab-case` (CSS classes)
- **Constantes** : `UPPER_SNAKE_CASE`
- **Fichiers** : `kebab-case.ext`
- **IDs HTML** : `kebab-case`
- **Classes CSS** : BEM-like convention `.block__element--modifier`

## 3. PATTERNS ARCHITECTURAUX & EXTENSIBILITÉ

### Ajouter une Nouvelle Section à la Page
```html
<!-- 1. Ajouter dans index.html -->
<section class="features-section" aria-labelledby="features-heading">
  <div class="container">
    <h2 id="features-heading" class="section-heading">Nos Atouts</h2>
    <div class="features-grid">
      <!-- Contenu dynamique chargé via JS si nécessaire -->
    </div>
  </div>
</section>
```

```css
/* 2. Ajouter les styles dans style.css */
.features-section {
  padding: var(--spacing-section);
  background: var(--color-bg-alt);
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--spacing-unit);
  margin-top: calc(var(--spacing-unit) * 3);
}

.feature-card {
  padding: calc(var(--spacing-unit) * 2);
  border-radius: var(--border-radius);
  background: white;
  transition: transform var(--transition-base);
}

.feature-card:hover {
  transform: translateY(-4px);
}
```

```javascript
// 3. Ajouter la logique dans script.js
TigerApp.features = {
  loadFeatures() {
    const featuresData = [
      {
        icon: '⚡',
        title: 'Performance Maximale',
        description: 'Algorithmes optimisés pour une exécution rapide'
      },
      // ... autres features
    ];
    
    this.renderFeatures(featuresData);
  },
  
  renderFeatures(data) {
    const container = document.querySelector('.features-grid');
    if (!container) return;
    
    const featuresHTML = data.map(feature => `
      <article class="feature-card">
        <div class="feature-icon">${feature.icon}</div>
        <h3 class="feature-title">${feature.title}</h3>
        <p class="feature-description">${feature.description}</p>
      </article>
    `).join('');
    
    container.innerHTML = featuresHTML;
  }
};

// Initialiser dans TigerApp.init()
TigerApp.init = function() {
  // ... code existant
  this.features.loadFeatures();
};
```

### Pattern pour les Animations
```css
/* Animation CSS pure - Préférée quand possible */
@keyframes tigerStripe {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

.tiger-element {
  background: linear-gradient(90deg, var(--color-primary), var(--color-secondary));
  background-size: 200% 200%;
  animation: tigerStripe 3s ease infinite;
}

/* Animation déclenchée par JS */
.is-visible {
  opacity: 1;
  transform: translateY(0);
}

[data-animate] {
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 0.6s ease, transform 0.6s ease;
}
```

```javascript
// Gestionnaire d'animations scroll-triggered
TigerApp.animations = {
  observer: null,
  
  init() {
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            this.observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '50px'
      });
      
      document.querySelectorAll('[data-animate]').forEach(el => {
        this.observer.observe(el);
      });
    }
  }
};
```

## 4. UTILISATION DES COMPÉTENCES (SKILLS)

### Compétences Requises pour ce Projet

#### `frontend-design` & `ui-ux-pro-max`
```css
/* Exemple d'application des compétences design */
/* 1. Design System cohérent */
:root {
  /* Typographie échelonnée */
  --font-size-xs: 0.75rem;   /* 12px */
  --font-size-sm: 0.875rem;  /* 14px */
  --font-size-base: 1rem;    /* 16px */
  --font-size-lg: 1.125rem;  /* 18px */
  --font-size-xl: 1.25rem;   /* 20px */
  --font-size-2xl: 1.5rem;   /* 24px */
  
  /* Espacement systématique */
  --space-1: 0.25rem;  /* 4px */
  --space-2: 0.5rem;   /* 8px */
  --space-3: 0.75rem;  /* 12px */
  --space-4: 1rem;     /* 16px */
  --space-6: 1.5rem;   /* 24px */
  --space-8: 2rem;     /* 32px */
  
  /* Ombres cohérentes */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

/* 2. Accessibilité (contraste des couleurs) */
.primary-button {
  background-color: var(--color-primary);
  color: white; /* Contraste suffisant: #ff6b35 sur blanc */
  padding: var(--space-3) var(--space-6);
  border-radius: var(--border-radius);
}

/* 3. États interactifs clairs */
.primary-button:hover {
  background-color: color-mix(in srgb, var(--color-primary) 90%, black);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.primary-button:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.primary-button:active {
  transform: translateY(0);
}
```

#### `web-design-guidelines`
```html
<!-- 1. HTML sémantique et ARIA -->
<nav class="main-nav" role="navigation" aria-label="Principal">
  <ul class="nav-list">
    <li class="nav-item">
      <a href="#features" class="nav-link">Fonctionnalités</a>
    </li>
  </ul>
</nav>

<!-- 2. Performance - Images optimisées -->
<picture>
  <source srcset="tiger-illustration.avif" type="image/avif">
  <source srcset="tiger-illustration.webp" type="image/webp">
  <img 
    src="tiger-illustration.jpg" 
    alt="Illustration stylisée d'un tigre représentant la puissance de Tiger IA"
    width="800"
    height="450"
    loading="lazy"
    class="hero-image"
  >
</picture>

<!-- 3. Meta tags essentiels -->
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Tiger IA - Solutions d'intelligence artificielle sur mesure pour votre entreprise. Performance, précision, innovation.">
  <title>Tiger IA | L'Intelligence au Service de la Précision</title>
  <!-- Preload CSS critique -->
  <link rel="preload" href="style.css" as="style">
  <link rel="stylesheet" href="style.css">
</head>
```

#### `project-development`
```javascript
// 1. Structure modulaire même pour un petit projet
const TigerApp = (function() {
  'use strict';
  
  // Configuration centrale
  const CONFIG = {
    version: '1.0.0',
    env: 'production',
    features: {
      animations: true,
      analytics: false,
      serviceWorker: false
    }
  };
  
  // Modules
  const UI = { /* ... */ };
  const Animations = { /* ... */ };
  const Analytics = { /* ... */ };
  
  // API publique
  return {
    init() {
      console.log(`TigerApp v${CONFIG.version} initializing...`);
      
      // Initialisation conditionnelle basée sur la config
      if (CONFIG.features.animations) {
        Animations.init();
      }
      
      UI.init();
      
      // Vérification des TODO avant production
      this.auditCodeQuality();
    },
    
    auditCodeQuality() {
      // Vérifier les TODO restants
      const todos = this.findTodosInCode();
      if (todos.length > 0 && CONFIG.env === 'production') {
        console.warn(`⚠️  TODOs restants en production:`, todos);
      }
    },
    
    findTodosInCode() {
      // Implémentation simplifiée
      return [];
    }
  };
})();
```

## 5. DÉPLOIEMENT & CI/CD

### Préparation pour Production
```bash
# 1. Validation du code
# Vérifier la validité HTML
npx html-validate index.html

# Vérifier la qualité CSS
npx stylelint "**/*.css"

# Vérifier la qualité JS
npx eslint script.js

# 2. Optimisation des assets
# Optimiser les images (manuellement ou via script)
# Convertir en WebP/AVIF, réduire la taille

# 3. Minification (optionnel pour vanilla)
# npm install -g minify
# minify index.html > index.min.html
# minify style.css > style.min.css
# minify script.js > script.min.js
```

### Pipeline de Déploiement
```
# .github/workflows/deploy.yml (exemple pour GitHub Pages)
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Validate HTML
        run: |
          npm install -g html-validate
          html-validate index.html
          
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./
```

### Hébergement Recommandé
1. **GitHub Pages** (Gratuit, simple)
   ```bash
   # Push sur la branche `main` ou `gh-pages`
   git push origin main
   ```

2. **Netlify** (Gratuit, CDN global)
   ```bash
   # Installation CLI
   npm install -g netlify-cli
   
   # Déploiement
   netlify deploy --prod --dir=.
   ```

3. **Vercel** (Gratuit, performances optimales)
   ```bash
   # Installation CLI
   npm i -g vercel
   
   # Déploiement
   vercel --prod
   ```

### Checklist Pré-Production
- [ ] Validation HTML/W3C passée
- [ ] Tests responsive sur 3 viewports minimum
- [ ] Vérification des contrastes de couleurs (WCAG AA)
- [ ] Performance Lighthouse > 90
- [ ] Aucune erreur console
- [ ] Meta tags SEO complets
- [ ] Favicon et icônes configurés
- [ ] Analytics intégré (si requis)
- [ ] Backup du code avant déploiement

## 6. DÉPANNAGE & MAINTENANCE

### Problèmes Courants

#### CSS non appliqué
```html
<!-- Vérifier l'ordre de chargement -->
<head>
  <!-- MAUVAIS -->
  <script src="script.js"></script> <!-- Bloque le rendu -->
  <link rel="stylesheet" href="style.css">
  
  <!-- BON -->
  <link rel="stylesheet" href="style.css">
  <script src="script.js" defer></script