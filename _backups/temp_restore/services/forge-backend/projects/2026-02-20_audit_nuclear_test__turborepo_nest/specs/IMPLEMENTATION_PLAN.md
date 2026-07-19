# IMPLEMENTATION PLAN

## Project Overview
**Project**: audit_nuclear_test  
**Architecture**: Pentagon Architecture (5 Layers)  
**Stack**: Turborepo (Next.js 14 + NestJS + Prisma + PostgreSQL)  
**Core Features**: Multi-tenant SaaS platform for nuclear audit with AI, real-time monitoring, and comprehensive integrations.

---

## Phase 1: PROJECT FOUNDATION & MONOREPO SETUP
**Objective**: Establish the monorepo structure, shared packages, development tooling, and core configuration.
**Estimation**: 2 days

### 1.1 Monorepo Initialization & Tooling
- **Task**: Initialize Turborepo with pnpm workspaces.
  - **File**: `/package.json` (root)
  - **File**: `/pnpm-workspace.yaml`
  - **Sub-tasks**:
    - Configure TypeScript, ESLint, Prettier, and Husky at root level.
    - Set up turbo.json with pipeline definitions for `build`, `dev`, `test`, `lint`.
    - Create `.env.example` and `.env.local` templates.
- **Task**: Create shared configuration packages.
  - **File**: `/packages/shared/package.json`
  - **File**: `/packages/shared/src/config/env.schema.ts` (Zod schema for environment validation)
  - **File**: `/packages/shared/src/utils/logger.ts` (Structured logger)
  - **File**: `/packages/shared/src/utils/error-handler.ts` (Custom error classes)

### 1.2 Core TypeScript Definitions & Schemas
- **Task**: Define shared TypeScript types and Zod validation schemas.
  - **File**: `/packages/shared/src/types/tenant.types.ts` (Tenant, PlanType)
  - **File**: `/packages/shared/src/types/user.types.ts` (User, UserRole, OAuthProvider)
  - **File**: `/packages/shared/src/types/billing.types.ts` (Subscription, Invoice, SubscriptionStatus)
  - **File**: `/packages/shared/src/types/ai.types.ts` (Audit, AIContext, AuditType, AuditStatus)
  - **File**: `/packages/shared/src/schemas/auth.schemas.ts` (Login, Register schemas)
  - **File**: `/packages/shared/src/schemas/billing.schemas.ts` (CreateSubscription, Webhook schemas)
  - **File**: `/packages/shared/src/schemas/ai.schemas.ts` (CreateAudit, QueryAI schemas)

### 1.3 Database Package Setup
- **Task**: Initialize Prisma in the database package.
  - **File**: `/packages/database/package.json`
  - **File**: `/packages/database/prisma/schema.prisma` (Initial schema with all models: Tenant, User, Subscription, Audit, AIContext, File, Session, Invoice)
  - **Sub-tasks**:
    - Configure connection to PostgreSQL.
    - Generate Prisma Client (`@prisma/client`).
    - Create the package's `index.ts` to export the Prisma client instance.
- **Task**: Create database seed scripts.
  - **File**: `/packages/database/prisma/seed.ts` (Seed super admin, test tenants)

---

## Phase 2: CORE BACKEND INFRASTRUCTURE & AUTH
**Objective**: Build the NestJS API foundation, implement multi-tenancy, authentication, and core database services.
**Estimation**: 3 days

### 2.1 NestJS API Application Setup
- **Task**: Initialize NestJS application with core modules.
  - **File**: `/apps/api/package.json`
  - **File**: `/apps/api/src/main.ts` (App bootstrap with validation pipe, CORS)
  - **File**: `/apps/api/src/app.module.ts` (Root module imports)
  - **Sub-tasks**:
    - Configure global exception filter and logging interceptor.
    - Set up dependency injection for the shared database package.

### 2.2 Multi-tenancy Middleware & Guards
- **Task**: Implement tenant isolation.
  - **File**: `/apps/api/src/common/middleware/tenant.middleware.ts` (Extracts tenant ID from subdomain/JWT)
  - **File**: `/apps/api/src/common/guards/tenant.guard.ts` (Ensures user belongs to the resolved tenant)
  - **File**: `/apps/api/src/common/decorators/tenant.decorator.ts` (Custom decorator to inject tenant context)
  - **Test**: Verify tenant data isolation in API responses.

### 2.3 Authentication Module (OAuth2)
- **Task**: Implement Passport.js strategies.
  - **File**: `/apps/api/src/modules/auth/auth.module.ts`
  - **File**: `/apps/api/src/modules/auth/strategies/google.strategy.ts`
  - **File**: `/apps/api/src/modules/auth/strategies/github.strategy.ts`
  - **File**: `/apps/api/src/modules/auth/strategies/microsoft.strategy.ts`
  - **File**: `/apps/api/src/modules/auth/auth.service.ts` (User creation/lookup, session management)
  - **File**: `/apps/api/src/modules/auth/auth.controller.ts` (`/auth/:provider`, `/auth/callback`, `/auth/logout`)
- **Task**: Implement Role-Based Access Control (RBAC).
  - **File**: `/apps/api/src/common/guards/roles.guard.ts`
  - **File**: `/apps/api/src/common/decorators/roles.decorator.ts` (e.g., `@Roles(UserRole.TENANT_ADMIN)`)

### 2.4 Core Database Services & API Endpoints
- **Task**: Create CRUD services for core entities.
  - **File**: `/apps/api/src/modules/tenants/tenants.service.ts` & `tenants.controller.ts` (Manage tenant settings - admin only)
  - **File**: `/apps/api/src/modules/users/users.service.ts` & `users.controller.ts` (User management within a tenant)
  - **File**: `/apps/api/src/modules/audits/audits.service.ts` & `audits.controller.ts` (Basic CRUD for Audit model)
  - **Sub-tasks**:
    - All services must inject and use the tenant context.
    - Implement proper validation using shared Zod schemas.

---

## Phase 3: PAYMENTS & SUBSCRIPTIONS (STRIPE)
**Objective**: Integrate Stripe for customer management, subscriptions, and webhook handling.
**Estimation**: 2 days

### 3.1 Stripe Module Setup
- **Task**: Configure Stripe SDK and create services.
  - **File**: `/apps/api/src/modules/billing/billing.module.ts`
  - **File**: `/apps/api/src/modules/billing/stripe.config.ts` (Initialize Stripe with secret key)
  - **File**: `/apps/api/src/modules/billing/billing.service.ts`
    - `createCustomer(tenant, user)`
    - `createSubscription(customerId, priceId)`
    - `cancelSubscription(subscriptionId)`
    - `getInvoices(customerId)`
- **Task**: Create subscription management endpoints.
  - **File**: `/apps/api/src/modules/billing/billing.controller.ts`
    - `POST /billing/create-checkout-session`
    - `POST /billing/customer-portal`
    - `GET /billing/subscription`

### 3.2 Stripe Webhook Handler
- **Task**: Implement secure webhook endpoint to sync Stripe events with DB.
  - **File**: `/apps/api/src/modules/billing/webhooks/stripe.webhook.controller.ts`
  - **File**: `/apps/api/src/modules/billing/webhooks/stripe.webhook.service.ts`
    - Handle `customer.subscription.updated`, `invoice.paid`, `customer.subscription.deleted`.
    - Update `Subscription` and `Invoice` models accordingly.
  - **Critical**: Implement Stripe signature verification.

### 3.3 Subscription Service & Tenant Plan Enforcement
- **Task**: Create service to check tenant's plan and features.
  - **File**: `/apps/api/src/modules/billing/subscriptions/subscription.service.ts`
    - `getTenantPlan(tenantId): PlanType`
    - `checkFeatureAccess(tenantId, feature): boolean`
- **Task**: Create a guard to protect routes based on subscription plan.
  - **File**: `/apps/api/src/common/guards/subscription.guard.ts`

---

## Phase 4: REAL-TIME COMMUNICATION & NOTIFICATIONS
**Objective**: Implement WebSocket gateway for live monitoring and set up multi-channel notification system.
**Estimation**: 2 days

### 4.1 WebSocket Gateway (Socket.io)
- **Task**: Set up Socket.io with NestJS.
  - **File**: `/apps/api/src/modules/events/websocket.gateway.ts`
    - Handle `connection`, `disconnect`.
    - Implement room joining based on `tenantId`.
    - Emit events: `audit:updated`, `alert:triggered`, `system:notification`.
  - **File**: `/apps/api/src/modules/events/websocket.module.ts`
- **Task**: Create frontend WebSocket client utility.
  - **File**: `/apps/web/src/lib/websocket.ts` (Hook/context for React)

### 4.2 Notification Service & Integrations
- **Task**: Create abstract notification service and queue (BullMQ).
  - **File**: `/apps/api/src/modules/events/notification.service.ts` (Base service with `send()` method)
  - **File**: `/apps/api/src/modules/events/notification.processor.ts` (BullMQ worker)
- **Task**: Implement specific notification channels.
  - **File**: `/apps/api/src/modules/events/telegram.bot.ts` (Using Telegraf, for critical alerts)
  - **File**: `/apps/api/src/modules/events/discord.webhook.ts` (Using Discord.js, for team updates)
  - **File**: `/apps/api/src/modules/events/email.service.ts` (Using Resend, for reports and digests)
- **Task**: Create API to trigger notifications.
  - **File**: `/apps/api/src/modules/events/notification.controller.ts` (`POST /notifications`)

---

## Phase 5: AI AGENT & VECTOR DATABASE (RAG)
**Objective**: Build the AI agent with Retrieval-Augmented Generation for nuclear domain expertise.
**Estimation**: 3 days

### 5.1 Vector Database Integration (Pinecone)
- **Task**: Set up Pinecone client and embedding service.
  - **File**: `/packages/vector-db/package.json`
  - **File**: `/packages/vector-db/src/pinecone.client.ts` (Initialize index)
  - **File**: `/packages/vector-db/src/embeddings.service.ts` (Generate embeddings using OpenAI `text-embedding-ada-002`)
- **Task**: Create RAG indexer service.
  - **File**: `/packages/vector-db/src/rag-indexer.ts`
    - `indexDocument(tenantId, text, metadata)`
    - `queryIndex(tenantId, query, topK)`

### 5.2 AI Agent Module (LangChain)
- **Task**: Create the core AI agent service with context retrieval.
  - **File**: `/apps/api/src/modules/ai-agent/ai-agent.module.ts`
  - **File**: `/apps/api/src/modules/ai-agent/rag.service.ts`
    - `retrieveContext(tenantId, query)`
    - `generateResponse(query, context)`
  - **File**: `/apps/api/src/modules/ai-agent/prompts/nuclear.prompts.ts` (System prompts for compliance, safety, etc.)
- **Task**: Implement AI agent endpoints.
  - **File**: `/apps/api/src/modules/ai-agent/agent.controller.ts`
    - `POST /ai/query` (For chat)
    - `POST /ai/analyze-audit` (To analyze an audit draft)

### 5.3 AI Context Management
- **Task**: Create service to manage the `AIContext` model and keep it synced with Pinecone.
  - **File**: `/apps/api/src/modules/ai-agent/vector.store.ts`
    - Methods to store, update, and delete context vectors in both DB and Pinecone.
- **Task**: Create a cron job to periodically re-index documents.
  - **File**: `/apps/api/src/modules/cron/rag-indexer.cron.ts`

---

## Phase 6: AUDIO PROCESSING & STORAGE
**Objective**: Implement audio upload, transcription (Whisper), and secure cloud storage (R2/S3).
**Estimation**: 2 days

### 6.1 File Storage Module (R2/S3)
- **Task**: Set up AWS SDK v3 for Cloudflare R2 / AWS S3.
  - **File**: `/apps/api/src/modules/storage/storage.module.ts`
  - **File**: `/apps/api/src/modules/storage/r2.service.ts`
    - `uploadFile(tenantId, fileBuffer, fileName)`
    - `getFileUrl(key)`
    - `deleteFile(key)`
  - **File**: `/apps/api/src/modules/storage/upload.validator.ts` (Validate file type, size)
- **Task**: Create file management endpoints.
  - **File**: `/apps/api/src/modules/storage/storage.controller.ts`
    - `POST /storage/upload`
    - `GET /storage/files`
    - `DELETE /storage/files/:id`

### 6.2 Audio Transcription Service (OpenAI Whisper)
- **Task**: Integrate Whisper for audio analysis.
  - **File**: `/apps/api/src/modules/audio/audio.module.ts`
  - **File**: `/apps/api/src/modules/audio/transcription.service.ts`
    - `transcribeAudio(fileUrl): string` (Calls OpenAI Whisper API)
    - `analyzeTranscript(transcript): Json` (Basic keyword/ anomaly detection)
- **Task**: Create audio processing endpoints.
  - **File**: `/apps/api/src/modules/audio/audio.controller.ts`
    - `POST /audio/transcribe`
    - `POST /audio/analyze`

---

## Phase 7: ADMIN UI & DASHBOARD
**Objective**: Build the Next.js 14 frontend application with Admin and User dashboards.
**Estimation**: 3 days

### 7.1 Next.js Application Setup & Auth Flow
- **Task**: Initialize Next.js 14 (App Router) with shadcn/ui.
  - **File**: `/apps/web/package.json`
  - **File**: `/apps/web/src/app/layout.tsx` (Root layout with Providers: Theme, Auth, QueryClient)
  - **File**: `/apps/web/src/components/ui/` (Install and configure shadcn/ui components)
- **Task**: Implement authentication pages and client-side auth logic.
  - **File**: `/apps/web/src/app/(auth)/login/page.tsx` (OAuth provider buttons)
  - **File**: `/apps/web/src/lib/auth.ts` (React context/hooks for auth state, `useSession()`)
  - **File**: `/apps/web/src/middleware.ts` (Protect routes based on auth status)

### 7.2 Admin Dashboard
- **Task**: Build admin-only views for system management.
  - **File**: `/apps/web/src/app/admin/layout.tsx` (Admin layout with navigation)
  - **File**: `/apps/web/src/app/admin/tenants/page.tsx` (List/Create/Edit tenants)
  - **File**: `/apps/web/src/app/admin/users/page.tsx` (Manage system users)
  - **File**: `/apps/web/src/app/admin/analytics/page.tsx` (System-wide metrics)
  - **File**: `/apps/web/src/components/admin/` (Reusable admin components)

### 7.3 User Dashboard (Tenant-Specific)
- **Task**: Build the main user dashboard for audit management.
  - **File**: `/apps/web/src/app/(dashboard)/layout.tsx` (Tenant layout with sidebar)
  - **File**: `/apps/web/src/app/(dashboard)/audits/page.tsx` (List audits, create new)
  - **File**: `/apps/web/src/app/(dashboard)/audits/[id]/page.tsx` (Audit detail view with AI analysis panel)
  - **File**: `/apps/web/src/app/(dashboard)/realtime/page.tsx` (Live monitoring view with WebSocket feeds)
  - **File**: `/apps/web/src/components/dashboard/` (Audit cards, charts, real-time widgets)

### 7.4 Billing & Settings Pages
- **Task**: Create user-facing billing portal and settings.
  - **File**: `/apps/web/src/app/(dashboard)/billing/page.tsx` (Subscription status, upgrade button, invoices)
  - **File**: `/apps/web/src/app/(dashboard)/settings/page.tsx` (Tenant settings, notification preferences)
  - **File**: `/apps/web/src/lib/stripe.ts` (Frontend Stripe.js for checkout)

---

## Phase 8: WIDGET SDK DEVELOPMENT
**Objective**: Create an embeddable React SDK for external client integration.
**Estimation**: 2 days

### 8.1 SDK Package Structure
- **Task**: Initialize the widget SDK package (Vite/React).
  - **File**: `/packages/widget-sdk/package.json`
  - **File**: `/packages/widget-sdk/vite.config.ts`
  - **File**: `/packages/widget-sdk/src/index.ts` (Main exports)
- **Task**: Build core widget components.
  - **File**: `/packages/widget-sdk/src/components/AuditWidget.tsx` (Displays a specific audit)
  - **File**: `/packages/widget-sdk/src/components/RealTimeMonitor.tsx` (Shows live alerts/status)
  - **File**: `/packages/widget-sdk/src/components/AIAssistant.tsx` (Chat interface to the RAG agent)

### 8.2 SDK Hooks & Context
- **Task**: Create React hooks for easy integration.
  - **File**: `/packages/widget-sdk/src/hooks/useTenant.ts` (Manages tenant context)
  - **File**: `/packages/widget-sdk/src/hooks/useWebSocket.ts` (Connects to the tenant's WS feed)
  - **File**: `/packages/widget-sdk/src/hooks/useAIQuery.ts` (Makes queries to the AI agent)
- **Task**: Create provider for authentication/configuration.
  - **File**: `/packages/widget-sdk/src/providers/WidgetProvider.tsx`

### 8.3 Documentation & Build
- **Task**: Build SDK and prepare for distribution.
  - Configure build output for UMD and ESM.
  - Create a basic README with usage examples.
  - Test embedding in a simple HTML page.

---

## Phase 9: CRON JOBS, MAINTENANCE & WIRING
**Objective**: Implement scheduled tasks, finalize service integration, and ensure all components are wired together.
**Estimation**: 2 days

### 9.1 Scheduled Tasks (Cron Jobs)
- **Task**: Implement report generation cron.
  - **File**: `/apps/api/src/modules/cron/report.generator.ts` (Generates weekly/monthly audit reports per tenant)
- **Task**: Implement data cleanup and backup jobs.
  - **File**: `/apps/api/src/modules/cron/data.cleaner.ts` (Archives old audits, cleans temp files)
  - **File**: `/apps/api/src/modules/cron/backup.service.ts` (Triggers database backups)
- **Task**: Set up cron scheduling (using `@nestjs/schedule`).

### 9.2 System Wiring & Integration Testing
- **Task**: Ensure all modules are properly imported in the root `AppModule`.
  - Verify dependency injection works across: Auth, Billing, AI, Events, Storage, Cron.
- **Task**: Create end-to-end integration tests for critical flows.
  - **Flow 1**: User Sign-up -> Tenant Creation -> Subscription -> Access Dashboard.
  - **Flow 2**: Create Audit -> AI Analysis -> Trigger Notification -> View in Real-time.
- **Task**: Configure global request/response logging and audit trails.

### 9.3 Environment Configuration & Secrets
- **Task**: Finalize environment variable setup for all services.
  - Database, Redis, Stripe, OAuth keys, OpenAI, Pinecone, R2/S3, Telegram/Discord/Resend tokens.
  - Ensure they are validated via the shared `env.schema.ts`.

---

## Phase 10: TESTING, POLISH & DEPLOYMENT PREPARATION
**Objective**: Write comprehensive tests, optimize performance, and prepare for production deployment.
**Estimation**: 2 days

### 10.1 Testing Strategy Implementation
- **Task**: Write unit tests for core services.
  - Auth service, Billing service, AI RAG service, Notification service.
- **Task**: Write integration tests for API endpoints.
  - Use Supertest to test controllers with a test database.
- **Task**: Write end-to-end tests for critical user journeys (using Playwright).
  - Admin creates a tenant.
  - User submits an audit and receives AI feedback.

### 10.2 Performance Optimization & Monitoring
- **Task**: Implement caching with Redis for frequent queries.
  - Cache tenant plan, user sessions, static AI contexts.
- **Task**: Add application performance monitoring (APM).
  - Integrate Sentry for error tracking.
  - Add health check endpoints (`/health`, `/ready`).
- **Task**: Optimize database queries and add necessary indexes.

### 10.3 Production Deployment Configuration
- **Task**: Create Dockerfiles for `api` and `web` applications.
  - **File**: `/apps/api/Dockerfile`
  - **File**: `/apps/web/Dockerfile`
- **Task**: Create `docker-compose.yml` for local development and production services (PostgreSQL, Redis).
- **Task**: Set up CI/CD pipeline configuration (GitHub Actions).
  - **File**: `/.github/workflows/ci.yml` (Run tests, lint, build on PR)
  - **File**: `/.github/workflows/cd.yml` (Deploy to production on merge to main)
- **Task**: Prepare production environment variables and secrets management.

---

## Phase 11: FINAL QA & DOCUMENTATION
**Objective**: Conduct final quality assurance, user acceptance testing, and complete project documentation.
**Estimation**: 1 day

### 11.1 Comprehensive Quality Assurance
- **Task**: Security audit: Review authentication, authorization, and data isolation.
- **Task**: Load testing: Simulate multiple tenants and users on key endpoints.
- **Task**: Cross-browser and mobile responsiveness testing for the web app.

### 11.2 Documentation
- **Task**: Write API documentation (using Swagger/OpenAPI).
  - **File**: `/apps/api/src/swagger.ts` (Auto-generate from decorators)
- **Task**: Create user guides for Admin, Tenant Admin, and End Users.
- **Task**: Create technical setup guide for development and deployment.

### 11.3 Handoff & Launch Preparation
- **Task**: Final code review and merge of all features.
- **Task**: Prepare deployment checklist and rollback plan.
- **Task**: Conduct a final demo with stakeholders.

---

## Total Estimated Timeline: ~24 days

**Critical Path Dependencies**:
1.  **Phase 1-2** (Foundation & Auth) must be completed before any dependent feature.
2.  **Phase 3** (Stripe) is needed for Phase 7 (Billing UI).
3.  **Phase 4** (WebSockets) is needed for Phase 7 (Realtime UI) and Phase 8 (SDK).
4.  **Phase 5** (AI Agent) is a core feature for audit analysis.
5.  **Phases 7 & 8** (UI & SDK) depend on all backend services being functional.

**Risk Mitigation**:
- Start with a bare-bones multi-tenant CRUD for Audits (Phase 2) to validate the core architecture early.
- Implement Stripe webhooks and AI RAG with mocked responses initially to unblock frontend development.
- Develop the Widget SDK in parallel with the main web app, sharing components where possible.