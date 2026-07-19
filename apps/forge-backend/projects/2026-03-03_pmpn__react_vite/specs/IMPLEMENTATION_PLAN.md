# IMPLEMENTATION PLAN

## Phase 1: PROJECT FOUNDATION & MONOREPO SETUP
**Objective:** Establish the monorepo structure, install core dependencies, and configure the shared tooling and packages.
**Estimation:** 2 days

### Sub-Phase 1.1: Monorepo Root & Tooling
*   **Task 1.1.1:** Initialize monorepo root and configure workspace.
    *   `package.json`: Create root package.json with workspaces, scripts, and dev dependencies (TypeScript, ESLint, Prettier, Husky).
    *   `pnpm-workspace.yaml`: Define workspaces for `apps/*` and `packages/*`.
    *   `tsconfig.base.json`: Create base TypeScript configuration.
    *   `.eslintrc.js`, `.prettierrc`: Configure linting and formatting.
    *   `.gitignore`, `.env.example`: Set up project ignores and environment template.
*   **Task 1.1.2:** Set up Docker development environment.
    *   `docker-compose.yml`: Define services for PostgreSQL, Redis, and initial backend services (api-gateway).
    *   `Dockerfile` (in `services/api-gateway/`): Create a basic Dockerfile for the gateway service.

### Sub-Phase 1.2: Shared Packages
*   **Task 1.2.1:** Create `@luxe-store/shared` package.
    *   `packages/shared/package.json`: Define package with `types`, `build`, `dev` scripts.
    *   `packages/shared/src/types/`: Create core TypeScript interfaces: `CanvasSpec.ts`, `WebSocketEvent.ts`, `NotificationPayload.ts` (from INTERFACE_CONTRACTS.md).
    *   `packages/shared/src/constants/`: Add `designTokens.ts` (from UI_ATOMIC_CATALOG.md).
    *   `packages/shared/src/utils/`: Add generic utilities (e.g., `logger.ts`, `apiClient.ts`).
*   **Task 1.2.2:** Create `@luxe-store/ui` package.
    *   `packages/ui/package.json`: Define package with dependencies on `react`, `@hero-ui/react`, `framer-motion`, and `@luxe-store/shared`.
    *   `packages/ui/src/components/`: Create foundational HeroUI wrapper components (e.g., `Button.tsx`, `Card.tsx`, `Navbar.tsx`).
    *   `packages/ui/src/hooks/`: Create shared React hooks (e.g., `useMediaQuery.ts`).
    *   `packages/ui/src/index.ts`: Barrel export for all components and hooks.

### Sub-Phase 1.3: Application Skeletons
*   **Task 1.3.1:** Initialize `luxe-store-frontend` React app.
    *   `apps/luxe-store-frontend/package.json`: Create Vite + React + TypeScript app, install `@luxe-store/ui` and `@luxe-store/shared`.
    *   `apps/luxe-store-frontend/vite.config.ts`: Configure Vite, alias for monorepo imports.
    *   `apps/luxe-store-frontend/index.html`, `src/main.tsx`: Set up basic entry point.
*   **Task 1.3.2:** Initialize backend service skeletons.
    *   For each service in `services/` (api-gateway, websocket-manager, etc.):
        *   Create `services/<service-name>/package.json` with `express`/`hono`, `typescript`, and `@luxe-store/shared`.
        *   Create `services/<service-name>/src/index.ts` with a basic server setup.
        *   Create `services/<service-name>/tsconfig.json`.

---

## Phase 2: DATA LAYER & CORE SERVICES
**Objective:** Implement the database schema, core data access layer, and the foundational backend services (Gateway, WebSocket, Auth).
**Estimation:** 3 days

### Sub-Phase 2.1: Database & Prisma Schema
*   **Task 2.1.1:** Define Prisma schema.
    *   `packages/shared/prisma/schema.prisma`: Translate DATA_SCHEMA.md into a Prisma schema (Tenant, User, Product, Order, etc.).
*   **Task 2.1.2:** Implement shared database client and utilities.
    *   `packages/shared/src/db/`: Create `index.ts`, `client.ts` (PrismaClient singleton), and `redis.ts` (Redis client).
    *   `packages/shared/src/db/seed.ts`: Create a basic seeding script for development.

### Sub-Phase 2.2: Central Controller (API Gateway & Auth)
*   **Task 2.2.1:** Build the API Gateway service.
    *   `services/api-gateway/src/APIGateway.ts`: Implement Hono.js server with CORS, logging, and request validation middleware.
    *   `services/api-gateway/src/AuthGateway.ts`: Implement JWT validation middleware, session extraction.
    *   `services/api-gateway/src/RateLimiter.ts`: Implement basic rate-limiting using the shared Redis client.
    *   `services/api-gateway/src/System.ts`: Implement health check (`/health`) and metrics endpoint.
    *   `services/api-gateway/src/routes/`: Create placeholder route files (e.g., `tenant.ts`, `product.ts`).
*   **Task 2.2.2:** Implement Authentication Service Logic.
    *   `services/api-gateway/src/auth/`: Create `strategies/` (e.g., `jwt.strategy.ts`), `controllers/auth.controller.ts` (for login/register endpoints).
    *   `services/api-gateway/src/utils/auth.ts`: Create functions for password hashing (bcrypt) and JWT signing/verification.

### Sub-Phase 2.3: Transmission Network (WebSocket Manager)
*   **Task 2.3.1:** Set up WebSocket server.
    *   `services/websocket-manager/src/WebSocketManager.ts`: Initialize Socket.IO server with Redis adapter configuration.
    *   `services/websocket-manager/src/EventBus.ts`: Create a basic Pub/Sub class that uses Redis channels.
    *   `services/websocket-manager/src/index.ts`: Integrate Socket.IO with Express/Hono, handle connection events.
*   **Task 2.3.2:** Define core WebSocket events and handlers.
    *   `services/websocket-manager/src/handlers/`: Create handlers for `INVENTORY_UPDATE`, `USER_JOINED`.
    *   `services/websocket-manager/src/types/`: Define Socket.IO middleware types and event maps.

---

## Phase 3: BUSINESS LOGIC SERVICES
**Objective:** Implement the core business logic services: Product/Order management, Payment processing, and Media handling.
**Estimation:** 3 days

### Sub-Phase 3.1: Product & Order Management
*   **Task 3.1.1:** Implement Product Service.
    *   `services/api-gateway/src/routes/product.routes.ts`: Define REST endpoints (GET `/products`, POST `/products`, etc.).
    *   `services/api-gateway/src/controllers/product.controller.ts`: Implement controller logic for CRUD operations.
    *   `services/api-gateway/src/services/product.service.ts`: Implement business logic, inventory checks, and Prisma calls.
*   **Task 3.1.2:** Implement Order Service.
    *   `services/api-gateway/src/routes/order.routes.ts`: Define endpoints for cart and orders.
    *   `services/api-gateway/src/services/order.service.ts`: Create order, calculate totals, update inventory.
    *   Integrate with WebSocket manager to emit `ORDER_CREATED` events.

### Sub-Phase 3.2: Payment Service (Stripe)
*   **Task 3.2.1:** Set up Stripe integration.
    *   `services/payment-service/package.json`: Add `stripe` SDK.
    *   `services/payment-service/src/PaymentService.ts`: Create class to initialize Stripe, create PaymentIntents, and handle customer creation.
    *   `services/payment-service/src/webhooks/stripe.webhook.ts`: Implement endpoint to handle Stripe webhooks (payment succeeded/failed).
*   **Task 3.2.2:** Connect Payment to Orders.
    *   `services/api-gateway/src/controllers/payment.controller.ts`: Create endpoint to initiate checkout, which calls the Payment Service.
    *   Update `order.service.ts` to update order status based on webhook events.

### Sub-Phase 3.3: Media & File Management
*   **Task 3.3.1:** Implement R2/S3 Storage Service.
    *   `services/api-gateway/src/routes/upload.routes.ts`: Create signed URL generation endpoint.
    *   `services/api-gateway/src/services/r2.service.ts`: Implement logic to generate pre-signed POST URLs for direct client uploads to R2.
*   **Task 3.3.2:** Create Canvas Processor Service.
    *   `services/canvas-processor/src/CanvasProcessor.ts`: Create class to parse and validate incoming Canvas JSON specs.
    *   `services/canvas-processor/src/InteractionMapper.ts`: Create logic to map Canvas interaction objects to internal event names.

---

## Phase 4: FRONTEND CORE & CANVAS RENDERING
**Objective:** Build the main React application, implement Canvas rendering engine, and set up global state management.
**Estimation:** 4 days

### Sub-Phase 4.1: Application Shell & State
*   **Task 4.1.1:** Set up application routing and layout.
    *   `apps/luxe-store-frontend/src/App.tsx`: Set up React Router with routes for `/`, `/products`, `/cart`, `/dashboard`.
    *   `apps/luxe-store-frontend/src/components/layout/`: Create `DashboardLayout.tsx` (using HeroUI's Navbar, Sidebar).
    *   `apps/luxe-store-frontend/src/providers/`: Create `ThemeProvider.tsx` (apply dark/light theme from design tokens).
*   **Task 4.1.2:** Implement global state management.
    *   `apps/luxe-store-frontend/src/store/`: Create Zustand stores: `useCartStore.ts`, `useAuthStore.ts`, `useUIStore.ts`.
    *   `apps/luxe-store-frontend/src/lib/websocket.ts`: Create a hook `useWebSocket` to connect to the WebSocket manager and sync state.

### Sub-Phase 4.2: Canvas Renderer Engine
*   **Task 4.2.1:** Build the Canvas Renderer component.
    *   `apps/luxe-store-frontend/src/components/canvas/CanvasRenderer.tsx`: Create the main component that takes a `CanvasSpec` and renders it.
    *   `apps/luxe-store-frontend/src/components/canvas/componentMap.ts`: Implement the mapping from `CanvasSpec.type` (e.g., 'ProductCard') to the corresponding React component from `@luxe-store/ui`.
*   **Task 4.2.2:** Implement Interaction Binding.
    *   `apps/luxe-store-frontend/src/components/canvas/InteractionProvider.tsx`: Create a context/provider that wraps the CanvasRenderer and injects interaction handlers (onClick, etc.) that dispatch to Zustand stores or navigation.
    *   `apps/luxe-store-frontend/src/hooks/useCanvasInteraction.ts`: Create a hook to standardize interaction handling.

### Sub-Phase 4.3: Core Commerce Pages
*   **Task 4.3.1:** Build Product Listing Page.
    *   `apps/luxe-store-frontend/src/pages/ProductsPage.tsx`: Fetch products from API, display them using a grid of `CanvasRenderer` components with `ProductCard` specs.
*   **Task 4.3.2:** Build Shopping Cart & Checkout Page.
    *   `apps/luxe-store-frontend/src/pages/CartPage.tsx`: Display items from `useCartStore`, show summary.
    *   `apps/luxe-store-frontend/src/pages/CheckoutPage.tsx`: Integrate with Stripe Elements (`@stripe/react-stripe-js`) and call the payment endpoint.

---

## Phase 5: ADVANCED INTEGRATIONS & FEATURES
**Objective:** Implement notifications, AI audio transcription, cron jobs, the admin dashboard, and the widget SDK.
**Estimation:** 4 days

### Sub-Phase 5.1: Multi-Channel Notification Service
*   **Task 5.1.1:** Build Notification Hub.
    *   `services/notification-service/src/NotificationHub.ts`: Create a class with methods `sendTelegram()`, `sendDiscord()`, `sendEmail()`.
    *   `services/notification-service/src/providers/`: Implement `telegram.provider.ts`, `discord.provider.ts`, `email.provider.ts` (using Nodemailer).
*   **Task 5.1.2:** Integrate Notifications with Events.
    *   Listen to `ORDER_CREATED` events from the EventBus/Redis.
    *   Call `NotificationHub` to send order confirmation via the configured channels.

### Sub-Phase 5.2: AI Audio Transcription
*   **Task 5.2.1:** Implement Audio Transcriber Service.
    *   `services/audio-transcriber/package.json`: Add `openai` SDK.
    *   `services/audio-transcriber/src/AudioTranscriber.ts`: Create a service that takes an R2 audio file URL, downloads it, sends it to OpenAI's Whisper API, and returns the transcript.
*   **Task 5.2.2:** Create Processing Pipeline.
    *   Add a webhook or job queue listener in `audio-transcriber` that processes new product audio uploads and updates the `products.audio_transcript` field.

### Sub-Phase 5.3: Cron Scheduler & Admin Dashboard
*   **Task 5.3.1:** Implement Cron Scheduler Service.
    *   `services/cron-scheduler/package.json`: Add `bullmq`.
    *   `services/cron-scheduler/src/CronScheduler.ts`: Set up BullMQ queue and workers.
    *   `services/cron-scheduler/src/jobs/`: Define jobs: `inventorySync.job.ts`, `analyticsAggregation.job.ts`.
*   **Task 5.3.2:** Build Admin Dashboard UI.
    *   `apps/luxe-store-frontend/src/pages/admin/`: Create `AdminDashboard.tsx`, `TenantManagement.tsx`, `ProductManagement.tsx`.
    *   Use protected routes and fetch data from admin-specific API endpoints.

### Sub-Phase 5.4: Widget SDK Service
*   **Task 5.4.1:** Build Widget SDK Backend.
    *   `services/widget-sdk-service/src/WidgetSDKService.ts`: Create service to generate embeddable script tags and handle configuration.
    *   `services/widget-sdk-service/src/routes/widget.routes.ts`: Create endpoint to serve the widget JS and accept configuration.
*   **Task 5.4.2:** Create Frontend Widget Package.
    *   `packages/widget/`: Create a new package that builds a standalone JS bundle (`dist/widget.js`) that can be embedded on 3rd-party sites to show a product card.

---

## Phase 6: WIRING, TESTING, & DEPLOYMENT PREP
**Objective:** Connect all services, write critical tests, configure CI/CD, and prepare for deployment.
**Estimation:** 2 days

### Sub-Phase 6.1: Service Wiring & Integration
*   **Task 6.1.1:** Configure Inter-Service Communication.
    *   Update all service `Dockerfile`s and `docker-compose.yml` to ensure they can communicate via service names.
    *   Configure environment variables for each service (database URLs, Redis URL, API keys, service endpoints).
*   **Task 6.1.2:** Implement Service Discovery & Health Checks.
    *   Ensure the `api-gateway` `/health` endpoint checks connectivity to DB, Redis, and downstream services.
    *   Set up basic load balancing in the gateway if needed.

### Sub-Phase 6.2: Testing
*   **Task 6.2.1:** Write Critical Unit & Integration Tests.
    *   `packages/shared/__tests__/`: Test utility functions and type guards.
    *   `services/api-gateway/__tests__/`: Test auth middleware and key controllers (product, order) with a test database.
    *   `apps/luxe-store-frontend/__tests__/`: Test critical components (`CanvasRenderer`, `useCartStore`) with Vitest & React Testing Library.
*   **Task 6.2.2:** End-to-End Test Core User Journey.
    *   Create a Playwright test in `apps/luxe-store-frontend/e2e/` that tests: User login -> Browse product -> Add to cart -> Checkout.

### Sub-Phase 6.3: CI/CD & Production Configuration
*   **Task 6.3.1:** Set up CI/CD Pipeline.
    *   Create `.github/workflows/ci.yml`: Define steps for linting, type checking, unit tests, and building all apps/packages.
    *   Create `.github/workflows/deploy.yml`: Define deployment steps to a target platform (e.g., Railway, Fly.io) for each service.
*   **Task 6.3.2:** Production Optimization.
    *   Configure Vite build optimization for the frontend (chunk splitting, PWA manifest).
    *   Set up logging and monitoring (e.g., using `pino` for structured logs).
    *   Finalize `README.md` with setup, deployment, and architecture instructions.

---
**TOTAL ESTIMATED DURATION:** 18 days