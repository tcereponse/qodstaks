# IMPLEMENTATION PLAN

## Project Overview
**Project:** gzmre (The "Notion of Video Games")  
**Stack:** Vanilla Web (HTML/CSS/JS) with Serverless Backend  
**Architecture:** Pentagon Architecture (5 Layers)  
**Core Principle:** 100% Client-Side First, Offline-Capable SPA  

---

## Phase 1: PROJECT FOUNDATION & CORE ARCHITECTURE
**Objective:** Establish the monorepo structure, core application shell, and essential low-level services that all other components depend on.
**Estimation:** 3 days

### 1.1 Project Initialization & Tooling
- **Task 1.1.1:** Initialize project with Vite and configure tooling.
    - **File:** `/package.json`
    - **Sub-tasks:**
        - Run `npm create vite@latest gzmre-web -- --template vanilla`.
        - Install dev dependencies: `vitest`, `@playwright/test`, `eslint`, `prettier`.
        - Configure `vite.config.js` for build optimization.
        - Set up ESLint and Prettier configs (`.eslintrc.js`, `.prettierrc`).
- **Task 1.1.2:** Create canonical project structure.
    - **Files:** Create all root-level directories: `/components/`, `/widget-sdk/`, `/admin-ui/`, `/styles/`, `/utils/`.
    - **File:** `/README.md` with project overview and setup instructions.

### 1.2 Central Layer (N1) - Application Shell & Routing
- **Task 1.2.1:** Create the main SPA entry point and base HTML structure.
    - **File:** `/index.html`
    - **Sub-tasks:**
        - Set up basic HTML5 structure with viewport and meta tags.
        - Create `<app-root>` container and loading placeholder.
        - Link main CSS and JS files.
- **Task 1.2.2:** Implement the client-side router.
    - **File:** `/router.js`
    - **Sub-tasks:**
        - Create `Router` class supporting History API.
        - Implement route registration (`addRoute(path, handler)`).
        - Add route change detection and handler execution.
        - Integrate with browser back/forward buttons.
- **Task 1.2.3:** Build the main application orchestrator.
    - **File:** `/app-controller.js`
    - **Sub-tasks:**
        - Create `AppController` class as the main singleton.
        - Implement lifecycle methods: `init()`, `start()`, `navigateTo(route)`.
        - Set up initial state loading and service initialization.

### 1.3 Transmission Layer (N2) - Core Communication Systems
- **Task 1.3.1:** Implement the global Event Bus for decoupled communication.
    - **File:** `/event-bus.js`
    - **Sub-tasks:**
        - Create `EventBus` class with `on(event, callback)`, `emit(event, data)`, `off(event, callback)`.
        - Define core application events (`ROUTE_CHANGE`, `DATA_LOADED`, `USER_AUTH_CHANGED`).
- **Task 1.3.2:** Create the global state management store.
    - **File:** `/state-store.js`
    - **Sub-tasks:**
        - Implement a Redux-like store: `createStore(reducer, initialState)`.
        - Add `getState()`, `dispatch(action)`, `subscribe(listener)` methods.
        - Define initial state shape based on Data Models (User, Games, Collection).
- **Task 1.3.3:** Build the UI Manager for transitions and modals.
    - **File:** `/ui-manager.js`
    - **Sub-tasks:**
        - Create `UIManager` class to handle showing/hiding modals, drawers, toasts.
        - Implement smooth page transition animations.
        - Add loading state management.

### 1.4 Microgrid Layer (N4) - Local Data Foundation
- **Task 1.4.1:** Implement the IndexedDB wrapper for local storage.
    - **File:** `/local-database.js`
    - **Sub-tasks:**
        - Create `LocalDatabase` class with connection management.
        - Define object stores for `games`, `collectionEntries`, `users`, `imageGenerationLogs`.
        - Implement CRUD operations with Promises.
- **Task 1.4.2:** Build the Cache Manager for API responses.
    - **File:** `/cache-manager.js`
    - **Sub-tasks:**
        - Create `CacheManager` class with LRU (Least Recently Used) eviction strategy.
        - Implement methods: `set(key, data, ttl)`, `get(key)`, `delete(key)`, `clear()`.
        - Integrate with localStorage for persistence across sessions.

---

## Phase 2: DATA INFRASTRUCTURE & BUSINESS LOGIC
**Objective:** Implement the core data models, business logic, and the sync system between local and cloud data.
**Estimation:** 4 days

### 2.1 Substation Layer (N3) - Core Business Logic
- **Task 2.1.1:** Implement the Game Manager for CRUD operations.
    - **File:** `/game-manager.js`
    - **Sub-tasks:**
        - Create `GameManager` class with methods `create(gameData)`, `update(id, changes)`, `delete(id)`, `findBySlug(slug)`.
        - Add validation logic for the Game data model using Zod schemas.
        - Integrate with `LocalDatabase` for persistence.
- **Task 2.1.2:** Build the Collection Logic module.
    - **File:** `/collection-logic.js`
    - **Sub-tasks:**
        - Create `CollectionLogic` class to manage `CollectionEntry` records.
        - Implement status transitions (`planned` → `playing` → `completed`).
        - Add methods to calculate collection statistics (total games, playtime, completion rate).
- **Task 2.1.3:** Create the Import/Export system.
    - **File:** `/import-export.js`
    - **Sub-tasks:**
        - Implement `exportCollection(format)` supporting JSON and CSV.
        - Implement `importData(file, format)` with validation and error handling.
        - Add compatibility checks for data from platforms like Backloggd.

### 2.2 Data Synchronization & Cloud Communication
- **Task 2.2.1:** Build the Sync Manager for cloud backup.
    - **File:** `/sync-manager.js`
    - **Sub-tasks:**
        - Create `SyncManager` class to handle bidirectional sync between IndexedDB and backend API.
        - Implement conflict resolution strategy (last-write-wins or manual merge).
        - Add offline queue for operations performed without internet.
- **Task 2.2.2:** Implement the WebSocket client for real-time updates.
    - **File:** `/websocket-client.js`
    - **Sub-tasks:**
        - Create `WebSocketClient` class with connection management and auto-reconnect.
        - Handle incoming messages for real-time notifications (e.g., new game added by friend).
        - Integrate with `EventBus` to broadcast updates.

### 2.3 Search & Discovery Engine
- **Task 2.3.1:** Implement the client-side Search Engine.
    - **File:** `/search-engine.js`
    - **Sub-tasks:**
        - Create `SearchEngine` class with full-text search over game titles, descriptions, and tags.
        - Implement advanced filtering by platform, genre, playtime, rating, and custom tags.
        - Add search result ranking and sorting options.
- **Task 2.3.2:** Build the Recommendation Engine.
    - **File:** `/recommendation-engine.js`
    - **Sub-tasks:**
        - Create `RecommendationEngine` class.
        - Implement basic collaborative filtering based on genre/tag overlap within the user's collection.
        - Add "similar to" and "because you played" recommendation logic.

---

## Phase 3: USER INTERFACE & CORE EXPERIENCE
**Objective:** Build the main user interface components, views, and interactive systems (keyboard, theme).
**Estimation:** 5 days

### 3.1 Core UI Components (Web Components)
- **Task 3.1.1:** Create the Game Card component.
    - **File:** `/components/game-card/game-card.js`
    - **Sub-tasks:**
        - Define `<game-card>` Web Component with Shadow DOM.
        - Implement display for cover image, title, platform icons, and user status.
        - Add interactive states (hover, selected) and click handlers.
- **Task 3.1.2:** Build the Collection Grid component.
    - **File:** `/components/collection-grid/collection-grid.js`
    - **Sub-tasks:**
        - Define `<collection-grid>` component for responsive layout (grid/list/compact).
        - Implement virtual scrolling for large collections.
        - Add drag-and-drop for manual sorting.
- **Task 3.1.3:** Create the Filter Sidebar component.
    - **File:** `/components/filter-sidebar/filter-sidebar.js`
    - **Sub-tasks:**
        - Define `<filter-sidebar>` component with collapsible sections.
        - Implement interactive filter controls (checkboxes, sliders for playtime/rating).
        - Connect filter changes to the `SearchEngine` and `EventBus`.

### 3.2 Main Application Views
- **Task 3.2.1:** Implement the Dashboard/Home view.
    - **File:** `/views/dashboard-view.js` (New file)
    - **Sub-tasks:**
        - Create view component that renders key stats (total games, playtime, completion rate).
        - Integrate with `CollectionLogic` to fetch data.
        - Add "Quick Actions" and recent activity feed.
- **Task 3.2.2:** Build the Collection main view.
    - **File:** `/views/collection-view.js` (New file)
    - **Sub-tasks:**
        - Create view that orchestrates the `<collection-grid>` and `<filter-sidebar>`.
        - Handle URL query parameters for pre-filtering (e.g., `?status=playing`).
        - Add a toolbar for view switching and bulk actions.
- **Task 3.2.3:** Implement the Game Detail view.
    - **File:** `/views/game-detail-view.js` (New file)
    - **Sub-tasks:**
        - Create view to display all data for a single game from the `Game` model.
        - Integrate with `ReviewSystem` to show and add reviews.
        - Add buttons to change collection status directly from this view.

### 3.3 User Experience Systems
- **Task 3.3.1:** Implement the global Keyboard Shortcuts system.
    - **File:** `/keyboard-shortcuts.js`
    - **Sub-tasks:**
        - Create `KeyboardShortcuts` class with `register(combo, callback)`.
        - Define core shortcuts (⌘K for command palette, `/` for search, `j/k` for navigation).
        - Add a help modal (`?`) that lists all available shortcuts.
- **Task 3.3.2:** Build the Theme Manager.
    - **File:** `/theme-manager.js`
    - **Sub-tasks:**
        - Create `ThemeManager` class to handle `dark`, `light`, `auto` modes.
        - Store preference in `localStorage`.
        - Apply theme via CSS custom properties (variables) and a `data-theme` attribute on `<html>`.
- **Task 3.3.3:** Create the Review System UI.
    - **File:** `/components/review-editor/review-editor.js`
    - **Sub-tasks:**
        - Define `<review-editor>` Web Component with a markdown editor and star rating input.
        - Implement live preview for markdown.
        - Connect to the `review-system.js` business logic.

---

## Phase 4: ADVANCED FEATURES & INTEGRATIONS
**Objective:** Implement all advanced features: image generation, notifications, SDK, admin UI, and external integrations.
**Estimation:** 6 days

### 4.1 MANDATORY FEATURE: Image Generation System
- **Task 4.1.1:** Implement the Image Generator core logic.
    - **File:** `/image-generator.js`
    - **Sub-tasks:**
        - Create `ImageGenerator` class.
        - Implement `generateBanner(template, data)` method using the Canvas API.
        - Design templates for `collection_banner`, `game_card`, `stats_share`.
        - Add configuration options (theme, layout, colors, watermark).
- **Task 4.1.2:** Build the Image Generation UI and flow.
    - **File:** `/components/image-generator-ui/image-generator-ui.js` (New file)
    - **Sub-tasks:**
        - Create a modal interface for selecting templates and customizing options.
        - Add a preview pane showing a live canvas preview.
        - Implement the download and share (copy link) functionality.
        - Log each generation to `LocalDatabase` (`ImageGenerationLog` model).

### 4.2 Notification & Communication Hub
- **Task 4.2.1:** Implement the Notification Center.
    - **File:** `/notification-center.js`
    - **Sub-tasks:**
        - Create `NotificationCenter` class for in-app toast notifications.
        - Integrate with the Push API (via Service Worker) for browser notifications.
        - Add notification preferences and a notification history panel.
- **Task 4.2.2:** Build external notification integrations.
    - **File:** `/telegram-bot.js`
        - Create logic to send alerts to a Telegram chat via the Bot API. Requires user to provide `chat_id`.
    - **File:** `/discord-webhook.js`
        - Create logic to post formatted messages to a Discord channel via webhooks.
    - **Sub-tasks for both:**
        - Connect to `EventBus` to listen for events like `GAME_COMPLETED` or `REVIEW_POSTED`.
        - Add user settings UI to configure these connections.

### 4.3 Widget SDK & Embed System
- **Task 4.3.1:** Build the embeddable Web Component Widget.
    - **File:** `/widget-sdk/widget-component.js`
    - **Sub-tasks:**
        - Define `<gzmre-collection-widget>` Web Component.
        - Implement attributes for configuration (`user-id`, `layout`, `max-games`).
        - Style the widget to be isolated and responsive.
- **Task 4.3.2:** Create the public API wrapper and loader script.
    - **File:** `/widget-sdk/api-wrapper.js`
        - Create a namespaced global API (`window.gzmreWidget`) for developers.
    - **File:** `/widget-sdk/embed.js`
        - Create a lightweight loader script that injects the widget component.
    - **Sub-tasks:**
        - Document the SDK in a `/widget-sdk/README.md`.

### 4.4 Admin Interface
- **Task 4.4.1:** Build the Admin UI foundation.
    - **File:** `/admin-ui/admin-router.js` (New file)
        - Create a separate router for `/admin/*` routes, protected by an auth check.
- **Task 4.4.2:** Implement User Management view.
    - **File:** `/admin-ui/user-management/user-management-view.js` (New file)
    - **Sub-tasks:**
        - Create a table listing users with filtering and pagination.
        - Add actions to edit user roles, subscription tier, and ban users.
- **Task 4.4.3:** Implement Content Moderation view.
    - **File:** `/admin-ui/content-moderation/content-moderation-view.js` (New file)
        - Create interface to review and moderate user-generated content (reviews, tags).

### 4.5 Analytics & Background Tasks
- **Task 4.5.1:** Implement the Analytics Tracker.
    - **File:** `/analytics-tracker.js`
    - **Sub-tasks:**
        - Create privacy-friendly tracking, respecting user preferences.
        - Log key events (`page_view`, `game_added`, `image_generated`) to a backend endpoint or Plausible.
- **Task 4.5.2:** Build the Cron Scheduler for periodic tasks.
    - **File:** `/cron-scheduler.js`
    - **Sub-tasks:**
        - Create `CronScheduler` class using `setInterval` for client-side tasks.
        - Schedule tasks like cache cleanup, local database backup, and sync attempts.

---

## Phase 5: BACKEND SERVICES & AUTHENTICATION
**Objective:** Set up the serverless backend, authentication, database, and file storage integrations.
**Estimation:** 4 days

### 5.1 Authentication & User Management
- **Task 5.1.1:** Integrate Authentication Provider (Clerk/NextAuth).
    - **File:** `/auth.js` (New file)
    - **Sub-tasks:**
        - Initialize the auth client SDK.
        - Create login/logout buttons and user profile component.
        - Listen to auth state changes and update `state-store` and `LocalDatabase`.
        - Protect admin routes by checking user role.
- **Task 5.1.2:** Implement user profile management.
    - **File:** `/user-manager.js` (New file)
    - **Sub-tasks:**
        - Create logic to fetch and update the `User` data model from the backend.
        - Handle uploading avatar images via `file-upload.js`.

### 5.2 Backend API & Database
- **Task 5.2.1:** Set up Supabase Project and define database schema.
    - **Action:** Create tables in Supabase SQL Editor matching the Data Models (`games`, `collection_entries`, `users`, `image_generation_logs`).
    - **Action:** Set up Row Level Security (RLS) policies.
- **Task 5.2.2:** Create serverless functions (Vercel/Netlify) for core operations.
    - **File:** `/api/` directory (New server-side code)
        - `sync-collection.js`: Endpoint for the `SyncManager` to push/pull data.
        - `generate-image.js`: Endpoint that uses backend Canvas libraries for more complex image generation (optional fallback).
        - `webhook-discord.js`: Server-side handler for Discord interactions.

### 5.3 File Storage & Payments
- **Task 5.3.1:** Implement File Upload to Cloudflare R2/S3.
    - **File:** `/file-upload.js`
    - **Sub-tasks:**
        - Create `FileUpload` class to handle generating pre-signed URLs for direct browser upload.
        - Integrate with game cover image and user avatar uploads.
- **Task 5.3.2:** Integrate Stripe for subscriptions.
    - **File:** `/payments.js` (New file)
    - **Sub-tasks:**
        - Load Stripe.js and Elements for credit card input.
        - Create UI for upgrading to "Pro" tier.
        - Handle checkout session creation and post-payment webhook to update user `subscription` tier.

---

## Phase 6: WIRING, TESTING, POLISH & DEPLOYMENT
**Objective:** Connect all components, write comprehensive tests, perform final polish, and deploy the application.
**Estimation:** 3 days

### 6.1 System Wiring & Initialization
- **Task 6.1.1:** Create the main application initialization sequence.
    - **File:** `/main.js` (New entry point, called from `index.html`)
    - **Sub-tasks:**
        - Import all core managers and controllers.
        - Write the `initApp()` function that:
            1. Initializes `LocalDatabase` and `StateStore`.
            2. Checks auth state via `auth.js`.
            3. Initializes `Router`, `EventBus`, `UIManager`, `ThemeManager`, `KeyboardShortcuts`.
            4. Starts the `AppController` and renders the initial view.
- **Task 6.1.2:** Ensure all cross-component dependencies are resolved.
    - **Action:** Verify `SyncManager` talks to `LocalDatabase` and backend API.
    - **Action:** Verify `SearchEngine` filters update the `CollectionGrid` via `EventBus`.
    - **Action:** Verify `ImageGenerator` logs results to `LocalDatabase`.

### 6.2 Testing Strategy
- **Task 6.2.1:** Write unit tests for core business logic.
    - **Files:** `/*.test.js` alongside core modules.
    - **Scope:** Test `game-manager.js`, `collection-logic.js`, `search-engine.js` with Vitest.
- **Task 6.2.2:** Write end-to-end tests for critical user flows.
    - **Files:** `/e2e/` directory.
    - **Scope:** Use Playwright to test "add a game to collection", "generate an image", "use search filter".
- **Task 6.2.3:** Performance and Accessibility audit.
    - **Action:** Run Lighthouse CI and axe-core accessibility checks.
    - **Action:** Optimize bundle size and ensure Core Web Vitals targets are met.

### 6.3 Polish & Deployment
- **Task 6.3.1:** Final UI/UX polish.
    - **Action:** Review all transitions, loading states, and error messages.
    - **Action:** Ensure full keyboard navigation and screen reader compatibility.
    - **File:** Create a comprehensive `/styles/utility.css` for consistent spacing, typography, and colors.
- **Task 6.3.2:** Configure deployment.
    - **File:** `vite.config.js` - Optimize for production (`minify`, `chunking`).
    - **Action:** Set up GitHub Actions for CI/CD (run tests, build, deploy to GitHub Pages/Netlify/Vercel).
    - **File:** Create `netlify.toml` / `vercel.json` for serverless function routing and headers.
- **Task 6.3.3:** Create documentation and launch checklist.
    - **File:** `/docs/` directory with `USER_GUIDE.md` and `DEVELOPER.md`.
    - **Action:** Final verification of all features from the blueprint.

---
**TOTAL ESTIMATED DURATION:** 25 days

**Success Criteria:** A fully functional, offline-capable web application where a user can manage their game collection, discover new games, generate shareable images, and access their data from any device, all through a fast, keyboard-driven interface.