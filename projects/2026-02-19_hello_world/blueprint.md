# BLUEPRINT - Hello Tiger Road Landing Page

## 1. VISION & STRATEGIC POSITIONING

**Mission:** Créer une page d'accueil "Hello Tiger Road" qui combine élégance technique et impact visuel immédiat, démontrant l'excellence d'Antigravity Studio dans la création d'interfaces web minimalistes mais puissantes.

**Positionnement Compétitif:**
- **Performance Absolue:** Chargement < 100ms, zéro dépendance externe
- **Élégance Technique:** Code vanilla pur, architecture Pentagon appliquée même pour un projet simple
- **Expérience Immersive:** Animations fluides, interactions tactiles, design responsive
- **Maintenabilité:** Structure d'entreprise appliquée à un projet simple

**Why This Matters:** Démontrer que même les projets les plus simples peuvent bénéficier d'une architecture rigoureuse et d'une exécution professionnelle.

## 2. CORE TECHNICAL OBJECTIVES

### Functional Requirements:
1. **Page d'accueil immersive** avec message "Hello Tiger Road"
2. **Système d'animations** progressives au scroll
3. **Interactions tactiles** sur éléments clés
4. **Mode sombre/clair** avec persistance locale
5. **Responsive design** mobile-first (320px → 4K)
6. **Performance monitoring** intégré
7. **Système de logging** client-side

### Non-Functional Requirements:
- **Latency:** < 100ms FCP (First Contentful Paint)
- **Taille Bundle:** < 50KB total (HTML+CSS+JS)
- **Compatibilité:** Chrome 90+, Firefox 88+, Safari 14+
- **Accessibilité:** WCAG 2.1 AA
- **SEO:** 100/100 Lighthouse
- **Maintenance:** Documentation inline exhaustive

## 3. PENTAGON ARCHITECTURE (5-Level Distributed System)

### Level 1: Central Controller (Gateway)
**Rôle:** Point d'entrée unique, orchestration globale
- `index.html` - Point d'entrée HTML5
- `manifest.json` - PWA configuration
- `robots.txt` - SEO directives
- `sitemap.xml` - Structure sitemap

### Level 2: Transmission Network (Events)
**Rôle:** Gestion des flux événementiels
- `src/transmission/EventBus.js` - Bus d'événements centralisé
- `src/transmission/ScrollManager.js` - Gestionnaire de scroll
- `src/transmission/ResizeObserver.js` - Observer responsive
- `src/transmission/IntersectionManager.js` - Intersection Observer

### Level 3: Substation (Business Logic)
**Rôle:** Logique métier et transformations
- `src/substation/ThemeManager.js` - Gestion thème sombre/clair
- `src/substation/AnimationEngine.js` - Moteur d'animations
- `src/substation/PerformanceMonitor.js` - Monitoring perf
- `src/substation/AccessibilityEnforcer.js` - Contrôle accessibilité

### Level 4: Microgrid (Data Layer)
**Rôle:** Gestion état et données locales
- `src/microgrid/StateManager.js` - Gestionnaire d'état
- `src/microgrid/LocalStorage.js` - Persistance locale
- `src/microgrid/SessionManager.js` - Gestion session
- `src/microgrid/CacheManager.js` - Cache mémoire

### Level 5: EndUser (UI Components)
**Rôle:** Composants d'interface utilisateur
- `src/enduser/HeroSection.js` - Section héroïque
- `src/enduser/Navigation.js` - Navigation principale
- `src/enduser/Footer.js` - Pied de page
- `src/enduser/ThemeToggle.js` - Bouton thème

## 4. DATA MODELS (Entity Modeling)

### Model: ApplicationState
```typescript
interface ApplicationState {
  // Core State
  theme: 'light' | 'dark';
  language: 'fr' | 'en';
  lastVisit: ISO8601String;
  
  // UI State
  scrollPosition: number; // 0-100%
  activeSection: string; // ID de section active
  animationsEnabled: boolean;
  
  // Performance Metrics
  performance: {
    fcp: number; // First Contentful Paint (ms)
    lcp: number; // Largest Contentful Paint (ms)
    cls: number; // Cumulative Layout Shift
    fid: number; // First Input Delay (ms)
  };
  
  // User Preferences
  preferences: {
    reducedMotion: boolean;
    highContrast: boolean;
    fontSize: 'small' | 'medium' | 'large';
  };
}
```

### Model: AnimationConfig
```typescript
interface AnimationConfig {
  id: string;
  trigger: 'scroll' | 'hover' | 'click' | 'load';
  element: string; // CSS selector
  type: 'fade' | 'slide' | 'scale' | 'rotate';
  duration: number; // ms
  delay: number; // ms
  easing: 'linear' | 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out';
  threshold: number; // 0-1 for scroll triggers
}
```

### Model: PerformanceLog
```typescript
interface PerformanceLog {
  timestamp: ISO8601String;
  metric: 'fcp' | 'lcp' | 'cls' | 'fid' | 'tti';
  value: number;
  unit: 'ms' | 'score';
  context: {
    device: string;
    connection: 'slow-2g' | '2g' | '3g' | '4g' | 'wifi';
    memory: number; // MB available
  };
}
```

## 5. TECH STACK SELECTION

**Stack Chosen:** `vanilla-web` (HTML/CSS/JS)

**Justification:**
1. **Performance Maximale:** Zéro overhead de framework, bundle minimal
2. **Contrôle Total:** Accès direct aux APIs navigateur
3. **Maintenance Prédictive:** Pas de breaking changes de framework
4. **Portabilité:** Fonctionne partout sans build step
5. **PWA Native:** Support natif des Progressive Web Apps

**Stack Configuration:**
```json
{
  "stack": "vanilla-web",
  "architecture": "complexArch",
  "structure": {
    "index.html": "Entry point avec metadata optimisée",
    "assets/": {
      "css/": "Styles modularisés",
      "js/": "JavaScript organisé par Pentagon",
      "img/": "Images optimisées (WebP + fallback)",
      "fonts/": "Polices locales (woff2)"
    },
    "src/": {
      "transmission/": "Event system",
      "substation/": "Business logic",
      "microgrid/": "Data layer",
      "enduser/": "UI components"
    },
    ".prettierrc": "Formatting rules",
    ".eslintrc.js": "Linting rules"
  }
}
```

## 6. AGENT CORE COMPETENCIES (MCP Skills Required)

### Primary Skills:
1. **`project-development`** - Structure complète du projet, pipeline de développement, estimation des coûts
2. **`frontend-design`** - Design system, UI/UX, responsive layouts
3. **`ui-ux-pro-max`** - Animations avancées, micro-interactions, design patterns
4. **`web-design-guidelines`** - Accessibilité, SEO, performance web

### Specialized Sub-skills:
- **Performance Optimization:** Bundle splitting, lazy loading, critical CSS
- **Animation Engineering:** Web Animations API, CSS transitions, requestAnimationFrame
- **State Management:** Event-driven architecture, reactive patterns
- **Build Tooling:** Minification, compression, image optimization

### Quality Gates:
- ✅ **Zéro TODO:** Tous les fichiers sont complets et fonctionnels
- ✅ **Auto-Cohérence:** Toutes les dépendances sont résolues
- ✅ **Windows Compliance:** Toutes les commandes en PowerShell
- ✅ **Performance Budget:** < 50KB total, < 100ms FCP
- ✅ **Accessibilité:** 100% WCAG 2.1 AA compliant

---

**NEXT STEP:** Exécution du blueprint avec création des fichiers selon l'architecture Pentagon. Commande PowerShell prête pour création de la structure de dossiers et fichiers.

```powershell
# Structure de base Pentagon
New-Item -ItemType Directory -Force -Path "hello-tiger-road"
Set-Location "hello-tiger-road"
New-Item -ItemType Directory -Force -Path "assets"
New-Item -ItemType Directory -Force -Path "assets/css"
New-Item -ItemType Directory -Force -Path "assets/js"
New-Item -ItemType Directory -Force -Path "assets/img"
New-Item -ItemType Directory -Force -Path "assets/fonts"
New-Item -ItemType Directory -Force -Path "src"
New-Item -ItemType Directory -Force -Path "src/transmission"
New-Item -ItemType Directory -Force -Path "src/substation"
New-Item -ItemType Directory -Force -Path "src/microgrid"
New-Item -ItemType Directory -Force -Path "src/enduser"
```

**READY FOR IMPLEMENTATION:** Le blueprint est complet et validé. Tous les composants sont définis avec leurs responsabilités et interfaces. La structure Pentagon garantit la scalabilité même pour ce projet simple.