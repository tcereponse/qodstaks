# IMPLEMENTATION PLAN

## Project: qswx (Staks SaaS Dashboard)
**Stack:** React Vite, HeroUI, Pentagon 2.0 Architecture
**Total Estimation:** 12-15 days
**Critical Path:** Core Services → Multi-tenancy → Canvas Engine → Integrations → UI

---

## Phase 1: PROJECT FOUNDATION & MONOREPO SETUP
**Objective:** Establish monorepo structure, shared packages, and development tooling.
**Estimation:** 2 days

### 1.1 Monorepo Initialization
- **Task:** Create workspace structure with pnpm
- **Files:**
  - `/package.json` (root)
  - `/pnpm-workspace.yaml`
  - `/apps/web/package.json`
  - `/apps/mobile/package.json`
  - `/packages/shared/package.json`
  - `/services/` (empty directories for each service)
- **Sub-tasks:**
  - Configure pnpm workspace with shared dependencies
  - Set up TypeScript base config
  - Install ESLint, Prettier, Husky for monorepo

### 1.2 Shared Package Core
- **Task:** Build shared TypeScript utilities and types
- **Files:**
  - `/packages/shared/src/types/index.ts` (Core interfaces)
  - `/packages/shared/src/constants/design-tokens.ts` (UI tokens)
  - `/packages/shared/src/utils/validation.ts` (Zod schemas)
  - `/packages/shared/src/api-client/index.ts` (HTTP client)
- **Sub-tasks:**
  - Define `CanvasSpec`, `Tenant`, `User` interfaces
  - Create Zod schemas for API validation
  - Set up axios/fetch wrapper with tenant headers

### 1.3 Development Environment
- **Task:** Configure Docker for local services
- **Files:**
  - `/docker-compose.yml` (PostgreSQL, Redis, Localstack for R2)
  - `/.env.example` (Environment variables template)
  - `/scripts/seed-db.ts` (Database seeding script)
- **Sub-tasks:**
  - Docker setup for database and cache
  - Environment variable validation
  - Database migration scripts

---

## Phase 2: CORE BACKEND SERVICES & MULTI-TENANCY
**Objective:** Implement Pentagon Level 1-4: Gateway, Event Bus, Business Logic, Data Layer with multi-tenancy.
**Estimation:** 3 days

### 2.1 Database Schema & Multi-tenancy Foundation
- **Task:** Implement PostgreSQL schema with tenant isolation
- **Files:**
  - `/services/api-gateway/src/db/schema.ts` (Drizzle schema)
  - `/services/api-gateway/src/db/migrations/0001_init.sql`
  - `/services/api-gateway/src/middleware/tenant-context.ts`
- **Sub-tasks:**
  - Create `tenants`, `users`, `canvas_configs`, `notifications` tables
  - Add `tenant_id` to all tenant-scoped tables
  - Implement tenant context middleware (extracts from JWT/subdomain)

### 2.2 Authentication & Authorization Service
- **Task:** Build custom auth with JWT and role-based access
- **Files:**
  - `/services/api-gateway/src/features/auth/auth.service.ts`
  - `/services/api-gateway/src/features/auth/auth.controller.ts`
  - `/services/api-gateway/src/middleware/auth.middleware.ts`
- **Sub-tasks:**
  - User registration/login endpoints
  - JWT generation/validation with tenant context
  - Role-based permission checks (owner/admin/member/viewer)

### 2.3 Central Controller (Level 1)
- **Task:** Implement API Gateway with routing and validation
- **Files:**
  - `/services/api-gateway/src/System.ts` (App initialization)
  - `/services/api-gateway/src/APIGateway.ts` (Request routing)
  - `/services/api-gateway/src/ValidationMiddleware.ts` (Zod validation)
  - `/services/api-gateway/src/RateLimiter.ts` (Tenant-based rate limiting)
- **Sub-tasks:**
  - Express/Fastify server setup
  - Request validation pipeline
  - Rate limiting per tenant slug

### 2.4 Transmission Network (Level 2)
- **Task:** Set up real-time communication layer
- **Files:**
  - `/services/event-bus/src/EventBus.ts` (Redis pub/sub)
  - `/services/event-bus/src/WebSocketManager.ts` (Socket.IO)
  - `/services/event-bus/src/SyncEngine.ts` (Data synchronization)
- **Sub-tasks:**
  - Redis configuration for event bus
  - Socket.IO server with tenant-based rooms
  - Webhook dispatcher for external services

### 2.5 Substation Business Logic (Level 3)
- **Task:** Core business logic services
- **Files:**
  - `/services/api-gateway/src/features/dashboard/CanvasProcessor.ts`
  - `/services/api-gateway/src/features/dashboard/InteractionMapper.ts`
  - `/services/api-gateway/src/features/tenant/tenant.service.ts`
- **Sub-tasks:**
  - Canvas JSON parsing logic
  - Interaction trigger/binding mapping
  - Tenant configuration management

### 2.6 Microgrid Data Layer (Level 4)
- **Task:** Data persistence and cache layer
- **Files:**
  - `/services/api-gateway/src/db/DatabaseClient.ts` (Drizzle wrapper)
  - `/services/api-gateway/src/cache/RedisCache.ts`
  - `/services/api-gateway/src/storage/R2Storage.ts` (Cloudflare R2 client)
- **Sub-tasks:**
  - Database connection pooling
  - Redis cache for frequent queries
  - R2 client for media uploads

---

## Phase 3: PAYMENT SERVICE (STRIPE) INTEGRATION
**Objective:** Implement Stripe subscriptions, billing portal, and webhook handling.
**Estimation:** 2 days

### 3.1 Stripe Service Core
- **Task:** Build abstraction layer for Stripe operations
- **Files:**
  - `/services/payment-service/src/PaymentService.ts` (Main service class)
  - `/services/payment-service/src/stripe/client.ts` (Stripe SDK wrapper)
  - `/services/payment-service/src/types/subscription.ts` (Billing types)
- **Sub-tasks:**
  - Stripe SDK initialization with webhook secret
  - Create customer with tenant association
  - Subscription plan configuration (free/pro/enterprise)

### 3.2 Subscription Management
- **Task:** Handle subscription lifecycle
- **Files:**
  - `/services/payment-service/src/features/subscriptions/create-subscription.ts`
  - `/services/payment-service/src/features/subscriptions/cancel-subscription.ts`
  - `/services/payment-service/src/features/portal/create-portal-session.ts`
- **Sub-tasks:**
  - Create checkout sessions
  - Customer portal session generation
  - Subscription status synchronization with tenant DB

### 3.3 Webhook Handling
- **Task:** Process Stripe webhooks for real-time updates
- **Files:**
  - `/services/payment-service/src/webhooks/stripe-webhook-handler.ts`
  - `/services/payment-service/src/webhooks/event-processors/`
    - `invoice.paid.ts`
    - `customer.subscription.updated.ts`
    - `customer.subscription.deleted.ts`
- **Sub-tasks:**
  - Webhook signature verification
  - Update tenant billing status
  - Trigger tenant feature updates based on plan

### 3.4 Billing API Endpoints
- **Task:** Expose billing functionality to frontend
- **Files:**
  - `/services/api-gateway/src/features/billing/billing.controller.ts`
  - `/services/api-gateway/src/features/billing/billing.routes.ts`
- **Sub-tasks:**
  - GET `/api/billing/portal` (generate portal link)
  - GET `/api/billing/subscription` (get current subscription)
  - POST `/api/billing/upgrade` (initiate upgrade)

---

## Phase 4: NOTIFICATION SERVICE (PUSH-NOTIF) & MULTI-CHANNEL
**Objective:** Implement push notifications (Expo), Telegram, Discord, and email notifications.
**Estimation:** 2 days

### 4.1 Notification Service Core
- **Task:** Build multi-channel notification dispatcher
- **Files:**
  - `/services/notification-service/src/NotificationHub.ts`
  - `/services/notification-service/src/NotificationService.ts`
  - `/services/notification-service/src/types/notification.ts`
- **Sub-tasks:**
  - Notification queue system (Bull/Redis)
  - User preference checking (email/push/telegram/etc.)
  - Notification template system

### 4.2 Push Notifications (Expo)
- **Task:** Implement mobile push notifications
- **Files:**
  - `/services/notification-service/src/channels/expo-push.ts`
  - `/apps/mobile/src/services/push-notifications.ts`
  - `/packages/shared/src/types/push-notification.ts`
- **Sub-tasks:**
  - Expo Push Token management
  - Push notification sending via Expo SDK
  - Mobile app notification handler

### 4.3 Telegram & Discord Integrations
- **Task:** Connect to messaging platforms
- **Files:**
  - `/services/notification-service/src/channels/telegram-bot.ts`
  - `/services/notification-service/src/channels/discord-webhook.ts`
- **Sub-tasks:**
  - Telegram Bot API integration
  - Discord webhook message sending
  - Channel-specific formatting

### 4.4 Email Notifications
- **Task:** Implement transactional emails
- **Files:**
  - `/services/notification-service/src/channels/email-sender.ts`
  - `/services/notification-service/src/templates/` (Email templates)
- **Sub-tasks:**
  - Resend.net or SMTP integration
  - HTML email templates
  - Email preference management

### 4.5 Notification API
- **Task:** Expose notification functionality
- **Files:**
  - `/services/api-gateway/src/features/notifications/notification.controller.ts`
  - `/services/api-gateway/src/features/notifications/notification.routes.ts`
- **Sub-tasks:**
  - GET `/api/notifications` (user notifications)
  - POST `/api/notifications/test` (send test notification)
  - PUT `/api/notifications/preferences` (update preferences)

---

## Phase 5: MEDIA SERVICE & AUDIO TRANSCRIPTION
**Objective:** Implement file uploads to Cloudflare R2 and AI audio transcription.
**Estimation:** 1.5 days

### 5.1 Cloudflare R2 Storage
- **Task:** Set up file uploads and signed URLs
- **Files:**
  - `/services/media-service/src/R2Storage.ts`
  - `/services/media-service/src/upload-handler.ts`
  - `/services/media-service/src/types/media.ts`
- **Sub-tasks:**
  - R2 bucket configuration
  - Presigned URL generation for uploads
  - File type validation and virus scanning

### 5.2 Audio Transcription Service
- **Task:** Integrate Whisper/Deepgram for audio processing
- **Files:**
  - `/services/media-service/src/AudioTranscriber.ts`
  - `/services/media-service/src/features/transcription/transcribe-audio.ts`
- **Sub-tasks:**
  - Deepgram/Whisper API integration
  - Audio file preprocessing
  - Transcription result storage

### 5.3 Media API Endpoints
- **Task:** Expose media functionality
- **Files:**
  - `/services/api-gateway/src/features/media/media.controller.ts`
  - `/services/api-gateway/src/features/media/media.routes.ts`
- **Sub-tasks:**
  - POST `/api/media/upload` (initiate upload)
  - POST `/api/media/transcribe` (transcribe audio)
  - GET `/api/media/:id` (get media metadata)

---

## Phase 6: WIDGET SDK SERVICE
**Objective:** Build embeddable widget system for third-party integration.
**Estimation:** 1.5 days

### 6.1 Widget SDK Core
- **Task:** Create embeddable iframe/widget system
- **Files:**
  - `/services/widget-sdk-service/src/WidgetSDKService.ts`
  - `/services/widget-sdk-service/src/WidgetGenerator.ts`
  - `/packages/shared/src/widget-sdk/index.ts` (Client SDK)
- **Sub-tasks:**
  - Widget iframe generation
  - Secure communication via postMessage
  - Tenant authentication for widgets

### 6.2 Widget Configuration
- **Task:** Allow widget customization and embedding
- **Files:**
  - `/services/widget-sdk-service/src/types/widget-config.ts`
  - `/services/widget-sdk-service/src/embed-codes/`
- **Sub-tasks:**
  - Widget configuration UI
  - Embed code generation (script tag)
  - Widget theming options

### 6.3 Widget API
- **Task:** Expose widget management
- **Files:**
  - `/services/api-gateway/src/features/widgets/widget.controller.ts`
  - `/services/api-gateway/src/features/widgets/widget.routes.ts`
- **Sub-tasks:**
  - POST `/api/widgets` (create widget)
  - GET `/api/widgets/embed/:id` (get embed code)
  - PUT `/api/widgets/:id/config` (update config)

---

## Phase 7: ADMIN UI & DASHBOARD MANAGEMENT
**Objective:** Build admin interface for tenant and system management.
**Estimation:** 2 days

### 7.1 Admin Layout & Routing
- **Task:** Create admin dashboard structure
- **Files:**
  - `/apps/web/src/admin/layout/AdminLayout.tsx`
  - `/apps/web/src/admin/routes.tsx`
  - `/apps/web/src/admin/components/Sidebar.tsx`
- **Sub-tasks:**
  - Admin route protection (owner/admin roles only)
  - Admin navigation structure
  - Breadcrumb component

### 7.2 Tenant Management
- **Task:** Build UI for tenant administration
- **Files:**
  - `/apps/web/src/admin/pages/tenants/TenantList.tsx`
  - `/apps/web/src/admin/pages/tenants/TenantDetail.tsx`
  - `/apps/web/src/admin/components/forms/TenantForm.tsx`
- **Sub-tasks:**
  - List all tenants with search/filter
  - Tenant creation/editing
  - Tenant feature flag management

### 7.3 User Management
- **Task:** Admin interface for user management
- **Files:**
  - `/apps/web/src/admin/pages/users/UserList.tsx`
  - `/apps/web/src/admin/pages/users/UserInvite.tsx`
- **Sub-tasks:**
  - View users within tenant
  - Invite new users
  - Role assignment

### 7.4 System Analytics
- **Task:** Display system-wide metrics
- **Files:**
  - `/apps/web/src/admin/pages/analytics/Overview.tsx`
  - `/apps/web/src/admin/components/charts/UsageChart.tsx`
- **Sub-tasks:**
  - Tenant count, active users
  - API usage statistics
  - Revenue metrics (if applicable)

---

## Phase 8: CANVAS ENGINE & FRONTEND CORE
**Objective:** Implement Canvas rendering engine and main dashboard UI.
**Estimation:** 2 days

### 8.1 Canvas Renderer (Level 5)
- **Task:** Build JSON Canvas → HeroUI component mapper
- **Files:**
  - `/apps/web/src/engine/canvas/CanvasRenderer.tsx`
  - `/apps/web/src/engine/canvas/componentMap.ts` (Canvas type → HeroUI)
  - `/apps/web/src/engine/canvas/types.ts`
- **Sub-tasks:**
  - Parse CanvasSpec JSON
  - Map to HeroUI components (Navbar, Card, StatsCard, DataTable)
  - Apply styles and positioning

### 8.2 Interaction Engine
- **Task:** Implement trigger/binding system
- **Files:**
  - `/apps/web/src/engine/bindings/InteractionEngine.ts`
  - `/apps/web/src/engine/bindings/binding-handlers/`
    - `navigate.ts`
    - `updateStore.ts`
    - `showNotification.ts`
    - `openModal.ts`
- **Sub-tasks:**
  - Handle onClick, onMount, onHover triggers
  - Execute corresponding bindings
  - State management integration

### 8.3 Main Dashboard Layout
- **Task:** Build tenant dashboard with Canvas
- **Files:**
  - `/apps/web/src/app/dashboard/DashboardPage.tsx`
  - `/apps/web/src/app/dashboard/components/DashboardHeader.tsx`
  - `/apps/web/src/app/dashboard/hooks/useCanvasConfig.ts`
- **Sub-tasks:**
  - Load tenant's active canvas config
  - Render canvas components
  - Real-time updates via WebSocket

### 8.4 State Management (Zustand)
- **Task:** Set up global state stores
- **Files:**
  - `/apps/web/src/app/store/tenantStore.ts`
  - `/apps/web/src/app/store/uiStore.ts`
  - `/apps/web/src/app/store/canvasStore.ts`
- **Sub-tasks:**
  - Tenant context store
  - UI preferences store
  - Canvas state store

---

## Phase 9: WIRING & INTEGRATION
**Objective:** Connect all services, implement API clients, and ensure component interoperability.
**Estimation:** 1.5 days

### 9.1 API Client Integration
- **Task:** Wire up frontend to backend services
- **Files:**
  - `/apps/web/src/lib/api-client/index.ts`
  - `/apps/web/src/lib/api-client/tenants.ts`
  - `/apps/web/src/lib/api-client/canvas.ts`
  - `/apps/web/src/lib/api-client/billing.ts`
  - `/apps/web/src/lib/api-client/notifications.ts`
- **Sub-tasks:**
  - API client with auth headers
  - Type-safe API calls
  - Error handling and retry logic

### 9.2 WebSocket Integration
- **Task:** Connect frontend to real-time events
- **Files:**
  - `/apps/web/src/lib/websocket/socket-client.ts`
  - `/apps/web/src/lib/websocket/event-handlers.ts`
- **Sub-tasks:**
  - Socket