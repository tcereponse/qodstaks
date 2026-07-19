# LLMDOC - Technical Context & Development Standards

## Project: gzmre
**Stack:** Vanilla Web (ES6+, IndexedDB, Web Components)
**Date:** 2026-02-21
**Lead AI Engineer:** Author of LLMDOC Standard

---

## 1. ARCHITECTURAL MANDATES & COMPLIANCE

### 1.1 Pentagon Architecture Implementation
The project strictly adheres to the 5-level Pentagon model, mapped to the provided canonical file structure.

| **Pentagon Level** | **Canonical Files** | **Responsibility** | **Design Pattern** |
| :--- | :--- | :--- | :--- |
| **1. Central (Gateway)** | `index.html`, `router.js`, `app-controller.js`, `ui-manager.js`, `keyboard-shortcuts.js`, `theme-manager.js` | UI, Routing, Request Orchestration | **Singleton** (App Controller, UI Manager), **Strategy** (Router) |
| **2. Transmission (Events & Comms)** | `event-bus.js`, `websocket-client.js`, `sync-manager.js`, `notification-center.js`, `telegram-bot.js`, `discord-webhook.js` | Inter-component Communication, Real-time Events | **Observer/Pub-Sub** (Event Bus), **Adapter** (WebSocket, Bot clients) |
| **3. Substation (Business Logic)** | `game-manager.js`, `collection-logic.js`, `search-engine.js`, `recommendation-engine.js`, `image-generator.js`, `review-system.js`, `import-export.js` | Core Business Rules & Data Transformations | **Factory** (Game, Collection Entry), **Strategy** (Search, Recommendation algorithms) |
| **4. Microgrid (Data & Storage)** | `local-database.js`, `cache-manager.js`, `state-store.js`, `file-upload.js`, `cron-scheduler.js`, `analytics-tracker.js` | Local Persistence, Caching, State Management | **Facade** (Local DB wrapper), **Singleton** (State Store, Cache Manager) |
| **5. EndUser (UI & Widgets)** | `components/`, `widget-sdk/`, `admin-ui/` (Implied structure) | Reusable UI Components & External Widgets | **Web Components** (Custom Elements, Shadow DOM) |

### 1.2 File Path Resolution & Module Dependencies
All modules must be imported relative to the project root. The `app-controller.js` serves as the main orchestrator, initializing all other systems in the correct order.

```javascript
// Example import structure in app-controller.js
import EventBus from './event-bus.js';
import StateStore from './state-store.js';
import GameManager from './game-manager.js';
import UIManager from './ui-manager.js';
import Router from './router.js';
```

---

## 2. OPERATIONAL RULES & CODING STANDARDS

### 2.1 Zero-TODO Policy
All code must be production-ready. Placeholder functions, incomplete logic, or `// TODO:` comments are prohibited. If a feature is not fully implemented, it must be stubbed with a clear error or a graceful fallback.

**❌ FORBIDDEN:**
```javascript
function calculateStats() {
    // TODO: Implement complex aggregation
    return {};
}
```

**✅ MANDATORY:**
```javascript
function calculateStats(collection) {
    if (!collection || collection.length === 0) {
        console.warn('calculateStats: Collection is empty, returning default stats.');
        return getDefaultStats();
    }
    // Implementation logic here
    return aggregatedStats;
}
```

### 2.2 Error Handling as First-Class Citizen
Every function must implement defensive programming and explicit error handling.

**Standard Error Handling Pattern:**
```javascript
/**
 * Fetches game data from cache or API.
 * @param {string} gameId - The UUID of the game.
 * @returns {Promise<Game>} The game object.
 * @throws {Error} If the game is not found and cannot be fetched.
 */
async function fetchGameData(gameId) {
    try {
        // 1. Check cache first
        const cached = await CacheManager.get(`game:${gameId}`);
        if (cached) return cached;

        // 2. Fetch from IndexedDB
        const localGame = await LocalDatabase.games.get(gameId);
        if (localGame) {
            await CacheManager.set(`game:${gameId}`, localGame);
            return localGame;
        }

        // 3. If offline and not in DB, throw a specific, actionable error
        if (!navigator.onLine) {
            throw new Error(`Game ${gameId} not found locally. Please connect to sync or add manually.`);
        }

        // 4. Try external API (example)
        const apiGame = await fetchFromExternalAPI(gameId);
        if (!apiGame) {
            throw new Error(`Game ${gameId} not found in any available source.`);
        }
        return apiGame;

    } catch (error) {
        // Log the error for debugging
        console.error(`fetchGameData failed for ${gameId}:`, error);
        // Notify the user via the UI system
        EventBus.publish('notification:error', {
            title: 'Could not load game',
            message: error.message
        });
        // Re-throw a sanitized error for the caller
        throw new Error(`Failed to load game data: ${error.message}`);
    }
}
```

### 2.3 Code Style & Documentation
- **ES6+ Modules:** Use `import/export` exclusively.
- **JSDoc:** All public functions, classes, and complex modules require JSDoc comments describing parameters, return values, and thrown errors.
- **Immutability:** Prefer `const` and avoid mutating parameters. Use spread operators and `Object.freeze` for configuration objects.
- **Naming:** `camelCase` for variables/functions, `PascalCase` for classes/constructors, `UPPER_SNAKE_CASE` for constants.

---

## 3. NEXUS PROTOCOL - STANDARD OPERATING PROCEDURES (SOP)

### /SOP/solutions_fournies
This section documents established solutions for common project challenges.

| **Problem** | **Solution** | **Location** | **Rationale** |
| :--- | :--- | :--- | :--- |
| **State Management Complexity** | Implement a Redux-like `StateStore` with immutable updates and middleware support. | `state-store.js` | Provides predictable state flow, enables time-travel debugging, and centralizes business logic. |
| **Offline-First Data Sync** | Use `sync-manager.js` with a conflict-resolution strategy (Last-Write-Wins with manual merge option). It queues operations when offline and syncs with cloud on reconnect. | `sync-manager.js` | Ensures app usability without internet and provides data consistency across devices. |
| **Real-time UI Updates** | Utilize the `EventBus` for decoupled communication. Components subscribe to events (e.g., `collection:updated`), and business logic modules publish them. | `event-bus.js` | Prevents prop-drilling, makes the UI reactive, and simplifies testing. |
| **Image Generation Client-Side** | Use `image-generator.js` with the Canvas API to create social banners. Templates are defined as JSON, and the module renders them without server calls. | `image-generator.js` | Respects user privacy (no data upload), works offline, and is fast. |
| **Keyboard-Centric Navigation** | Implement `keyboard-shortcuts.js` with a centralized keymap, context awareness (modal open/closed), and conflict detection. | `keyboard-shortcuts.js` | Enables the "zero-UI" vision, improves accessibility for power users. |

### /SOP/erreurs_rencontrees
This section logs significant errors and their resolutions during development.

| **Date** | **Error Context** | **Root Cause** | **Resolution** | **Preventive Measure** |
| :--- | :--- | :--- | :--- | :--- |
| 2026-02-21 | `local-database.js` - IndexedDB transaction failing silently on page unload. | IndexedDB transactions are auto-committed and can be aborted if the page navigates away mid-operation. | Wrap all DB operations in a persistent, app-level transaction managed by `app-controller.js`. Use `beforeunload` event to queue critical writes. | Implement a write-ahead log in `localStorage` as a fallback for critical data. Document this behavior in `local-database.js` API. |
| 2026-02-21 | `router.js` - Hash change events firing multiple times on certain browsers. | Event listener was attached multiple times due to hot-reload in development and improper cleanup. | Implement a singleton router pattern with a `destroy()` method that removes listeners. Use a flag to prevent duplicate initialization. | Add an `initialized` check in the Router constructor. Update the SOP to mandate cleanup hooks in all singleton modules. |

---

## 4. SKILLS INTEGRATION & SPECIALIZED TASKS

For tasks requiring specialized knowledge (e.g., complex Canvas manipulations, advanced IndexedDB queries, WebSocket optimization), refer to the `.tiger/SKILLS_MAP.md`. The relevant skills for this project are:

- **`/skills/frontend/vanilla_web_components`**: For building the `components/` and `widget-sdk/` directories.
- **`/skills/data/indexeddb_advanced`**: For optimizing `local-database.js` schema and queries.
- **`/skills/algorithms/search_filter`**: For implementing the fuzzy search and filter logic in `search-engine.js`.
- **`/skills/integration/websocket_realtime`**: For robust connection handling in `websocket-client.js`.

**Example Directive:** When implementing the `recommendation-engine.js`, consult `/skills/algorithms/collaborative_filtering` for the user-based recommendation algorithm.

---

## 5. PROJECT MEMORY & TACTICAL HISTORY

Key architectural decisions are recorded in `.tiger/PULSE.md`. For this project, the following decisions are foundational:

- **Decision (2026-02-20):** Chose **Hash Router** over History API for maximum compatibility with static hosting (GitHub Pages). This impacts URL structure but guarantees zero server configuration.
- **Decision (2026-02-20):** Chose **Vanilla Web Components** over a framework (React, Vue) to achieve zero dependencies, minimal bundle size (< 100KB gzipped), and perfect offline capability. This increases initial complexity but aligns with the "100% client-side first" vision.
- **Decision (2026-02-21):** **Data Model Normalization:** Game data and Collection Entries are stored in separate IndexedDB object stores with a relational link (`game_id`). This avoids data duplication but requires joins for some views. The `CacheManager` mitigates performance impact.

---

## 6. COORDINATE & RENDERING - UI/VIEWS MANAGEMENT

### 6.1 View Coordination
The `app-controller.js` is responsible for coordinating which view is rendered based on the router's state. It uses the `UIManager` to handle transitions.

```javascript
// Inside app-controller.js
Router.onRouteChange((route, params) => {
    // 1. Update application state
    StateStore.dispatch({ type: 'NAVIGATE', payload: { route, params } });

    // 2. Based on route, load necessary data
    switch (route) {
        case '/collection':
            loadCollectionData().then(data => {
                StateStore.dispatch({ type: 'COLLECTION_LOADED', payload: data });
                // 3. Instruct UIManager to render the corresponding view component
                UIManager.renderView('collection-view', { data });
            });
            break;
        case '/game/:slug':
            loadGameData(params.slug).then(data => {
                UIManager.renderView('game-detail-view', { game: data });
            });
            break;
        // ... other routes
    }
});
```

### 6.2 Component Rendering Strategy
- **Root Container:** `index.html` contains a single `<div id="app-root">` where all views are dynamically rendered.
- **Web Components:** Views are implemented as autonomous Custom Elements (e.g., `<collection-view>`). They subscribe to the `StateStore` or `EventBus` for data updates.
- **Performance:** Use the `UIManager` to implement a simple Virtual DOM diffing or conditional rendering to avoid unnecessary DOM updates.

**Example Component Structure:**
```javascript
// components/collection-grid/collection-grid.js
class CollectionGrid extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this._collection = [];
        // Subscribe to collection updates
        EventBus.subscribe('collection:updated', this.handleCollectionUpdate.bind(this));
    }

    handleCollectionUpdate(newCollection) {
        this._collection = newCollection;
        this.render();
    }

    render() {
        // Efficiently update only changed parts of the grid
        this.shadowRoot.innerHTML = `
            <style>/* Scoped styles */</style>
            <div class="grid">
                ${this._collection.map(entry => `
                    <game-card .entry="${entry}"></game-card>
                `).join('')}
            </div>
        `;
    }
}
customElements.define('collection-grid', CollectionGrid);
```

---
**LLMDOC Signature:** `gzmre_vanilla_web_20260221_v1.0`
**Status:** `ARCHITECTURE_LOCKED` | `DEVELOPMENT_STANDARDS_DEFINED`
**Next Phase:** Implementation of Level 1 (Central) and Level 4 (Microgrid) core modules.