# DEV_GUIDE.md - Guide d'Implémentation Technique Avancée

## 1. SETUP & INITIALISATION

### Prérequis Système
```bash
# Vérifier les versions requises
node --version  # >= 18.0.0
npm --version   # >= 9.0.0
```

### Installation Initiale
```bash
# Cloner le projet (si applicable)
git clone <repository-url>
cd gamezz

# Installer les dépendances
npm install

# Vérifier l'installation
npm run check
```

### Variables d'Environnement
Créer un fichier `.env` à la racine :
```env
# Configuration Application
APP_NAME=gamezz
APP_VERSION=1.0.0
ENVIRONMENT=development

# API Configuration (future)
API_BASE_URL=http://localhost:3000
API_TIMEOUT=10000

# Image Generation (future)
IMAGE_GENERATION_ENABLED=false
IMAGE_API_KEY=your_api_key_here

# Local Storage Configuration
STORAGE_PREFIX=gamezz_
STORAGE_VERSION=v1
```

### Structure de Base
```bash
# Structure canonique du projet
gamezz/
├── index.html              # Point d'entrée principal
├── style.css              # Styles globaux
├── script.js              # Bootstrap de l'application
├── package.json           # Dépendances et scripts
├── .env                   # Variables d'environnement
├── assets/                # Ressources statiques
│   ├── css/              # Modules CSS
│   │   ├── components/   # Styles des composants
│   │   ├── layouts/      # Styles de layout
│   │   └── themes/       # Thèmes et variables
│   ├── js/               # Modules JavaScript
│   │   ├── core/         # Noyau de l'application
│   │   ├── services/     # Services métier
│   │   ├── utils/        # Utilitaires
│   │   └── components/   # Composants UI
│   └── images/           # Images statiques
└── docs/                 # Documentation
    └── DEV_GUIDE.md      # Ce document
```

## 2. STANDARDS DE CODE

### Conventions JavaScript
```javascript
// Naming Conventions
const CONSTANT_VALUE = 'immutable';      // CONSTANTS_UPPER_SNAKE_CASE
let variableName = 'camelCase';          // variablesCamelCase
function functionName() {}               // functionsCamelCase
class ClassName {}                       // ClassesPascalCase

// File Structure Template
/**
 * game-manager.js - Gestionnaire des jeux
 * @module GameManager
 * @description Service principal pour la gestion des jeux vidéo
 */

// Imports groupés et ordonnés
import { EventBus } from './event-bus.js';
import { Storage } from './local-storage.js';

// Configuration
const CONFIG = {
  MAX_GAMES: 1000,
  CACHE_TTL: 3600000,
  DEFAULT_RATING: 0
};

// Classe principale
class GameManager {
  constructor() {
    this.games = new Map();
    this.initialize();
  }

  // Méthodes publiques
  async addGame(gameData) {
    this.validateGameData(gameData);
    const game = this.createGame(gameData);
    await this.saveGame(game);
    return game;
  }

  // Méthodes privées
  #validateGameData(data) {
    if (!data.title) {
      throw new Error('Game title is required');
    }
  }
}

// Export unique par module
export default GameManager;
```

### Standards HTML
```html
<!-- index.html - Structure de base -->
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Gamezz - Plateforme de jeux vidéo</title>
    
    <!-- CSS -->
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="assets/css/components/game-card.css">
    
    <!-- Favicon -->
    <link rel="icon" type="image/x-icon" href="assets/images/favicon.ico">
</head>
<body>
    <!-- Navigation -->
    <nav id="main-nav" class="nav" role="navigation">
        <!-- Contenu généré dynamiquement -->
    </nav>
    
    <!-- Contenu principal -->
    <main id="app" class="container" role="main">
        <!-- Pages chargées dynamiquement -->
    </main>
    
    <!-- Footer -->
    <footer id="main-footer" class="footer" role="contentinfo">
        <!-- Contenu généré dynamiquement -->
    </footer>
    
    <!-- JavaScript -->
    <script type="module" src="script.js"></script>
</body>
</html>
```

### Standards CSS
```css
/* style.css - Variables et styles globaux */
:root {
  /* Couleurs */
  --color-primary: #2563eb;
  --color-secondary: #7c3aed;
  --color-success: #10b981;
  --color-danger: #ef4444;
  --color-warning: #f59e0b;
  
  /* Typographie */
  --font-family-base: 'Inter', system-ui, sans-serif;
  --font-size-base: 16px;
  --line-height-base: 1.5;
  
  /* Espacements */
  --spacing-unit: 0.25rem;
  --container-max-width: 1200px;
  
  /* Animations */
  --transition-fast: 150ms ease;
  --transition-base: 300ms ease;
}

/* Reset et styles de base */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: var(--font-family-base);
  font-size: var(--font-size-base);
  line-height: var(--line-height-base);
  color: #1f2937;
  background-color: #f9fafb;
}

/* Utilitaires */
.container {
  width: 100%;
  max-width: var(--container-max-width);
  margin: 0 auto;
  padding: 0 calc(var(--spacing-unit) * 4);
}

/* Composants */
.game-card {
  --card-padding: calc(var(--spacing-unit) * 4);
  --card-radius: calc(var(--spacing-unit) * 2);
  
  background: white;
  border-radius: var(--card-radius);
  padding: var(--card-padding);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: box-shadow var(--transition-base);
}

.game-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
```

## 3. ARCHITECTURE & PATTERNS

### Architecture Pentagon (Adaptation Vanilla)

#### Niveau 1 : Central (Gateway)
```javascript
// script.js - Point d'entrée principal
import Router from './assets/js/core/router.js';
import UI from './assets/js/core/ui-controller.js';

class Application {
  constructor() {
    this.router = new Router();
    this.ui = new UI();
    this.initialize();
  }

  async initialize() {
    // Initialiser les services
    await this.initializeServices();
    
    // Configurer le router
    this.router.configure({
      routes: [
        { path: '/', component: 'home-page' },
        { path: '/games', component: 'games-page' },
        { path: '/games/:id', component: 'game-detail-page' },
        { path: '/collections', component: 'collections-page' }
      ],
      fallback: '/'
    });
    
    // Démarrer l'application
    this.ui.render();
    this.router.start();
  }

  async initializeServices() {
    // Initialiser les services dans l'ordre
    await import('./assets/js/core/event-bus.js');
    await import('./assets/js/core/state-manager.js');
    await import('./assets/js/services/game-manager.js');
  }
}

// Démarrer l'application
document.addEventListener('DOMContentLoaded', () => {
  window.app = new Application();
});
```

#### Niveau 2 : Transmission (Events)
```javascript
// assets/js/core/event-bus.js
class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
    return () => this.off(event, callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }
}

export default new EventBus();
```

#### Niveau 3 : Substation (Logic)
```javascript
// assets/js/services/game-manager.js
import EventBus from '../core/event-bus.js';
import Storage from '../utils/local-storage.js';

class GameManager {
  constructor() {
    this.storageKey = 'games';
    this.games = this.loadGames();
    
    // Écouter les événements
    EventBus.on('game:add', this.addGame.bind(this));
    EventBus.on('game:update', this.updateGame.bind(this));
    EventBus.on('game:delete', this.deleteGame.bind(this));
  }

  loadGames() {
    const gamesData = Storage.get(this.storageKey) || [];
    return new Map(gamesData.map(game => [game.id, game]));
  }

  async addGame(gameData) {
    const game = {
      id: this.generateId(),
      ...gameData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.games.set(game.id, game);
    this.saveGames();
    
    EventBus.emit('game:added', game);
    return game;
  }

  getGame(id) {
    return this.games.get(id);
  }

  getAllGames() {
    return Array.from(this.games.values());
  }

  searchGames(query, filters = {}) {
    let results = this.getAllGames();
    
    // Filtrage par texte
    if (query) {
      const searchTerm = query.toLowerCase();
      results = results.filter(game => 
        game.title.toLowerCase().includes(searchTerm) ||
        game.description.toLowerCase().includes(searchTerm)
      );
    }
    
    // Filtrage par plateforme
    if (filters.platforms?.length) {
      results = results.filter(game =>
        filters.platforms.some(platform => 
          game.platforms.includes(platform)
        )
      );
    }
    
    return results;
  }

  saveGames() {
    const gamesArray = this.getAllGames();
    Storage.set(this.storageKey, gamesArray);
  }

  generateId() {
    return 'game_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
}

export default new GameManager();
```

### Ajouter un Nouveau Service
1. **Créer le fichier** dans `assets/js/services/`
```javascript
// assets/js/services/collection-manager.js
import EventBus from '../core/event-bus.js';
import Storage from '../utils/local-storage.js';

class CollectionManager {
  constructor() {
    this.storageKey = 'collections';
    this.collections = this.loadCollections();
  }

  // Implémenter les méthodes CRUD
}

export default new CollectionManager();
```

2. **Importer dans l'application principale**
```javascript
// script.js - Ajouter à initializeServices()
async initializeServices() {
  // Services existants
  await import('./assets/js/services/game-manager.js');
  
  // Nouveau service
  await import('./assets/js/services/collection-manager.js');
}
```

3. **Créer les composants UI associés**
```html
<!-- assets/js/components/collection-list.js -->
class CollectionList extends HTMLElement {
  constructor() {
    super();
    this.collections = [];
  }

  connectedCallback() {
    this.loadCollections();
    this.render();
  }

  async loadCollections() {
    // Charger les collections
  }

  render() {
    // Rendu du composant
  }
}

customElements.define('collection-list', CollectionList);
```

## 4. GESTION DES DONNÉES

### Modèle de Données
```javascript
// assets/js/models/game.model.js
export class Game {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.title = data.title || '';
    this.slug = this.generateSlug(data.title);
    this.description = data.description || '';
    this.releaseDate = data.releaseDate || null;
    this.platforms = data.platforms || [];
    this.genres = data.genres || [];
    this.developer = data.developer || '';
    this.publisher = data.publisher || '';
    this.rating = data.rating || 0;
    this.coverImage = data.coverImage || '';
    this.screenshots = data.screenshots || [];
    this.tags = data.tags || [];
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  generateId() {
    return 'game_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  generateSlug(title) {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-')
      .trim();
  }

  validate() {
    const errors = [];
    
    if (!this.title.trim()) {
      errors.push('Le titre est requis');
    }
    
    if (this.rating < 0 || this.rating > 5) {
      errors.push('La note doit être entre 0 et 5');
    }
    
    return errors;
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      slug: this.slug,
      description: this.description,
      releaseDate: this.releaseDate,
      platforms: this.platforms,
      genres: this.genres,
      developer: this.developer,
      publisher: this.publisher,
      rating: this.rating,
      coverImage: this.coverImage,
      screenshots: this.screenshots,
      tags: this.tags,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}
```

### Persistance Locale
```javascript
// assets/js/utils/local-storage.js
class Storage {
  constructor(prefix = 'gamezz_', version = 'v1') {
    this.prefix = prefix;
    this.version = version;
  }

  getKey(key) {
    return `${this.prefix}${this.version}_${key}`;
  }

  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(this.getKey(key));
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('Storage get error:', error);
      return defaultValue;
    }
  }

  set(key, value) {
    try {
      localStorage.setItem(this.getKey(key), JSON.stringify(value));
      return true;
    } catch (error) {
      console.error('Storage set error:', error);
      return false;
    }
  }

  remove(key) {
    localStorage.removeItem(this.getKey(key));
  }

  clear() {
    const keysToRemove = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith(this.prefix)) {
        keysToRemove.push(key);
      }
    }
    
    keysToRemove.forEach(key => localStorage.removeItem(key));
  }
}

export default new Storage();
```

## 5. COMPOSANTS & UI

### Web Components
```javascript
// assets/js/components/game-card.js
import EventBus from '../core/event-bus.js';

class GameCard extends HTMLElement {
  static get observedAttributes() {
    return ['game-id'];
  }

  constructor() {
    super();
    this.game = null;
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.loadGame();
    this.render();
    this.setupEventListeners();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'game-id' && oldValue !== newValue) {
      this.loadGame();
      this.render();
    }
  }

  async loadGame() {
    const gameId = this.getAttribute('game-id');
    if (gameId) {
      // Charger le jeu depuis le GameManager
      const response = await EventBus.emitAsync('game:get', { id: gameId });
      this.game = response;
    }
  }

  render() {
    if (!this.game) {
      this.shadowRoot.innerHTML = '<div class="loading">Chargement...</div>';
      return;
    }

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          margin-bottom: 1rem;
        }
        
        .game-card {
          background: white;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          transition: transform 0.2s, box-shadow 0.2s;
          cursor: pointer;
        }
        
        .game-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4