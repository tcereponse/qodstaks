# IMPLEMENTATION PLAN

## Project: gamezz
**Stack:** Vanilla Web (HTML, CSS, JavaScript)
**Primary Feature:** Image Generation for Games
**Total Estimated Time:** 12-15 days

---

## Phase 1: PROJECT FOUNDATION & CORE ARCHITECTURE
**Objective:** Establish the fundamental project structure, core state management, and the basic UI shell.
**Estimation: 2-3 days**

### Task 1.1: Initialize Project Structure & Tooling
*   **Description:** Create the canonical file structure and install development dependencies.
*   **Deliverables:**
    *   `package.json` with `live-server`, `prettier`, and `eslint` dev dependencies.
    *   Root files: `index.html`, `style.css`, `script.js`.
    *   Directory structure: `/assets/css/`, `/assets/js/`, `/assets/img/`, `/components/`, `/services/`.
*   **Sub-tasks:**
    1.  Run `npm init -y`.
    2.  Install dev dependencies: `npm install --save-dev live-server prettier eslint`.
    3.  Create all directories and empty root files.
    4.  Configure `.prettierrc` and `.eslintrc.json` for basic code formatting.

### Task 1.2: Implement Core State Management & Event System (Pentagon Levels 2 & 5)
*   **Description:** Build the central nervous system for the app: a global state manager and an event bus for inter-module communication.
*   **Deliverables:**
    *   `/services/state-manager.js`: Singleton class managing global app state (games, collections, UI state).
    *   `/services/event-bus.js`: Simple pub/sub system for decoupled communication.
    *   `/services/session-manager.js`: Manages user session data in localStorage.
    *   `/services/user-preferences.js`: Manages user settings (theme, filters).
*   **Sub-tasks:**
    1.  Implement `EventBus` class with `on`, `off`, `emit` methods.
    2.  Implement `StateManager` class following Observer pattern. Initial state should include `games: []`, `collections: []`, `ui: { view: 'home', isLoading: false }`.
    3.  Implement `SessionManager` to save/load state from `localStorage`.
    4.  Wire `StateManager` to `EventBus` so state changes emit events.

### Task 1.3: Build SPA Router & Application Shell (Pentagon Level 1)
*   **Description:** Create a single-page application router and the basic page layout (header, main, footer).
*   **Deliverables:**
    *   `index.html`: Basic structure with `<header>`, `<main id="app">`, `<footer>`.
    *   `/services/router.js`: Handles URL changes and renders views into `#app`.
    *   `/components/header.js` & `/components/footer.js`: Reusable navigation and footer components.
*   **Sub-tasks:**
    1.  Create `Router` class that uses `window.history` API.
    2.  Define route map (e.g., `'/' -> homeView`, `'/game/:id' -> gameDetailView`).
    3.  Build `Header` component with logo and placeholder nav links (Home, Browse, Collections).
    4.  Build `Footer` component.
    5.  In `script.js`, initialize Router and render Header/Footer.

---

## Phase 2: DATA LAYER & CORE BUSINESS LOGIC
**Objective:** Implement the data models, persistence layer, and the core logic for managing games and collections.
**Estimation: 3-4 days**

### Task 2.1: Implement Data Models & Local Persistence (Pentagon Level 4)
*   **Description:** Create the core data structures and a service to manage them in `localStorage`.
*   **Deliverables:**
    *   `/services/local-storage.js`: Service with CRUD methods for `games`, `collections`, and `generatedImages`.
    *   `/services/cache-manager.js`: Simple in-memory cache for frequently accessed data.
    *   Seed data: A sample array of `Game` and `UserCollection` objects in `/services/seed-data.js`.
*   **Sub-tasks:**
    1.  Define `Game`, `UserCollection`, and `GeneratedImage` model structures (as per blueprint).
    2.  Implement `LocalStorageService` with `getAllGames()`, `saveGame(game)`, `deleteGame(id)`, etc.
    3.  Implement `CacheManager` to store recent searches or game lists.
    4.  Create seed data for at least 10-15 sample games across various genres and platforms.
    5.  Integrate with `StateManager` on app start to load data from localStorage/seed.

### Task 2.2: Build Core Business Logic Services (Pentagon Level 3)
*   **Description:** Develop the main engines that power the app's functionality.
*   **Deliverables:**
    *   `/services/game-manager.js`: Central service for all game-related operations (create, read, update, delete).
    *   `/services/collection-manager.js`: Service for managing user game collections.
    *   `/services/search-engine.js`: Fast, client-side search and filtering engine.
*   **Sub-tasks:**
    1.  Implement `GameManager`. Its methods should interact with `LocalStorageService` and update the `StateManager`.
    2.  Implement `CollectionManager` with logic to add/remove games from collections.
    3.  Implement `SearchEngine` class as per blueprint. Include `buildIndex()` and `search(query, filters)`. Support filters for `genres`, `platforms`, and `rating`.
    4.  Ensure all managers emit appropriate events via the `EventBus` on data changes.

---

## Phase 3: USER INTERFACE & CORE VIEWS
**Objective:** Build the primary user interfaces for browsing, searching, and viewing games and collections.
**Estimation: 3-4 days**

### Task 3.1: Implement Game Gallery & List Views
*   **Description:** Create the main pages for users to discover games.
*   **Deliverables:**
    *   `/views/home-view.js`: The dashboard/landing page, featuring featured games and quick stats.
    *   `/views/browse-view.js`: The main game browsing page with a gallery/list layout.
    *   `/components/game-card.js`: A reusable component to display a game's title, platform icons, genre tags, and a cover image placeholder.
*   **Sub-tasks:**
    1.  Build `GameCard` component. It should accept a `game` object and render its key info.
    2.  Build `BrowseView`. It should fetch games from `StateManager`, render them as `GameCard`s, and include a placeholder for the search/filter UI.
    3.  Build `HomeView` with a hero section and a grid of "Recently Added" games.
    4.  Register these views with the `Router`.

### Task 3.2: Build Search, Filter, and Game Detail UI
*   **Description:** Create the interactive components for refining searches and viewing game details.
*   **Deliverables:**
    *   `/components/search-filter-bar.js`: A combined component with a search input and filter dropdowns (genre, platform).
    *   `/views/game-detail-view.js`: A detailed view for a single game, displaying all its metadata.
*   **Sub-tasks:**
    1.  Build `SearchFilterBar`. Typing in the search box should trigger `SearchEngine.search()` and update the `BrowseView` results in real-time.
    2.  Implement filter dropdowns. Their changes should also trigger a new search.
    3.  Build `GameDetailView`. It should fetch a game by ID from the route parameter and display all fields from the `Game` model in a clean layout.
    4.  Add an "Edit" button placeholder and a "Add to Collection" dropdown to the detail view.

### Task 3.3: Implement Collections Management UI
*   **Description:** Allow users to view, create, and manage their game collections.
*   **Deliverables:**
    *   `/views/collections-view.js`: Overview page listing all user collections.
    *   `/views/collection-detail-view.js`: Page showing the games within a specific collection.
    *   `/components/collection-modal.js`: A modal/form for creating or editing a collection.
*   **Sub-tasks:**
    1.  Build `CollectionsView` to list `UserCollection` items.
    2.  Build `CollectionDetailView` to show a collection's games using `GameCard` components.
    3.  Build `CollectionModal` component with form fields for name, description, and privacy.
    4.  Wire the modal to the `CollectionManager` for save/update operations.

---

## Phase 4: IMAGE GENERATION FEATURE & ADVANCED UI
**Objective:** Implement the mandatory image generation system and polish the UI with advanced interactions.
**Estimation: 3-4 days**

### Task 4.1: Implement Image Generation Service & Fallback System
*   **Description:** Build the core `ImageGenerator` service as specified in the blueprint, including caching and fallback logic.
*   **Deliverables:**
    *   `/services/image-generator.js`: The `ImageGenerator` class with `generateForGame(gameData)`, `createPrompt()`, and `getFallbackImage()` methods.
    *   A set of fallback genre images in `/assets/img/fallback/` (rpg.jpg, fps.jpg, adventure.jpg, default.jpg).
    *   Integration of generated/fallback images into the `GameCard` and `GameDetailView`.
*   **Sub-tasks:**
    1.  Implement the `ImageGenerator` class exactly as outlined in the blueprint's "Skill : Image Generation Pipeline".
    2.  Create or source placeholder fallback images for major genres.
    3.  Modify the `GameCard` component: if a game has no `coverImage`, call `imageGenerator.generateForGame(game)` and display the result.
    4.  Add a "Generate Cover" button to the `GameDetailView` for manual triggering.

### Task 4.2: Create UI for Managing Generated Images
*   **Description:** Provide an interface to view and manage AI-generated images for a game.
*   **Deliverables:**
    *   `/views/game-images-view.js`: A gallery view showing all generated images for a specific game.
    *   `/components/image-generator-panel.js`: A control panel within the game detail or edit view to trigger generation with custom prompts.
*   **Sub-tasks:**
    1.  Build `GameImagesView` accessible from the `GameDetailView`. It should list `GeneratedImage` records from `LocalStorageService`.
    2.  Build `ImageGeneratorPanel`. It should display the auto-generated prompt and allow the user to modify it before sending.
    3.  *(For MVP, the "send" action will just save a new `GeneratedImage` record with the fallback image URL. Integration with a real AI API is a future step.)*
    4.  Ensure the `ImageGenerator` service saves successful generations to the `GeneratedImage` model in localStorage.

### Task 4.3: Polish UI & Enhance User Experience
*   **Description:** Improve the visual design, responsiveness, and add interactive feedback.
*   **Deliverables:**
    *   Enhanced `style.css` with a complete design system (colors, typography, spacing).
    *   Responsive design that works on mobile, tablet, and desktop.
    *   Loading states, empty states, and user feedback (toasts/notifications).
    *   `/services/ui-state.js`: Dedicated service for managing UI-specific state (modals, loading, notifications).
*   **Sub-tasks:**
    1.  Flesh out `style.css` with CSS variables for theming and responsive breakpoints.
    2.  Make all views (`BrowseView`, `GameDetailView`, etc.) fully responsive.
    3.  Implement a toast notification system triggered via `EventBus`.
    4.  Create `UIManager` service to control modals, loaders, and notifications, updating a `ui` state in the `StateManager`.

---

## Phase 5: TESTING, OPTIMIZATION & DEPLOYMENT PREP
**Objective:** Ensure application quality, performance, and prepare for static hosting.
**Estimation: 1-2 days**

### Task 5.1: Implement Client-Side Validation & Error Handling
*   **Description:** Add robust validation to forms and graceful error handling throughout the app.
*   **Deliverables:**
    *   Form validation in `CollectionModal` and future game edit forms.
    *   Global error handler in `script.js` to catch and log unexpected errors.
    *   User-friendly error messages displayed in the UI.
*   **Sub-tasks:**
    1.  Add validation logic (required fields, length checks) to all form submissions.
    2.  Wrap async operations (like `LocalStorageService` calls) in try-catch blocks.
    3.  Display errors to the user via the toast notification system.

### Task 5.2: Performance Optimization & Final Checks
*   **Description:** Audit and improve performance, and conduct cross-browser testing.
*   **Deliverables:**
    *   Optimized bundle (minified CSS/JS for production).
    *   Performance audit report (using Lighthouse).
    *   Confirmed functionality in Chrome, Firefox, and Safari.
*   **Sub-tasks:**
    1.  Implement simple image lazy-loading for `GameCard` components.
    2.  Review `SearchEngine` and `CacheManager` for efficiency.
    3.  Run Lighthouse audits and address critical issues.
    4.  Test core user flows in multiple browsers.

### Task 5.3: Prepare for Deployment & Create Documentation
*   **Description:** Generate production-ready files and basic documentation for users and future developers.
*   **Deliverables:**
    *   A `build/` or `dist/` directory containing minified, production-ready code.
    *   `README.md` with project overview, setup instructions, and feature guide.
    *   `DEPLOYMENT.md` with steps to deploy to a static host (Netlify, Vercel, GitHub Pages).
*   **Sub-tasks:**
    1.  Create a simple build script (`npm run build`) that copies and minifies HTML, CSS, and JS.
    2.  Write comprehensive `README.md`.
    3.  Document the public API of key services (`StateManager`, `EventBus`, `GameManager`, `ImageGenerator`) using JSDoc comments.