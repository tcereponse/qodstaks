# DEV_GUIDE.md - Guide d'Implémentation Technique Avancé

**Projet:** Hello Tiger Road Landing Page  
**Architecture:** Pentagon (5-Level Distributed System)  
**Stack:** Vanilla Web (HTML5/CSS3/ES2022+)  
**Version:** 1.0.0  
**Dernière mise à jour:** $(date)

---

## 1. SETUP & INITIALISATION

### 1.1 Prérequis Système
```bash
# Vérification des versions requises
node --version  # >= 18.0.0
pnpm --version  # >= 8.0.0
git --version   # >= 2.30.0
```

### 1.2 Installation du Projet
```bash
# Clone du repository
git clone <repository-url>
cd hello-tiger-road

# Installation des dépendances
pnpm install

# Installation des outils de développement
pnpm add -D typescript @types/node eslint prettier

# Initialisation de la configuration TypeScript
npx tsc --init --strict --target ES2022 --module ESNext
```

### 1.3 Structure du Projet
```
hello-tiger-road/
├── index.html              # Level 1: Central Controller
├── manifest.json           # PWA Configuration
├── robots.txt             # SEO Directives
├── sitemap.xml            # Sitemap Structure
├── src/
│   ├── transmission/      # Level 2: Transmission Network
│   │   ├── EventBus.js
│   │   ├── ScrollManager.js
│   │   └── IntersectionManager.js
│   ├── substation/        # Level 3: Substation
│   │   ├── ThemeManager.js
│   │   ├── AnimationEngine.js
│   │   └── PerformanceMonitor.js
│   ├── microgrid/         # Level 4: Microgrid
│   │   ├── StateManager.js
│   │   ├── LocalStorage.js
│   │   └── CacheManager.js
│   └── enduser/           # Level 5: EndUser
│       ├── HeroSection.js
│       ├── Navigation.js
│       └── ThemeToggle.js
├── styles/
│   ├── base.css           # Variables CSS & Reset
│   ├── components.css     # Styles des composants
│   └── animations.css     # Keyframes & Transitions
├── assets/
│   ├── icons/             # SVG Icons
│   └── images/            # Optimized Images
└── tests/
    ├── unit/              # Tests unitaires
    └── integration/       # Tests d'intégration
```

### 1.4 Scripts Disponibles
```json
{
  "scripts": {
    "dev": "live-server --port=3000 --watch=src,styles,index.html",
    "build": "node scripts/build.js",
    "test": "node --experimental-vm-modules node_modules/jest/bin/jest.js",
    "lint": "eslint src/**/*.js",
    "format": "prettier --write src/**/*.js styles/**/*.css",
    "audit": "lighthouse http://localhost:3000 --output=json --output-path=./reports/lighthouse.json",
    "deploy": "node scripts/deploy.js"
  }
}
```

---

## 2. STANDARDS DE CODE & CONVENTIONS

### 2.1 TypeScript Strict Mode
```typescript
// tsconfig.json - Configuration stricte
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "target": "ES2022",
    "module": "ESNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "moduleResolution": "node",
    "allowJs": true,
    "checkJs": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

### 2.2 Conventions de Nommage

#### Fichiers & Répertoires
```
PascalCase/      # Répertoires principaux
  PascalCase.js  # Classes, Services, Managers
  camelCase.js   # Utilitaires, helpers
  kebab-case.js  # Composants UI spécifiques
```

#### Variables & Fonctions
```javascript
// CONSTANTES - UPPER_SNAKE_CASE
const MAX_RETRY_ATTEMPTS = 3;
const API_ENDPOINTS = Object.freeze({
  USER: '/api/user',
  CONFIG: '/api/config'
});

// Classes - PascalCase
class PerformanceMonitor {
  // Propriétés privées - #privateField
  #metrics = new Map();
  
  // Méthodes publiques - camelCase
  trackFirstContentfulPaint() {}
  
  // Méthodes privées - #privateMethod
  #calculateCLS() {}
}

// Fonctions utilitaires - camelCase
function debounce(callback, delay) {}

// Interfaces TypeScript - PascalCase avec préfixe I
interface IAnimationConfig {
  id: string;
  duration: number;
}

// Types utilitaires - suffixe Type
type ScrollDirectionType = 'up' | 'down' | 'none';
```

### 2.3 Documentation Inline
```javascript
/**
 * @class ThemeManager
 * @description Gestionnaire centralisé des thèmes light/dark
 * @implements {IThemeManager}
 * 
 * @example
 * const themeManager = new ThemeManager();
 * themeManager.toggleTheme();
 * 
 * @fires ThemeManager#themeChanged
 * @listens window#DOMContentLoaded
 */
class ThemeManager {
  /**
   * @constructor
   * @param {Object} options - Options de configuration
   * @param {string} options.defaultTheme - Thème par défaut ('light'|'dark')
   * @param {boolean} options.persist - Persistance dans localStorage
   */
  constructor(options = {}) {
    /** @private */
    this.currentTheme = options.defaultTheme || 'light';
    
    /** @private */
    this.persist = options.persist ?? true;
  }
  
  /**
   * Basculer entre les thèmes light et dark
   * @returns {string} Le nouveau thème activé
   * 
   * @emits ThemeManager#themeChanged
   */
  toggleTheme() {
    const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    this.#applyTheme(newTheme);
    
    /**
     * @event ThemeManager#themeChanged
     * @type {Object}
     * @property {string} theme - Nouveau thème
     * @property {number} timestamp - Horodatage du changement
     */
    this.emit('themeChanged', { 
      theme: newTheme, 
      timestamp: Date.now() 
    });
    
    return newTheme;
  }
  
  /**
   * Appliquer un thème spécifique
   * @private
   * @param {string} theme - Thème à appliquer
   */
  #applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    this.currentTheme = theme;
    
    if (this.persist) {
      localStorage.setItem('theme', theme);
    }
  }
}
```

### 2.4 Règles ESLint
```javascript
// .eslintrc.js
module.exports = {
  env: {
    browser: true,
    es2022: true
  },
  extends: [
    'eslint:recommended'
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module'
  },
  rules: {
    // Sécurité
    'no-eval': 'error',
    'no-implied-eval': 'error',
    'no-script-url': 'error',
    
    // Qualité de code
    'complexity': ['error', { max: 10 }],
    'max-depth': ['error', 4],
    'max-lines-per-function': ['error', 50],
    'max-params': ['error', 3],
    
    // Bonnes pratiques
    'consistent-return': 'error',
    'default-case': 'error',
    'dot-notation': 'error',
    'eqeqeq': ['error', 'always'],
    
    // Organisation
    'sort-imports': ['error', {
      ignoreCase: true,
      ignoreDeclarationSort: false,
      ignoreMemberSort: false,
      memberSyntaxSortOrder: ['none', 'all', 'multiple', 'single']
    }]
  }
};
```

---

## 3. PATTERNS D'ARCHITECTURE PENTAGON

### 3.1 Principes Fondamentaux

#### Single Responsibility Principle (SRP)
Chaque niveau du Pentagon a une responsabilité unique et bien définie:

1. **Central Controller** - Point d'entrée unique
2. **Transmission Network** - Communication événementielle
3. **Substation** - Logique métier et transformations
4. **Microgrid** - Gestion d'état et données
5. **EndUser** - Présentation et interaction

#### Dependency Injection Pattern
```javascript
// Pattern d'injection de dépendances
class AnimationEngine {
  constructor(dependencies = {}) {
    this.eventBus = dependencies.eventBus || EventBus.getInstance();
    this.scrollManager = dependencies.scrollManager || new ScrollManager();
    this.performanceMonitor = dependencies.performanceMonitor || new PerformanceMonitor();
  }
}

// Utilisation avec injection
const animationEngine = new AnimationEngine({
  eventBus: customEventBus,
  scrollManager: optimizedScrollManager
});
```

### 3.2 Ajouter un Nouveau Service dans Substation

#### Étape 1: Créer le Service
```javascript
// src/substation/NewService.js
/**
 * @class NewService
 * @description Description du service
 * @memberof Substation
 */
export class NewService {
  static #instance = null;
  
  /**
   * Singleton pattern pour garantir une seule instance
   * @returns {NewService}
   */
  static getInstance() {
    if (!NewService.#instance) {
      NewService.#instance = new NewService();
    }
    return NewService.#instance;
  }
  
  constructor() {
    this.initialize();
  }
  
  /**
   * Initialisation asynchrone
   * @private
   */
  async initialize() {
    await this.#loadConfig();
    this.#registerEventListeners();
  }
  
  /**
   * Méthode principale du service
   * @param {Object} data - Données d'entrée
   * @returns {Promise<Object>} Résultat transformé
   */
  async process(data) {
    try {
      // Validation
      this.#validateInput(data);
      
      // Transformation
      const transformed = await this.#transform(data);
      
      // Logging
      this.#logProcess(transformed);
      
      return transformed;
    } catch (error) {
      this.#handleError(error);
      throw error;
    }
  }
  
  // Méthodes privées
  #validateInput(data) { /* ... */ }
  #transform(data) { /* ... */ }
  #logProcess(result) { /* ... */ }
  #handleError(error) { /* ... */ }
}
```

#### Étape 2: Enregistrer dans le Service Registry
```javascript
// src/substation/ServiceRegistry.js
export class ServiceRegistry {
  static services = new Map();
  
  /**
   * Enregistrer un service
   * @param {string} name - Nom du service
   * @param {Function} serviceClass - Classe du service
   */
  static register(name, serviceClass) {
    if (this.services.has(name)) {
      throw new Error(`Service ${name} déjà enregistré`);
    }
    
    this.services.set(name, serviceClass);
    console.debug(`[ServiceRegistry] Service ${name} enregistré`);
  }
  
  /**
   * Récupérer une instance de service
   * @param {string} name - Nom du service
   * @returns {Object} Instance du service
   */
  static get(name) {
    const ServiceClass = this.services.get(name);
    
    if (!ServiceClass) {
      throw new Error(`Service ${name} non trouvé`);
    }
    
    // Utilisation du pattern Singleton si disponible
    if (ServiceClass.getInstance) {
      return ServiceClass.getInstance();
    }
    
    return new ServiceClass();
  }
}

// Enregistrement du nouveau service
ServiceRegistry.register('NewService', NewService);
```

#### Étape 3: Intégration dans l'Application
```javascript
// src/App.js
class App {
  constructor() {
    this.services = {};
    this.initializeServices();
  }
  
  async initializeServices() {
    // Initialisation des services Substation
    this.services.newService = ServiceRegistry.get('NewService');
    
    // Attente de l'initialisation complète
    await Promise.all([
      this.services.newService.initialize()
    ]);
    
    console.info('[App] Services Substation initialisés');
  }
  
  async start() {
    // Utilisation du service
    const result = await this.services.newService.process({
      /* données */
    });
  }
}
```

### 3.3 Communication Inter-Niveaux

#### Pattern: Event-Driven Communication
```javascript
// src/transmission/EventBus.js
export class EventBus {
  static #instance = null;
  #listeners = new Map();
  
  static getInstance() {
    if (!EventBus.#instance) {
      EventBus.#instance = new EventBus();
    }
    return EventBus.#instance;
  }
  
  /**
   * Émettre un événement
   * @param {string} event - Nom de l'événement
   * @param {any} data - Données de l'événement
   */
  emit(event, data = null) {
    const listeners = this.#listeners.get(event) || [];
    
    listeners.forEach(listener => {
      try {
        listener(data);
      } catch (error) {
        console.error(`[EventBus] Erreur dans listener ${event}:`, error);
      }
    });
    
    // Logging pour le debug
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[EventBus] ${event}`, data);
    }
  }
  
  /**
   * S'abonner à un événement
   * @param {string} event - Nom de l'événement
   * @param {Function} callback - Callback à exécuter
   * @returns {Function} Fonction de désabonnement
   */
  on(event, callback) {
    if (!this.#listeners.has(event)) {
      this.#listeners.set(event, []);
    }
    
    this.#listeners.get(event).push(callback);
    
    // Retourner une fonction de désabonnement
    return () => this.off(event, callback);
  }
  
  /**
   * Se désabonner d'un événement
   * @param {string} event - Nom de l'événement
   * @param {Function} callback - Callback à retirer
   */
  off(event, callback) {
    const listeners = this.#listeners.get(event);
    
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }
}

// Exemple d'utilisation entre niveaux
class ThemeManager {
  constructor() {
    this.eventBus = EventBus.getInstance();
  }
  
  toggleTheme() {
    // Logique de changement de thème...
    
    // Émission d'événement vers les autres niveaux
    this.eventBus.emit('theme:changed', {
      theme: this.currentTheme,
      timestamp: Date.now()
    });
  }
}

class HeroSection {
  constructor() {
    this.eventBus = EventBus.getInstance();
    
    // Écoute des événements du ThemeManager
    this.eventBus.on('theme:changed', (data) => {
      this.updateTheme(data.theme);
    });
  }
  
  updateTheme(theme) {
    // Mise à jour de l'UI en fonction du thème
  }
}
```

### 3.4 Pattern: Strategy pour les Animations
```javascript
// src/substation/AnimationEngine.js
export class AnimationEngine {
  #strategies = new Map();
  
  constructor() {
    this.#registerStrategies();
  }
  
  #registerStrategies() {
    // Stratégie de fade
    this.#strategies.set('fade', {
      apply: (element, config) => this.#applyFade(element, config),
      cleanup: (element) => this.#cleanupFade(element)
    });
    
    // Stratégie de slide
    this.#strategies.set('slide', {
      apply: (element, config) => this.#applySlide(element, config),
      cleanup: (element) => this.#cleanupSlide(element)
    });
    
    // Stratégie de scale
    this.#strategies.set('scale', {
      apply: (element, config) => this.#applyScale(element, config),
      cleanup: (element) => this.#cleanupScale(element)
    });
  }
  
  /**
   * Appliquer une animation
   * @param {HTMLElement} element - Élément à animer
   *