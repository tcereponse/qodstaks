# DEV_GUIDE.md - Guide d'Implémentation Technique Avancée

## 1. SETUP & CONFIGURATION

### Prérequis
```bash
# Node.js 18+ requis
node --version

# Installation des dépendances
pnpm install

# Variables d'environnement (créer .env.local)
cp .env.example .env.local
```

### Variables d'Environnement
```env
# API Keys (optionnelles pour fonctionnalités avancées)
VITE_RAWG_API_KEY=your_rawg_api_key
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_key
VITE_TELEGRAM_BOT_TOKEN=your_bot_token
VITE_DISCORD_WEBHOOK_URL=your_webhook_url

# Configuration
VITE_APP_VERSION=1.0.0
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_OFFLINE=true
```

### Initialisation de la Base de Données
```javascript
// Le système initialise automatiquement IndexedDB au premier chargement
// Pour forcer une réinitialisation :
localStorage.removeItem('gzmre_db_initialized');
```

### Scripts Disponibles
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext .js",
    "format": "prettier --write .",
    "test": "vitest",
    "test:ui": "vitest --ui"
  }
}
```

## 2. STANDARDS DE CODE

### Structure des Fichiers
```
gzmre-web/
├── index.html              # Point d'entrée SPA
├── router.js              # Routage client-side
├── app-controller.js      # Orchestrateur principal
├── ui-manager.js          # Gestion UI
├── keyboard-shortcuts.js  # Raccourcis clavier
├── theme-manager.js       # Thèmes
├── event-bus.js           # Système Pub/Sub
├── websocket-client.js    # WebSocket
├── sync-manager.js        # Synchronisation
├── notification-center.js # Notifications
├── telegram-bot.js        # Intégration Telegram
├── discord-webhook.js     # Intégration Discord
├── game-manager.js        # Gestion jeux
├── collection-logic.js    # Logique collection
├── search-engine.js       # Recherche
├── recommendation-engine.js # Recommandations
├── image-generator.js     # Génération images
├── review-system.js       # Système de review
├── import-export.js       # Import/Export
├── local-database.js      # IndexedDB wrapper
├── cache-manager.js       # Cache
├── state-store.js         # État global
├── file-upload.js         # Upload fichiers
├── cron-scheduler.js      # Tâches périodiques
├── analytics-tracker.js   # Analytics
└── components/           # Composants UI
```

### Conventions de Nommage
```javascript
// Variables et fonctions - camelCase
const gameManager = new GameManager();
function calculateStatistics() {}

// Classes - PascalCase
class CollectionLogic {
  constructor() {}
}

// Constantes - UPPER_SNAKE_CASE
const API_ENDPOINTS = {
  GAMES: '/api/games',
  USERS: '/api/users'
};

// Fichiers - kebab-case
// ✅ game-manager.js, collection-logic.js
// ❌ gameManager.js, collectionLogic.js

// Composants - PascalCase dans kebab-case
// components/game-card.js -> class GameCard
// components/search-bar.js -> class SearchBar
```

### Standards JavaScript
```javascript
// Utiliser des imports ES6
import { GameManager } from './game-manager.js';
import { eventBus } from './event-bus.js';

// Éviter les side-effects dans les imports
// ✅
export function calculateScore(game) {
  return game.rating * 10;
}

// ❌
window.calculateScore = function(game) {
  return game.rating * 10;
};

// Gestion des erreurs
async function fetchGameData(id) {
  try {
    const response = await fetch(`/api/games/${id}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Failed to fetch game:', error);
    eventBus.emit('error', { message: 'Failed to load game' });
    return null;
  }
}

// Documentation JSDoc
/**
 * Calcule les statistiques d'une collection de jeux
 * @param {Array<Game>} games - Liste des jeux
 * @param {Object} options - Options de calcul
 * @param {boolean} options.includeBacklog - Inclure les jeux non commencés
 * @returns {CollectionStats} Statistiques calculées
 * @throws {Error} Si la liste est vide
 */
function calculateCollectionStats(games, options = {}) {
  if (!games?.length) {
    throw new Error('Games array cannot be empty');
  }
  // ... implémentation
}
```

## 3. PATTERNS ARCHITECTURAUX

### Ajouter un Nouveau Module
```javascript
// 1. Créer le fichier dans la racine
// nouveau-module.js

// 2. Implémenter le pattern standard
export class NouveauModule {
  constructor(dependencies = {}) {
    this.eventBus = dependencies.eventBus || window.eventBus;
    this.db = dependencies.db || window.db;
    this.init();
  }

  async init() {
    // Initialisation asynchrone
    await this.setup();
    this.registerEvents();
  }

  async setup() {
    // Configuration initiale
  }

  registerEvents() {
    // S'abonner aux événements
    this.eventBus.on('game:added', this.handleGameAdded.bind(this));
  }

  async handleGameAdded(game) {
    // Logique métier
    const processed = await this.processGame(game);
    this.eventBus.emit('nouveau-module:processed', processed);
  }

  async processGame(game) {
    // Méthode publique
    return { ...game, processed: true };
  }

  cleanup() {
    // Nettoyage
    this.eventBus.off('game:added', this.handleGameAdded);
  }
}

// 3. Exporter une instance singleton (optionnel)
export const nouveauModule = new NouveauModule();

// 4. Intégrer dans app-controller.js
// app-controller.js
import { NouveauModule } from './nouveau-module.js';

class AppController {
  constructor() {
    this.modules = {
      gameManager: new GameManager(),
      nouveauModule: new NouveauModule({
        eventBus: this.eventBus,
        db: this.db
      })
    };
  }
}
```

### Communication Inter-Modules
```javascript
// Utiliser l'Event Bus pour un découplage fort
// event-bus.js
export class EventBus {
  constructor() {
    this.events = new Map();
  }

  on(event, callback) {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }
    this.events.get(event).add(callback);
  }

  off(event, callback) {
    if (this.events.has(event)) {
      this.events.get(event).delete(callback);
    }
  }

  emit(event, data) {
    if (this.events.has(event)) {
      this.events.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in ${event} handler:`, error);
        }
      });
    }
  }
}

// Exemple d'utilisation
// game-manager.js
async function addGame(gameData) {
  const game = await this.validateAndCreate(gameData);
  await this.db.games.add(game);
  
  // Émettre un événement
  eventBus.emit('game:added', { game, source: 'manual' });
  
  // Autres modules peuvent réagir
  // collection-logic.js met à jour les stats
  // notification-center.js envoie une notification
  // sync-manager.js planifie une sync
}
```

### Gestion d'État
```javascript
// state-store.js - Pattern Redux-like simplifié
export class StateStore {
  constructor(initialState = {}) {
    this.state = initialState;
    this.listeners = new Set();
    this.mutations = new Map();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  commit(mutation, payload) {
    if (this.mutations.has(mutation)) {
      const newState = this.mutations.get(mutation)(this.state, payload);
      this.state = { ...this.state, ...newState };
      this.listeners.forEach(listener => listener(this.state));
    }
  }

  registerMutation(name, mutator) {
    this.mutations.set(name, mutator);
  }

  getState() {
    return this.state;
  }
}

// Définir les mutations
const store = new StateStore({
  games: [],
  filters: {},
  user: null
});

store.registerMutation('ADD_GAME', (state, game) => ({
  games: [...state.games, game]
}));

store.registerMutation('SET_FILTERS', (state, filters) => ({
  filters: { ...state.filters, ...filters }
}));

// Utilisation dans un composant
class GameList {
  constructor() {
    this.unsubscribe = store.subscribe(this.render.bind(this));
  }

  render(state) {
    const filteredGames = this.filterGames(state.games, state.filters);
    // Mettre à jour l'UI
  }

  cleanup() {
    this.unsubscribe();
  }
}
```

## 4. CRÉATION DE COMPOSANTS

### Structure d'un Composant
```javascript
// components/game-card.js
export class GameCard extends HTMLElement {
  static get observedAttributes() {
    return ['game-id', 'compact'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.game = null;
    this.eventBus = window.eventBus;
  }

  connectedCallback() {
    this.render();
    this.loadGameData();
    this.setupEventListeners();
  }

  disconnectedCallback() {
    this.cleanupEventListeners();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'game-id' && oldValue !== newValue) {
      this.loadGameData();
    }
  }

  async loadGameData() {
    const gameId = this.getAttribute('game-id');
    if (!gameId) return;

    try {
      this.game = await window.gameManager.getGame(gameId);
      this.render();
    } catch (error) {
      console.error('Failed to load game:', error);
    }
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 16px;
          background: var(--card-bg);
        }
        .compact {
          padding: 8px;
        }
      </style>
      <div class="game-card ${this.getAttribute('compact') ? 'compact' : ''}">
        ${this.game ? this.renderGame() : 'Loading...'}
      </div>
    `;
  }

  renderGame() {
    return `
      <h3>${this.game.title}</h3>
      <p>${this.game.platform}</p>
      <div class="rating">${this.renderStars(this.game.rating)}</div>
      <button class="edit-btn">Edit</button>
    `;
  }

  setupEventListeners() {
    this.shadowRoot.querySelector('.edit-btn')?.addEventListener('click', () => {
      this.eventBus.emit('game:edit', { gameId: this.game.id });
    });
  }

  cleanupEventListeners() {
    // Cleanup si nécessaire
  }
}

// Enregistrer le composant
customElements.define('game-card', GameCard);
```

### Utilisation des Composants
```html
<!-- Dans index.html ou un template -->
<game-card game-id="123" compact></game-card>

<!-- Dynamiquement en JavaScript -->
const card = document.createElement('game-card');
card.setAttribute('game-id', game.id);
document.getElementById('game-list').appendChild(card);
```

## 5. GESTION DES DONNÉES

### IndexedDB Wrapper
```javascript
// local-database.js
export class LocalDatabase {
  constructor(name = 'gzmre_db', version = 1) {
    this.name = name;
    this.version = version;
    this.db = null;
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.name, this.version);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Créer les stores
        if (!db.objectStoreNames.contains('games')) {
          const store = db.createObjectStore('games', { keyPath: 'id' });
          store.createIndex('platform', 'platform', { unique: false });
          store.createIndex('status', 'status', { unique: false });
          store.createIndex('tags', 'tags', { unique: false, multiEntry: true });
        }

        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve(this);
      };

      request.onerror = (event) => {
        reject(event.target.error);
      };
    });
  }

  async get(storeName, key) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(key);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getAll(storeName, indexName, query) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const index = indexName ? store.index(indexName) : null;
      const request = index ? index.getAll(query) : store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async put(storeName, data) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async delete(storeName, key) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}
```

### Synchronisation Cloud
```javascript
// sync-manager.js
export class SyncManager {
  constructor() {
    this.queue = [];
    this.isSyncing = false;
    this.lastSync = localStorage.getItem('last_sync');
  }

  async queueChange(type, data) {
    this.queue.push({
      id: Date.now() + Math.random(),
      type,
      data,
      timestamp: new Date().toISOString()
    });

    localStorage.setItem('sync_queue', JSON.stringify(this.queue));
    
    // Tenter une sync immédiate
    await this.trySync();
  }

  async trySync() {
    if (this.isSyncing || !navigator.onLine) return;

    this.isSyncing = true;
    
    try {
      while (this.queue.length > 0) {
        const change = this.queue[0];
        
        switch (change.type) {
          case 'game:add':
            await this.syncGameAdd(change.data);
            break;
          case 'game:update':
            await this.syncGameUpdate(change.data);
            break;
          case 'game:delete':
            await this.syncGameDelete(change.data);
            break;
        }

        // Retirer de la queue après succès
        this.queue.shift();
        localStorage.setItem('sync_queue', JSON.stringify(this.queue));
      }

      this.lastSync = new Date().toISOString();
      localStorage.setItem('last_sync', this.lastSync);
      
      eventBus.emit('sync:complete', { timestamp: this.lastSync });
    } catch (error) {
      console.error('Sync failed:', error);
      eventBus.emit('sync:error', { error });
    } finally {
      this.isSyncing = false;
    }
  }

  async syncGameAdd(game) {
    // Implémentation spécifique à votre backend
    const response = await fetch('/api/games', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(game)
    });

    if (!response.ok) throw new Error('Failed to sync game');
  }
}
```

## 6. DÉPLOIEMENT & CI/CD

### Build de Production
```bash
# Build optimisé
pnpm build

# Le build génère :
# - dist/index.html
# - dist/assets/* (JS, CSS optimisés)
# - dist/service-worker.js (PWA)
# - dist/manifest.json

# Preview locale
pnpm preview
```

### Configuration Vite
```javascript
// vite.config.js
import {