# PULSE - Project Tactical Log
**Project:** gamezz  
**Date:** 2024-01-15  
**Lead:** Senior Lead Developer  
**Status:** ARCHITECTURE & INITIALIZATION

---

## 1. CURRENT ARCHITECTURAL STATUS

### DECIDED & LOCKED
- **Core Stack:** Vanilla HTML/CSS/JS. No frameworks, no build step for MVP.
- **Architecture Pattern:** Pentagon Architecture (5-layer separation of concerns).
- **Entry Point:** Single `index.html` as SPA gateway.
- **State Management:** Observer pattern via `state-manager.js` (global) + `ui-state.js` (local).
- **Data Persistence:** `localStorage` as primary source of truth for MVP. No external DB dependency.
- **Communication:** Event-driven system (`event-bus.js`) for loose coupling between modules.
- **Image Handling:** Fallback image generation service (`image-generator.js`) for missing assets.

### PENDING & OPEN
- **External Data Source:** Strategy for initial game database seed (static JSON vs. fetch from public API).
- **Image Generation Implementation:** Specific library/approach (Canvas API vs. pre-made templates).
- **Search Indexing:** Whether to pre-index game data in memory or query `localStorage` directly.
- **Routing Library:** Use History API directly or abstract into a minimal router module.
- **CSS Strategy:** Methodology (BEM, utility classes) and structure (global vs. component).

---

## 2. KEY TECHNICAL DECISIONS (From Blueprint)

| Decision | Justification | Impact |
|----------|---------------|---------|
| **Vanilla Stack (No Framework)** | Aligns with "Accessibilité Universelle" vision. Reduces complexity, eliminates toolchain dependency, ensures broad browser compatibility. Enables full control over performance and bundle size. | Faster initial setup. Team must write more boilerplate for state/UI binding. Long-term maintainability depends on strict internal patterns. |
| **Pentagon Architecture** | Provides clear separation for a growing SPA. Each layer has a single responsibility, making the codebase navigable and testable. Adapts backend microservice patterns to frontend modules. | Enforces discipline. Requires upfront design of module interfaces. Prevents "spaghetti" code in a framework-less environment. |
| `localStorage` as Primary DB | MVP requires zero backend. Provides immediate persistence across sessions. Simple, synchronous API. Sufficient for demo/early user testing collections. | Data is client-only, not shareable. Size limits (~5-10MB). Performance degrades with large datasets. A migration path to IndexedDB/backend is essential. |
| **Event Bus System** | Decouples modules. The UI layer doesn't call business logic directly; it emits events. Makes the app more testable and adaptable. | Introduces indirect flow. Requires good documentation of event names and payloads. Debugging requires event logging. |
| **Centralized State Manager (Observer)** | Creates a single source of truth for critical app data (e.g., current user, game library). Prevents state duplication and sync issues across components. | All state changes flow through one mechanism. Must be careful to avoid overloading it with UI-specific state. |

---

## 3. IMMEDIATE CHALLENGES & UNKNOWNS

### HIGH RISK
1.  **Data Seed & Volume:** Where does the initial game database come from? Manually curating 50+ games is not scalable. Need to identify a free, reliable API (e.g., RAWG, IGDB) or a static dataset we can use legally. **Unknown:** Licensing for game data.
2.  **`localStorage` Performance with Large Datasets:** Searching/filtering 1000+ games by reading from `localStorage` on every keystroke will be slow. **Unknown:** At what point does performance become unacceptable? Need a caching/indexing strategy in `cache-manager.js`.
3.  **Image Generation Fallback:** The Canvas API can generate images, but creating aesthetically pleasing, game-like posters programmatically is non-trivial. **Unknown:** Can we generate something good enough, or should we use a set of curated placeholder templates?

### MEDIUM RISK
4.  **CSS Architecture at Scale:** Without a component framework, managing CSS for many "components" (game cards, filters, forms) can become messy. Need a decided methodology and file structure early.
5.  **SPA Routing Edge Cases:** Handling direct URL access, 404s, and scroll restoration with the History API requires careful implementation.

### DEPENDENCIES
6.  **External API for Game Data:** If we go the API route, we are dependent on its uptime, rate limits, and cost (free tier). A fallback static dataset is required.

---

## 4. NEXT ACTIONS

### **Step 1: Establish Foundational Structure (Sprint Goal: "Groundwork")**
- **Action:** Create the core Pentagon Architecture directory and file skeleton.
- **Tasks:**
    1.  Create `/js` directory with subfolders: `/core`, `/services`, `/managers`, `/utils`.
    2.  Create the five core files: `event-bus.js`, `state-manager.js`, `api-client.js` (stub), `local-storage.js`, `user-preferences.js`.
    3.  Create a bare-bones `index.html` with a single `<div id="app">` and links to the core JS.
    4.  Create `app.js` as the main orchestrator that initializes all core systems.
- **Success Criteria:** Console logs from each core module on app start. Event bus can emit/listen.

### **Step 2: Resolve Data Seed Strategy (Sprint Goal: "Data Pipeline")**
- **Action:** Make a final decision on the initial game database and implement the data layer.
- **Tasks:**
    1.  **Research & Decision:** Evaluate 2-3 public game APIs vs. using a static JSON file. Decide by end of week.
    2.  Implement `game-manager.js` with CRUD stubs.
    3.  Implement `local-storage.js` with methods for `getGames`, `saveGame`, etc.
    4.  Create a `data/seed.json` file with ~20 sample game objects (using the defined model).
    5.  Create a `data-init.js` module that populates `localStorage` with seed data if empty.
- **Success Criteria:** App loads and displays an array of 20 game objects from `localStorage`. `game-manager` can fetch and return them.

### **Step 3: Build the First UI Component & Render Loop (Sprint Goal: "First Pixel")**
- **Action:** Connect the state layer to the UI, proving the architecture works.
- **Tasks:**
    1.  Create a simple `ui-controller.js` in `/core`.
    2.  Create a `components/game-card.js` module that returns an HTML string for a game object.
    3.  In `ui-controller`, listen to a state event (e.g., `games:updated`).
    4.  On event, fetch games from state, map them through `game-card`, and render into `#app`.
    5.  Add basic CSS (`styles/main.css`) to make the game card grid presentable.
- **Success Criteria:** A visual grid of game cards appears on the page. Adding a new game via console triggers a re-render.

---
**Next PULSE Update:** After completion of Step 1. Focus will shift to detailed design of the search engine and filter components.