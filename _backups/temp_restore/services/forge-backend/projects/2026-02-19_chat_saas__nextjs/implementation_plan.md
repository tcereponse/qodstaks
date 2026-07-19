# IMPLEMENTATION PLAN

## Phase 1: PROJECT FOUNDATION (Estimation: 2 days)
**Objective:** Establish the monorepo structure, core shared packages, and essential tooling.

### Sub-Phase 1.1: Monorepo & Tooling Setup (4h)
1.  **Initialize Workspace:** Create root `package.json` and `pnpm-workspace.yaml`.
    *   `package.json`: Define root scripts (`dev`, `build`, `lint`, `test`), install dev dependencies (TypeScript, ESLint, Prettier, Turbo).
    *   `pnpm-workspace.yaml`: Define workspace packages (`apps/*`, `packages/*`).
2.  **Configure Tooling:** Set up shared ESLint, Prettier, and TypeScript configs.
    *   `packages/config-eslint/`: Shared ESLint config (Next.js, React).
    *   `packages/config-typescript/`: Shared `tsconfig.json` (base, react, next).
    *   `.prettierrc`: Root formatting rules.

### Sub-Phase 1.2: Shared Core Packages (8h)
1.  **Create `@chat-saas/types`:** Define all shared TypeScript interfaces and enums.
    *   `packages/types/src/index.ts`: Export all core types (User, Conversation, Message, Website, etc.).
    *   `packages/types/package.json`: Mark as private, set `"types": "./dist/index.d.ts"`.
2.  **Create `@chat-saas/shared`:** Implement shared utilities and constants.
    *   `packages/shared/src/lib/utils.ts`: Generic helpers (cn, formatDate, debounce).
    *   `packages/shared/src/constants/*`: Application constants (API routes, error messages, AI config).
    *   `packages/shared/src/validations/*`: Zod schemas for all data models.
3.  **Create `@chat-saas/ui` (Skeleton):** Initialize the component library structure.
    *   `packages/ui/package.json`: Set up with `tailwindcss`, `class-variance-authority`, `tailwind-merge`.
    *   `packages/ui/tailwind.config.ts`: Base Tailwind config.
    *   `packages/ui/src/lib/utils.ts`: Re-export shared utils, add component `cn()` function.

### Sub-Phase 1.3: Database & Auth Foundation (4h)
1.  **Initialize Convex:**
    *   Install Convex in the root or a designated app. For now, scaffold in `apps/admin-dashboard`.
    *   `apps/admin-dashboard/convex/`: Create directory structure.
    *   `apps/admin-dashboard/convex/schema.ts`: **Stub out** the full schema from the blueprint (defineTable for users, websites, conversations, etc.). Implement indexes later.
2.  **Auth Strategy Planning:** Document the custom auth flow (JWT issuance via Convex, validation in Gateway). Create `docs/auth-flow.md`.

---

## Phase 2: INFRASTRUCTURE & BACKEND (Estimation: 3 days)
**Objective:** Build the core backend services (Pentagon Levels 1-4) and establish data flow.

### Sub-Phase 2.1: Central Gateway (Level 1) (8h)
1.  **Gateway Service Setup:** Create the `gateway` service.
    *   `services/gateway/`: New Next.js app in API-only mode (`app/api/`).
    *   `services/gateway/src/lib/auth.ts`: Implement `AuthManager` (JWT validation, session parsing).
    *   `services/gateway/src/middleware.ts`: Implement `SecurityFilter` (CORS, rate limiting, basic input sanitization).
2.  **Core Gateway Controllers:**
    *   `services/gateway/app/api/auth/route.ts`: Endpoint for widget authentication (issues signed tokens).
    *   `services/gateway/app/api/webhook/route.ts`: Stub for incoming webhooks.
    *   `services/gateway/app/api/health/route.ts`: Health check endpoint.

### Sub-Phase 2.2: Transmission Layer & Real-time (Level 2) (8h)
1.  **Socket.IO Server Integration:**
    *   `services/transmission/`: New Node.js/Express service.
    *   `services/transmission/src/server.ts`: Set up Express + Socket.IO server.
    *   `services/transmission/src/EventBus.ts`: Core `EventBus` class managing rooms (by `websiteId`, `conversationId`).
2.  **Real-time Message Routing:**
    *   `services/transmission/src/MessageRouter.ts`: Listen for `send-message` events, validate, and forward to Substation via HTTP.
    *   `services/transmission/src/NotificationDispatcher.ts`: Listen for internal events (e.g., `human-escalation`) and emit to admin rooms.

### Sub-Phase 2.3: Substation Logic & AI Pipeline (Level 3) (8h)
1.  **Substation Service Setup:**
    *   `services/substation/`: New Node.js service.
    *   `services/substation/src/AIPipeline.ts`: Core class. Method `processMessage(message): Promise<Response>`.
        *   Step 1: Fetch conversation context from Microgrid (Convex).
        *   Step 2: Check `memories` for similar questions.
        *   Step 3: Call external AI API (OpenAI/Anthropic stub).
        *   Step 4: Calculate confidence, decide on AI response or human escalation.
2.  **Convex Integration & Core Logic:**
    *   `apps/admin-dashboard/convex/ai.ts`: Define Convex mutation `processIncomingMessage`. This will be called by Transmission.
    *   `apps/admin-dashboard/convex/messages.ts`: Mutation `sendMessage` to store message and trigger pipeline.
    *   `apps/admin-dashboard/convex/memories.ts`: Query `findSimilarMemories`.

### Sub-Phase 2.4: Microgrid Data Layer (Level 4) (4h)
1.  **Complete Convex Schema & Indexes:**
    *   `apps/admin-dashboard/convex/schema.ts`: Finalize all `defineTable` calls and implement indexes from blueprint (`by_website_status`, `by_conversation`).
2.  **Core Data Operations:**
    *   `apps/admin-dashboard/convex/conversations.ts`: Queries `getByWebsite`, `getById`. Mutations `create`, `updateStatus`.
    *   `apps/admin-dashboard/convex/websites.ts`: Query `getByApiKey` for auth.

---

## Phase 3: FRONTEND & UI (Estimation: 3 days)
**Objective:** Build the Admin Dashboard and the embeddable Widget.

### Sub-Phase 3.1: Admin Dashboard Foundation (8h)
1.  **Next.js App Setup:**
    *   `apps/admin-dashboard/`: Initialize Next.js 15+ app with App Router.
    *   `apps/admin-dashboard/app/layout.tsx`: Root layout with Convex provider, theme provider.
    *   `apps/admin-dashboard/app/page.tsx`: Dashboard landing page.
2.  **Core UI Components:**
    *   `packages/ui/src/components/button.tsx`, `card.tsx`, `input.tsx`, `table.tsx`: Build foundational styled components.
    *   `packages/ui/src/components/sidebar-nav.tsx`: Navigation component for admin.
3.  **Authentication Flow:**
    *   `apps/admin-dashboard/app/(auth)/login/page.tsx`: Login page.
    *   `apps/admin-dashboard/convex/auth.ts`: Implement custom auth mutations (`login`, `getCurrentUser`).

### Sub-Phase 3.2: Admin Core Features (8h)
1.  **Conversation Inbox View:**
    *   `apps/admin-dashboard/app/(dashboard)/conversations/page.tsx`: Table listing conversations, filter by status.
    *   `apps/admin-dashboard/app/(dashboard)/conversations/[id]/page.tsx`: Detail view with message list, input area, assignment controls.
    *   Uses Convex query `api.conversations.getByWebsite`.
2.  **Website Management:**
    *   `apps/admin-dashboard/app/(dashboard)/websites/page.tsx`: List user's websites, "Add Website" button.
    *   `apps/admin-dashboard/app/(dashboard)/websites/[id]/page.tsx`: Edit AI settings, customization, view API key.

### Sub-Phase 3.3: Widget SDK & Component (8h)
1.  **Widget Package Setup:**
    *   `apps/widget/`: A React component library build (using Vite or tsup).
    *   `apps/widget/src/ChatWidget.tsx`: Main component. Manages state (open/closed), connects to Transmission WebSocket.
    *   `apps/widget/src/hooks/useChatSession.ts`: Custom hook for session management, message sending/receiving.
2.  **Widget Build & Demo:**
    *   `apps/widget/package.json`: Configure build to output UMD and ESM.
    *   `apps/widget/demo/index.html`: Simple HTML page to test the built widget via CDN.
3.  **Context Collection (Level 5):**
    *   `apps/widget/src/lib/contextCollector.ts`: Function to gather `url`, `userAgent`, `referrer` on init.

---

## Phase 4: WIRING & INTEGRATION (Estimation: 2 days)
**Objective:** Connect all services, establish real-time communication, and implement critical user flows.

### Sub-Phase 4.1: Service Interconnection (8h)
1.  **Gateway <> Transmission:** Configure Gateway to proxy WebSocket connections to the Transmission service.
2.  **Transmission <> Substation:** Implement HTTP client in Transmission to call Substation's `/process-message` endpoint.
3.  **Substation <> Microgrid:** Ensure all Convex queries/mutations in `substation` are correctly calling the Convex backend in `admin-dashboard`.
4.  **Widget <> Gateway/Transmission:**
    *   Widget first calls Gateway `/api/auth` with `apiKey` to get JWT.
    *   Widget uses JWT to connect to Transmission WebSocket (`websiteId` in token).
    *   Implement full message send/receive cycle.

### Sub-Phase 4.2: Critical Flow Implementation (8h)
1.  **End-to-End AI Chat:**
    *   User types message in Widget → Transmission → Substation (AI Pipeline) → AI Response → Transmission → Widget.
    *   Store message in Convex via mutation from Substation.
2.  **Human Escalation Flow:**
    *   In `AIPipeline`, if confidence < threshold, create a `notification` in Convex and emit event to admin room via `NotificationDispatcher`.
    *   Admin dashboard receives real-time notification and can assign conversation.
3.  **Audio Message Support (Basic):**
    *   `apps/widget/src/components/AudioRecorder.tsx`: Component using `MediaRecorder` API.
    *   `services/substation/src/AudioProcessor.ts`: Stub for uploading to R2 and transcribing. For MVP, store audio URL and mock transcription.

---

## Phase 5: POLISH, TEST, DEPLOY (Estimation: 2 days)
**Objective:** Ensure quality, performance, and prepare for deployment.

### Sub-Phase 5.1: Testing & Validation (8h)
1.  **Unit Tests:** Add Vitest tests for shared utilities, Convex functions, and core service logic (`AIPipeline`, `EventBus`).
2.  **Integration Tests:** Test critical flows: Widget auth, message round-trip, human escalation notification.
3.  **Performance Audit:** Check Lighthouse scores for admin dashboard. Ensure widget script load time < 100ms.
4.  **Security Review:** Validate JWT handling, input sanitization in Gateway, CORS settings.

### Sub-Phase 5.2: Deployment & Documentation (8h)
1.  **Deployment Configuration:**
    *   Dockerize each service (`gateway`, `transmission`, `substation`).
    *   Create `docker-compose.yml` for local development.
    *   Set up basic `fly.toml` or `Dockerfile` for each service for potential deployment.
2.  **Documentation:**
    *   `README.md`: Project overview, setup instructions.
    *   `docs/widget-integration.md`: Step-by-step guide for installing the widget.
    *   `docs/architecture.md`: Detailed Pentagon architecture explanation.
    *   Update `SOP.md` with new project standards and patterns.
3.  **Final Monorepo Scripts:** Ensure root `package.json` scripts work: `pnpm run dev` (starts all apps/services), `pnpm run build`.

---
**TOTAL ESTIMATION: 12 days** (Phases 1-5)