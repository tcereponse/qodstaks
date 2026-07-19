# IMPLEMENTATION PLAN - v2canvas

## Project Overview
**Goal:** Build a monorepo-based React application that parses canvas JSON into pixel-perfect, interactive NextUI components with real-time notifications and a comprehensive admin dashboard.
**Architecture:** Pentagon 2.0 (5-level separation of concerns)
**Stack:** React 18 + TypeScript + Vite, NextUI, Zustand, Prisma, NextAuth, Express.js
**Monorepo Manager:** pnpm workspaces

---

## Phase 1: PROJECT FOUNDATION & MONOREPO SETUP
**Objective:** Establish the monorepo structure, shared tooling, core TypeScript configurations, and the Pentagon 2.0 architectural skeleton.
**Estimation:** 2 days

### Task 1.1: Initialize Monorepo & Workspaces
- **File:** `package.json` (root), `pnpm-workspace.yaml`
- **Sub-tasks:**
    1. Create root `package.json` with monorepo scripts (`dev`, `build`, `lint`, `test`).
    2. Create `pnpm-workspace.yaml` defining `apps` and `packages` directories.
    3. Create base `tsconfig.json` and `tsconfig.base.json` for shared TypeScript settings.
    4. Create `.eslintrc.js`, `.prettierrc` for consistent code style.
    5. Create `tailwind.config.js` with NextUI preset and glassmorphism theme tokens.
    6. Create `vite.config.ts` at root for shared Vite config.

### Task 1.2: Create Shared Packages
- **File:** `packages/design-system/package.json`, `packages/canvas-parser/package.json`, `packages/notification-service/package.json`
- **Sub-tasks:**
    1. **Design System Package:** Initialize with NextUI, Framer Motion, and Tailwind. Export design tokens (`colors`, `effects`, `spacing`) and `componentMap`.
    2. **Canvas Parser Package:** Set up TypeScript project with empty interfaces (`CanvasComponent`, `CanvasComponentModel`).
    3. **Notification Service Package:** Initialize with interfaces (`PushNotification`, `NotificationModel`, `NotificationPreferenceModel`).

### Task 1.3: Setup Pentagon 2.0 Directory Skeleton
- **File:** `apps/v2canvas-app/src/` directory structure
- **Sub-tasks:**
    1. Create the 5-level directory structure: `gateway/`, `transmission/`, `substation/`, `microgrid/`, `enduser/`.
    2. Within each, create placeholder `index.ts` files and sub-directories as per blueprint.
    3. Create `apps/v2canvas-app/vite.config.ts` extending root config.

### Task 1.4: Core Documentation & Contracts
- **File:** `.tiger/LLMDOC/INTERFACE_CONTRACTS.md`, `.tiger/LLMDOC/DATA_SCHEMA.md`, `.tiger/LLMDOC/UI_ATOMIC_CATALOG.md`, `.tiger/LLMDOC/DECISION_LOG.md`, `.tiger/LLMDOC/VALIDATION_CHECKLIST.md`
- **Sub-tasks:**
    1. Populate each documentation file with content from the blueprint.
    2. Ensure TypeScript interfaces are exact copies from the blueprint.

---

## Phase 2: INFRASTRUCTURE & BACKEND SERVICES
**Objective:** Implement the database schema, authentication, core backend services (Express.js), and real-time WebSocket foundation.
**Estimation:** 3 days

### Task 2.1: Database Schema & Prisma Setup
- **File:** `apps/v2canvas-app/prisma/schema.prisma`
- **Sub-tasks:**
    1. Define models: `CanvasComponent`, `ComponentInteraction`, `Notification`, `NotificationPreference`, `AdminUser`, `AdminAction`, `AdminMetrics`.
    2. Add relations as per the ER diagram in DATA_SCHEMA.md.
    3. Run `prisma generate` to create TypeScript client.
    4. Create seed script for initial admin user.

### Task 2.2: Authentication & Authorization (NextAuth)
- **File:** `apps/v2canvas-app/src/gateway/providers/AuthProvider.tsx`, `apps/v2canvas-app/src/pages/api/auth/[...nextauth].ts`
- **Sub-tasks:**
    1. Configure NextAuth with Prisma adapter (Credentials & Google providers).
    2. Define session callback and JWT strategy.
    3. Create `useAuth` hook for easy access to session and role.
    4. Create protected route HOC (`withAuth`).

### Task 2.3: Express.js Backend & API Structure
- **File:** `apps/v2canvas-app/src/server/` (Express server)
- **Sub-tasks:**
    1. Create `server.ts` with Express, CORS, JSON parsing, logging middleware.
    2. Implement global error handling middleware.
    3. Create modular route structure: `routes/canvas/`, `routes/notifications/`, `routes/admin/`.
    4. Create controller skeletons for each route.
    5. Implement Prisma client singleton with connection pooling.

### Task 2.4: Real-time Foundation (WebSocket)
- **File:** `apps/v2canvas-app/src/transmission/websocket/WebSocketServer.ts`
- **Sub-tasks:**
    1. Set up WebSocket server (using `ws`) integrated with Express.
    2. Implement connection management, heartbeat, and graceful disconnect.
    3. Create client-side WebSocket hook (`useWebSocket`).

---

## Phase 3: CORE CANVAS ENGINE & STATE MANAGEMENT
**Objective:** Build the heart of the application: the canvas parser, interaction engine, and global state management (Zustand).
**Estimation:** 3 days

### Task 3.1: Canvas Parser Implementation
- **File:** `packages/canvas-parser/src/index.ts`, `packages/canvas-parser/src/parser.ts`
- **Sub-tasks:**
    1. Implement `parseCanvasJson(json: any): CanvasComponentModel[]`.
    2. Create mapping logic from canvas `type` to NextUI component (using `componentMap`).
    3. Implement style transformation: canvas styles -> React `CSSProperties`.
    4. Write unit tests for parser with sample canvas JSON.

### Task 3.2: Interaction Handler & Event Bus
- **File:** `apps/v2canvas-app/src/transmission/interaction-handler/InteractionEngine.ts`, `apps/v2canvas-app/src/transmission/event-bus/EventBus.ts`
- **Sub-tasks:**
    1. Create a global event bus (Singleton) using `EventEmitter` or custom pub/sub.
    2. Implement `InteractionEngine` that listens to events and executes bindings (`navigate`, `openUrl`, `updateStore`, etc.).
    3. Create hook `useInteraction(componentId, interactions)` to attach triggers to components.

### Task 3.3: State Management (Zustand Stores)
- **File:** `apps/v2canvas-app/src/microgrid/store/`
- **Sub-tasks:**
    1. Create `useCanvasStore` for managing canvas components and state.
    2. Create `useNotificationStore` for in-app notifications.
    3. Create `useAdminStore` for admin panel state.
    4. Implement persistence middleware for selected stores to `localStorage`/`indexedDB`.

### Task 3.4: Core React Hooks
- **File:** `apps/v2canvas-app/src/enduser/hooks/`
- **Sub-tasks:**
    1. `useCanvas()`: hook to fetch and parse canvas data.
    2. `useGlassmorphism()`: hook to apply glassmorphism styles dynamically.
    3. `useComponentRegistry()`: hook to register/deregister components for interaction tracking.

---

## Phase 4: PUSH NOTIFICATION SYSTEM (MANDATORY FEATURE)
**Objective:** Implement a full-stack, real-time push notification system with user preferences, delivery channels (in-app, push, email, SMS), and a management API.
**Estimation:** 3 days

### Task 4.1: Notification Service Package
- **File:** `packages/notification-service/src/NotificationService.ts`, `packages/notification-service/src/channels/`
- **Sub-tasks:**
    1. Implement `NotificationService` class (Factory pattern) with methods `send()`, `schedule()`, `cancel()`.
    2. Create channel strategies: `InAppChannel`, `PushChannel` (Web Push), `EmailChannel` (Nodemailer), `SMSChannel` (Twilio stub).
    3. Implement user preference checking before delivery.
    4. Add quiet hours support.

### Task 4.2: Push Notification Backend (Web Push)
- **File:** `apps/v2canvas-app/src/server/services/PushNotificationService.ts`, `public/sw.js`
- **Sub-tasks:**
    1. Generate VAPID keys and store in environment variables.
    2. Create API endpoint `POST /api/notifications/push/subscribe` to save subscription.
    3. Implement `PushNotificationService` that sends payloads via `web-push` library.
    4. Create service worker (`sw.js`) to handle push events and show notifications.

### Task 4.3: Notification REST API & WebSocket Integration
- **File:** `apps/v2canvas-app/src/server/routes/notifications.ts`, `apps/v2canvas-app/src/server/controllers/notificationController.ts`
- **Sub-tasks:**
    1. Create CRUD endpoints for notifications (`GET /notifications`, `POST /notifications`, `PATCH /notifications/:id/read`).
    2. Create endpoints for user preferences (`GET/PUT /notifications/preferences`).
    3. Integrate with WebSocket: broadcast new notifications to connected clients in real-time.
    4. Add rate limiting and idempotency keys for notification sends.

### Task 4.4: Frontend Notification Components & Hooks
- **File:** `apps/v2canvas-app/src/enduser/components/notifications/NotificationBell.tsx`, `apps/v2canvas-app/src/enduser/components/notifications/NotificationList.tsx`, `apps/v2canvas-app/src/enduser/hooks/useNotifications.ts`
- **Sub-tasks:**
    1. Create `NotificationBell` with badge count.
    2. Create `NotificationList` modal to display notifications with mark-as-read.
    3. Implement `useNotifications` hook to fetch, listen via WebSocket, and manage local state.
    4. Create `NotificationPreferences` settings panel.

---

## Phase 5: ADMIN UI DASHBOARD (MANDATORY FEATURE)
**Objective:** Build a comprehensive admin dashboard with analytics, user management, notification management, and system monitoring.
**Estimation:** 3 days

### Task 5.1: Admin Layout & Protected Routes
- **File:** `apps/v2canvas-app/src/enduser/pages/admin/AdminLayout.tsx`, `apps/v2canvas-app/src/enduser/pages/admin/index.tsx`
- **Sub-tasks:**
    1. Create `AdminLayout` with sidebar navigation (NextUI `Sidebar`).
    2. Implement route protection based on `admin` role and permissions.
    3. Create dashboard landing page with summary cards.

### Task 5.2: Analytics & Metrics Dashboard
- **File:** `apps/v2canvas-app/src/enduser/pages/admin/analytics.tsx`, `apps/v2canvas-app/src/server/services/AdminAnalyticsService.ts`
- **Sub-tasks:**
    1. Create `AdminAnalyticsService` to aggregate metrics (users, canvas renders, notifications, performance).
    2. Implement API endpoint `GET /admin/metrics` with period filter.
    3. Build dashboard with charts (using `recharts` or `visx`):
        - User growth line chart.
        - Notification status pie chart.
        - Performance metrics gauge.
    4. Add date range picker for custom periods.

### Task 5.3: User & Content Management
- **File:** `apps/v2canvas-app/src/enduser/pages/admin/users.tsx`, `apps/v2canvas-app/src/enduser/pages/admin/canvas-editor.tsx`
- **Sub-tasks:**
    1. Create user management table (NextUI `Table`) with search, filter, role assignment.
    2. Implement `PATCH /admin/users/:id` to update roles/permissions.
    3. Build canvas editor interface to upload/edit canvas JSON and preview.
    4. Add audit log table for admin actions.

### Task 5.4: Notification Management & Broadcast
- **File:** `apps/v2canvas-app/src/enduser/pages/admin/notifications.tsx`
- **Sub-tasks:**
    1. Create interface to send broadcast notifications to all/users segment.
    2. Implement notification history table with filters (type, status, date).
    3. Add manual retry for failed notifications.
    4. Create system alert configuration panel.

---

## Phase 6: FRONTEND UI & COMPONENT LIBRARY
**Objective:** Implement the main application UI, canvas renderer, glassmorphism effects, and responsive design.
**Estimation:** 3 days

### Task 6.1: Theme Provider & Glassmorphism
- **File:** `apps/v2canvas-app/src/gateway/providers/ThemeProvider.tsx`, `packages/design-system/src/glassmorphism.ts`
- **Sub-tasks:**
    1. Create `ThemeProvider` wrapping NextUI `NextUIProvider`.
    2. Implement glassmorphism utility functions (`createGlassStyle`, `applyBlur`).
    3. Extend Tailwind config with glassmorphism utilities.

### Task 6.2: Canvas Renderer Component
- **File:** `apps/v2canvas-app/src/enduser/components/canvas/CanvasRenderer.tsx`
- **Sub-tasks:**
    1. Create `CanvasRenderer` that takes `CanvasComponentModel[]` and renders each.
    2. Use `componentMap` to resolve NextUI components.
    3. Apply styles and attach interactions via `useInteraction` hook.
    4. Implement virtualization for large canvases (`react-virtual`).

### Task 6.3: Main Application Pages
- **File:** `apps/v2canvas-app/src/enduser/pages/CanvasView.tsx`, `apps/v2canvas-app/src/enduser/pages/Profile.tsx`
- **Sub-tasks:**
    1. Build `CanvasView` page that fetches canvas ID from URL and renders `CanvasRenderer`.
    2. Create `Profile` page for users to manage notification preferences.
    3. Implement responsive layout (desktop 1920px+, mobile 375px+).

### Task 6.4: Reusable Component Library
- **File:** `packages/design-system/src/components/`
- **Sub-tasks:**
    1. Create `GlassCard`, `GlassButton`, `GlassModal` with consistent glassmorphism.
    2. Build `LoadingSpinner`, `ErrorBoundary`, `EmptyState` components.
    3. Export all components from design-system package.

---

## Phase 7: INTEGRATIONS & ADVANCED FEATURES
**Objective:** Add AI integrations, audio transcription, SDK/widget, cron jobs, and multi-tenant support.
**Estimation:** 4 days

### Task 7.1: AI Integration (Canvas Analysis)
- **File:** `apps/v2canvas-app/src/server/services/AICanvasAnalyzer.ts`
- **Sub-tasks:**
    1. Integrate OpenAI API to analyze canvas JSON for accessibility, performance suggestions.
    2. Create endpoint `POST /api/canvas/:id/analyze`.
    3. Implement caching of analysis results.

### Task 7.2: Audio Transcription Service
- **File:** `apps/v2canvas-app/src/server/services/TranscriptionService.ts`
- **Sub-tasks:**
    1. Integrate with speech-to-text API (e.g., Deepgram, AssemblyAI).
    2. Create endpoint `POST /api/transcribe` that accepts audio file.
    3. Store transcription results and link to canvas components.

### Task 7.3: SDK / Embeddable Widget
- **File:** `packages/v2canvas-sdk/` (new package)
- **Sub-tasks:**
    1. Create SDK that exports `renderCanvas(elementId, canvasJson)`.
    2. Build standalone widget script that can be embedded in third-party sites.
    3. Implement secure token-based authentication for SDK.

### Task 7.4: Cron Jobs & Background Tasks
- **File:** `apps/v2canvas-app/src/server/cron/`
- **Sub-tasks:**
    1. Set up `node-cron` to run periodic jobs.
    2. Jobs: Cleanup old notifications, aggregate daily metrics, send digest notifications.
    3. Implement job logging and failure alerts.

### Task 7.5: Multi-tenant Support
- **File:** `apps/v2canvas-app/src/server/middleware/tenantMiddleware.ts`
- **Sub-tasks:**
    1. Add `tenantId` to all relevant models (Canvas, Notification, Admin).
    2. Create middleware to resolve tenant from subdomain or JWT claim.
    3. Scope all database queries by `tenantId`.

---

## Phase 8: WIRING, TESTING & POLISH
**Objective:** Connect all layers, write comprehensive tests, perform optimization, and finalize deployment configuration.
**Estimation:** 3 days

### Task 8.1: Pentagon Layer Wiring
- **File:** `apps/v2canvas-app/src/App.tsx`, `apps/v2canvas-app/src/main.tsx`
- **Sub-tasks:**
    1. Compose all providers (Theme, Auth, WebSocket, Stores) in `App.tsx`.
    2. Initialize event bus and interaction engine at app start.
    3. Ensure data flows correctly: Gateway → Transmission → Substation → Microgrid → EndUser.

### Task 8.2: Comprehensive Testing
- **File:** Test files throughout monorepo
- **Sub-tasks:**
    1. Unit tests for `canvas-parser`, `notification-service`, stores, hooks (Jest).
    2. Integration tests for API endpoints (Supertest).
    3. Component tests for critical UI (React Testing Library).
    4. E2E test for canvas rendering and interaction (Cypress).

### Task 8.3: Performance Optimization
- **File:** `apps/v2canvas-app/src/enduser/components/canvas/CanvasRenderer.tsx` (optimize)
- **Sub-tasks:**
    1. Implement `React.memo`, `useMemo`, `useCallback` for canvas components.
    2. Code splitting with `React.lazy` for admin pages.
    3. Optimize bundle size analysis and lazy load heavy libraries.

### Task 8.