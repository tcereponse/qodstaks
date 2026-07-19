# IMPLEMENTATION PLAN

## OVERVIEW
This plan follows a strict dependency-based phasing, ensuring core services and infrastructure are established before any UI or presentation layer is built. The "Wiring Phase" is a mandatory checkpoint for component initialization and interlocking.

---

## PHASE 1: PROJECT FOUNDATION & SHARED CORE
**Objective:** Establish the monorepo structure, shared types, utilities, and core configuration. This is the bedrock upon which all other components depend.

### 1.1. Monorepo & Tooling Setup
*   **Task 1.1.1:** Initialize Turborepo with `pnpm` or `npm`.
*   **Task 1.1.2:** Configure root `package.json`, `turbo.json`, and `.gitignore`.
*   **Task 1.1.3:** Set up TypeScript configuration (`tsconfig.json`) for the root and establish base configs for `apps/` and `packages/`.
*   **Task 1.1.4:** Configure ESLint, Prettier, and Husky for code quality and commit hooks.
*   **Deliverable:** A functional, empty Turborepo with standardized tooling.

### 1.2. Shared Packages Creation
*   **Task 1.2.1:** Create `packages/types` package.
    *   Define and export all shared TypeScript interfaces and types (e.g., `Message`, `Conversation`, `User`).
    *   Define Convex schema types using `schema.ts` as source.
*   **Task 1.2.2:** Create `packages/config` package.
    *   Centralize environment variable definitions and validation (e.g., using `zod`).
    *   Define feature flags and application constants.
*   **Task 1.2.3:** Create `packages/ui` package (if using a specific design system).
    *   Set up component library foundation (e.g., Tailwind CSS, shadcn/ui).
    *   Create foundational components (Button, Card, Input). *Note: Complex UI components for the widget/dashboard are built in later phases.*
*   **Deliverable:** Reusable, type-safe packages that all other applications (`api`, `web`, `widget-sdk`) can import.

### 1.3. Core Convex Backbone
*   **Task 1.3.1:** Create `apps/api` application.
    *   Initialize Convex project within this app.
    *   Set up Convex configuration (`convex.json`).
*   **Task 1.3.2:** Implement Core Data Schemas.
    *   Create `convex/schema.ts` based on the blueprint.
    *   Define all tables (`users`, `websites`, `conversations`, `messages`, `memories`, `notifications`, `audioUploads`).
*   **Task 1.3.3:** Implement Auth Integration Skeleton.
    *   Set up Clerk authentication provider.
    *   Create initial Convex mutation/action to sync Clerk user to Convex `users` table.
*   **Deliverable:** A deployed Convex backend with defined schemas and basic auth flow.

---

## PHASE 2: INFRASTRUCTURE & BACKEND SERVICES
**Objective:** Build the server-side logic, data access layer, and real-time event system. UI remains untouched.

### 2.1. Data Layer & Core Mutations/Queries (Level 4: Microgrid)
*   **Task 2.1.1:** Implement `ConvexStore` (`apps/api/convex/`).
    *   Create foundational mutations: `createWebsite`, `createConversation`, `createMessage`.
    *   Create foundational queries: `getWebsitesByUser`, `getConversationsWithMessages`.
*   **Task 2.1.2:** Implement `FileStorage` logic for R2/S3.
    *   Create action for generating pre-signed upload URLs for audio/files.
    *   Create mutation to register an uploaded file in `audioUploads` table.
*   **Task 2.1.3:** Implement `CacheLayer` strategy.
    *   Define patterns for using Convex query results caching.
    *   Plan for optional Redis integration for frequently accessed, non-real-time data (e.g., website settings).
*   **Deliverable:** Fully functional CRUD operations for all core entities and file handling.

### 2.2. Business Logic Layer (Level 3: Substation)
*   **Task 2.2.1:** Implement `ChatLogic` (in Convex mutations/actions).
    *   Logic for determining if a new message should go to AI or be held for an agent.
    *   Conversation state management (`active`, `waiting`, `resolved`).
*   **Task 2.2.2:** Implement `AIPipeline` Skeleton.
    *   Create action `generateAIResponse` that calls Claude/OpenAI API.
    *   Integrate API keys securely via Convex environment variables.
    *   *Stub the actual memory retrieval for now.*
*   **Task 2.2.3:** Implement `AudioProcessor` Skeleton.
    *   Create action `transcribeAudio` that integrates with Whisper/Deepgram API.
    *   Set up webhook handler for transcription service callback to update `audioUploads` and `messages`.
*   **Task 2.2.4:** Implement `BillingLogic` Skeleton.
    *   Set up Stripe webhook endpoint in Convex HTTP action.
    *   Create mutations to update user `subscription` status based on Stripe events.
*   **Deliverable:** Core application workflows are defined and callable, though some integrations are stubbed.

### 2.3. Event & Integration Layer (Level 2: Transmission Network)
*   **Task 2.3.1:** Implement `EventBus` pattern using Convex.
    *   Utilize Convex mutations and `db.onChange` queries to trigger side-effects.
    *   Example: When a `messages` row is inserted for an unassigned conversation, trigger a notification.
*   **Task 2.3.2:** Implement `NotificationEngine`.
    *   Create scheduled function (Convex cron) to process `notifications` table.
    *   Implement `sendTelegramAlert`, `sendDiscordAlert`, `sendEmail` actions (initially with logging stubs).
*   **Task 2.3.3:** Implement `WebhookDispatcher`.
    *   Create action to queue and send webhook payloads to external URLs configured per `website`.
*   **Deliverable:** The system can react to internal state changes and communicate externally.

### 2.4. API Gateway & Security (Level 1: Central Controller)
*   **Task 2.4.1:** Implement `ApiGateway` (Convex HTTP Actions).
    *   Create public endpoints for widget initialization and message sending, authenticated via website `apiKey`.
    *   Create admin endpoints for bulk operations, authenticated via Clerk session.
*   **Task 2.4.2:** Implement `SecurityMiddleware`.
    *   Add Convex input validation (`v`) to all public mutations/actions.
    *   Implement rate limiting logic for public API endpoints.
*   **Task 2.4.3:** Implement `WidgetLoader` logic.
    *   Create HTTP action that serves the initial widget JavaScript bundle or configuration.
*   **Deliverable:** Secure public and internal API boundaries are established.

---

## **WIRING PHASE: COMPONENT INITIALIZATION & INTERLOCKING**
**Mandatory Integration Checkpoint.** No frontend work proceeds until this is complete.

*   **Task W.1:** **End-to-End Data Flow Test.** Write a script (or use Convex dashboard) to simulate a full conversation: `createWebsite` -> `createConversation` -> `createMessage` (user) -> trigger `generateAIResponse` -> `createMessage` (ai). Verify data persists correctly and events flow.
*   **Task W.2:** **Service Dependency Validation.** Confirm that:
    *   `AIPipeline` can read from `websites.settings.aiInstructions`.
    *   `NotificationEngine` can read `users` and `conversations`.
    *   `ApiGateway` endpoints correctly validate `apiKey` against the `websites` table.
*   **Task W.3:** **Environment Verification.** Ensure all 3rd party API keys (OpenAI, Stripe, R2) are loaded into Convex environment and accessible by the relevant actions.
*   **Deliverable:** A verified, interconnected backend system where core data and event pathways are operational.

---

## PHASE 3: FRONTEND & ADMIN DASHBOARD
**Objective:** Build the internal admin dashboard. The public-facing widget is built separately in Phase 4.

### 3.1. Admin Application Foundation
*   **Task 3.1.1:** Create `apps/web` Next.js application (App Router).
*   **Task 3.1.2:** Integrate shared packages (`types`, `config`, `ui`).
*   **Task 3.1.3:** Set up Convex client provider and Clerk provider in `app/providers.tsx`.
*   **Task 3.1.4:** Implement foundational layout with "Cyber-Terminal" theme (dark mode, neon accents, monospace fonts).
*   **Deliverable:** A styled, authenticated Next.js app connected to the Convex backend.

### 3.2. Dashboard Core Views
*   **Task 3.2.1:** Build **Real-time Conversation Inbox** (`/dashboard`).
    *   Use Convex `useQuery` to list `conversations`.
    *   Implement real-time updates via Convex subscription.
    *   Add filtering by status (`active`, `resolved`), priority, and tags.
*   **Task 3.2.2:** Build **Conversation Detail View** (`/dashboard/conversation/[id]`).
    *   Display messages in a chat interface with sender avatars.
    *   Implement a message composer for agents to respond.
    *   Show `userMetadata` (URL, userAgent) in a sidebar.
    *   Integrate audio playback for messages with `audioUrl`.
*   **Task 3.2.3:** Build **Website Management View** (`/dashboard/websites`).
    *   CRUD interface for user's `websites`.
    *   Form to edit `website.settings` (widget color, welcome message, AI instructions).
    *   Display and ability to regenerate `apiKey`.
*   **Deliverable:** Functional core dashboard for agents to manage conversations and website integrations.

### 3.3. Admin Settings & Configuration
*   **Task 3.3.1:** Build **AI Configuration Panel**.
    *   Interface to modify `aiInstructions`, `aiTone`, `autoRespond` settings per website.
    *   View and manage `memories` (training examples) with ability to delete/edit.
*   **Task 3.3.2:** Build **Notification Settings Panel**.
    *   Configure Telegram/Discord webhooks and email alerts per user.
*   **Task 3.3.3:** Build **Billing & Subscription Portal**.
    *   Integrate Stripe Customer Portal for plan upgrades/cancellations.
    *   Display current usage against plan `limits`.
*   **Deliverable:** Complete self-service configuration interface for administrators.

---

## PHASE 4: WIDGET SDK & ADVANCED FEATURES
**Objective:** Build the client-facing SDK and integrate advanced AI memory features.

### 4.1. Widget SDK Development
*   **Task 4.1.1:** Create `packages/widget-sdk` package.
    *   Build a lightweight, framework-agnostic core (`WidgetCore.ts`).
    *   Handle initialization (`init({ websiteId, apiKey })`), connection to Convex (via the public API gateway), and reconnection logic.
*   **Task 4.1.2:** Create React wrapper component (`WidgetUI.tsx`).
    *   Implement the chat bubble UI that toggles open/closed.
    *   Integrate with the SDK core for messaging.
    *   Implement audio recording UI using browser `MediaRecorder` API.
*   **Task 4.1.3:** Create Vanilla JS/DOM implementation for non-React sites.
*   **Task 4.1.4:** Build SDK build pipeline (esbuild/vite) to produce minified `umd` and `esm` bundles.
*   **Deliverable:** A production-ready npm package `@livechat/widget-sdk`.

### 4.2. Memory System & AI Training (Advanced Level 3)
*   **Task 4.2.1:** Implement `MemorySystem` vector storage.
    *   Integrate with Pinecone or similar vector DB.
    *   Create action to generate embeddings for human `messages` where `metadata.isTrainingExample` is true and store in `memories`.
*   **Task 4.2.2:** Enhance `AIPipeline`.
    *   Modify `generateAIResponse` to perform a vector search on `memories` using the user's query embedding.
    *   Inject relevant memories as context/few-shot examples in the AI prompt.
*   **Task 4.2.3:** Implement Memory Management.
    *   Create scheduled function to prune old, low-usage `memories`.
    *   Add UI in admin dashboard to view and curate memory entries.
*   **Deliverable:** The AI agent improves automatically based on past human interactions.

### 4.3. Scheduled Jobs & Automation
*   **Task 4.3.1:** Implement Convex Schedules.
    *   `dailyMemoryProcessing`: Finds new human responses, generates embeddings, upserts to vector DB.
    *   `conversationCleanup`: Archives or deletes old `conversations` and `messages` based on retention policy.
    *   `notificationRetry`: Processes failed notifications.
*   **Deliverable:** Fully automated background maintenance and training jobs.

---

## PHASE 5: TESTING, OPTIMIZATION, & DEPLOYMENT
**Objective:** Ensure reliability, performance, and prepare for production launch.

### 5.1. Comprehensive Testing
*   **Task 5.1.1:** Unit Tests for Convex functions.
    *   Test mutations, actions, and queries in isolation.
*   **Task 5.1.2:** Integration Tests.
    *   Test full flows: Widget -> API -> AI -> Database.
    *   Test admin dashboard interactions.
*   **Task 5.1.3:** End-to-End (E2E) Tests.
    *   Use Playwright to test critical user journeys (signup, create website, simulate chat).
*   **Deliverable:** A robust test suite with high coverage of core logic.

### 5.2. Performance & Optimization
*   **Task 5.2.1:** Audit and optimize Convex queries.
    *   Ensure indexes are defined for all common filter/sort operations.
    *   Profile query performance.
*   **Task 5.2.2:** Optimize Widget SDK bundle size and load time.
*   **Task 5.2.3:** Implement monitoring and alerting.
    *   Set up logging for key actions and errors.
    *   Configure health checks for API endpoints and scheduled jobs.
*   **Deliverable:** A performant, monitored application.

### 5.3. Documentation & Deployment
*   **Task 5.3.1:** Write comprehensive documentation.
    *   `README.md` for the monorepo.
    *   SDK Documentation: Installation, initialization, API reference.
    *   Admin Guide: How to use the dashboard, configure AI, etc.
*   **Task 5.3.2:** Finalize Deployment Pipelines.
    *   CI/CD for `apps/web` (Vercel) and `apps/api` (Convex).
    *   Automated npm publish for `widget-sdk` on version tag.
*   **Task 5.3.3:** Security Audit & Final Review.
    *   Review all environment variables, API keys, and permissions.
    *   Conduct a final penetration test on public endpoints.
*   **Deliverable:** A fully documented, securely deployed, production-ready Live Support Chat SaaS.