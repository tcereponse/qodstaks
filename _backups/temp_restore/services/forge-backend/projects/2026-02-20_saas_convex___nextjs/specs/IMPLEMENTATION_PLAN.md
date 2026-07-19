# IMPLEMENTATION PLAN

## Project Overview
**Project:** SAAS CONVEX - Hybrid AI-Human Support Platform  
**Stack:** Next.js 15 (App Router), Convex (Database/Realtime), TypeScript, Tailwind CSS, Shadcn/ui  
**Architecture:** Pentagon Architecture (5 Layers)  
**Key Features:** Multi-tenant chat widget, AI agent pipeline, real-time dashboard, audio support, notifications, Stripe billing

---

## Phase 1: PROJECT FOUNDATION & CORE INFRASTRUCTURE
**Estimation: 2 days**  
*Establish the monorepo structure, core dependencies, and development environment.*

### 1.1 Project Initialization & Tooling
**Duration:** 4 hours
- [ ] Initialize Next.js 15 project with TypeScript and App Router
  - `npx create-next-app@latest nextjs-app --typescript --tailwind --app`
- [ ] Configure Convex project and CLI
  - `npm install convex`
  - `npx convex dev` initialization
  - Create `convex/` directory structure
- [ ] Set up development tooling
  - ESLint, Prettier, TypeScript strict config
  - Git hooks with Husky
  - Environment variables template (`.env.example`)
- [ ] Configure Tailwind CSS with custom theme
  - `tailwind.config.ts` with brand colors
  - CSS variables for theming

### 1.2 Authentication Foundation
**Duration:** 4 hours
- [ ] Set up Clerk authentication
  - `npm install @clerk/nextjs`
  - Configure middleware: `middleware.ts`
  - Create auth layout: `app/(auth)/layout.tsx`
- [ ] Implement multi-tenant user context
  - Create `lib/auth/tenant-context.ts`
  - Build tenant resolution middleware
- [ ] Set up protected route patterns
  - Create `app/(dashboard)/layout.tsx` with auth check
  - Implement role-based access control skeleton

### 1.3 Core UI Component Library
**Duration:** 4 hours
- [ ] Install and configure Shadcn/ui
  - `npx shadcn@latest init`
  - Configure component path: `components/ui/`
- [ ] Build foundational UI components
  - `components/ui/button.tsx`, `card.tsx`, `dialog.tsx`
  - `components/ui/input.tsx`, `textarea.tsx`, `select.tsx`
  - `components/ui/table.tsx`, `badge.tsx`, `avatar.tsx`
- [ ] Create layout components
  - `components/layout/sidebar.tsx`
  - `components/layout/header.tsx`
  - `components/layout/main-container.tsx`

### 1.4 State Management & Utilities
**Duration:** 4 hours
- [ ] Set up Zustand for client state
  - `npm install zustand`
  - Create `lib/stores/` directory
- [ ] Implement Convex React integration
  - Create `lib/convex/provider.tsx`
  - Build custom hooks: `lib/hooks/use-convex-query.ts`
- [ ] Create utility libraries
  - `lib/utils/cn.ts` (classname utilities)
  - `lib/utils/format.ts` (date, number formatting)
  - `lib/utils/validation.ts` (schema validation)

---

## Phase 2: DATABASE SCHEMA & BACKEND CORE
**Estimation: 3 days**  
*Define all data models, Convex schema, and core backend functions.*

### 2.1 Convex Schema Definition
**Duration:** 6 hours
- [ ] Define core tables in `convex/schema.ts`
  - Users table with Clerk integration
  - Websites table with widget configuration
  - Conversations table with metadata
  - Messages table with AI metadata
  - Memories table with vector embeddings
  - Subscriptions table with Stripe integration
  - Notifications table with multi-channel support
- [ ] Set up indexes for all query patterns
- [ ] Configure validation rules and constraints

### 2.2 Core Convex Functions
**Duration:** 6 hours
- [ ] Create user management functions
  - `convex/users.ts`: syncUser, updateUser, getUserByClerkId
  - `convex/tenants.ts`: createTenant, getTenantUsers
- [ ] Build website/tenant functions
  - `convex/websites.ts`: createWebsite, updateWidgetConfig, verifyInstallation
- [ ] Implement conversation management
  - `convex/conversations.ts`: createConversation, assignAgent, updateStatus
- [ ] Create message handling functions
  - `convex/messages.ts`: sendMessage, markAsRead, getConversationMessages

### 2.3 Real-time Event System
**Duration:** 4 hours
- [ ] Set up Convex real-time subscriptions
  - `lib/realtime/subscriptions.ts`: conversation updates, new messages
  - `lib/realtime/presence.ts`: agent availability tracking
- [ ] Create event bus for cross-module communication
  - `lib/events/bus.ts`: publish/subscribe system
  - `lib/events/types.ts`: event type definitions
- [ ] Implement WebSocket connection management
  - `lib/realtime/connection-manager.ts`

### 2.4 File Storage & R2 Integration
**Duration:** 4 hours
- [ ] Set up Cloudflare R2 storage
  - `lib/storage/r2-client.ts`: R2 client configuration
  - Create bucket policies and CORS configuration
- [ ] Implement file upload functions
  - `convex/upload.ts`: generatePresignedUrl, completeUpload
  - `lib/storage/upload-handler.ts`: multipart upload support
- [ ] Create file management utilities
  - `lib/storage/file-utils.ts`: validation, MIME type detection
  - Support for audio, images, and attachments

---

## Phase 3: AUTHENTICATION & MULTI-TENANCY
**Estimation: 2 days**  
*Complete auth flow, tenant isolation, and permission system.*

### 3.1 Clerk Authentication Integration
**Duration:** 4 hours
- [ ] Complete auth pages
  - `app/(auth)/login/page.tsx`
  - `app/(auth)/register/page.tsx`
  - `app/(auth)/callback/page.tsx`
- [ ] Implement session management
  - `lib/auth/session.ts`: getSession, validateSession
  - Sync Clerk user to Convex on login
- [ ] Create auth middleware enhancements
  - Tenant-based route protection
  - Role-based redirects

### 3.2 Multi-tenant Architecture
**Duration:** 6 hours
- [ ] Implement tenant context provider
  - `components/providers/tenant-provider.tsx`
  - `lib/hooks/use-tenant.ts`: tenant-aware hooks
- [ ] Create tenant isolation middleware
  - `convex/middleware/tenant-filter.ts`: automatic tenant filtering
  - Row-level security for all queries
- [ ] Build tenant switching UI
  - `components/tenant/tenant-switcher.tsx`
  - `components/tenant/create-tenant-dialog.tsx`

### 3.3 Role-Based Access Control
**Duration:** 4 hours
- [ ] Define permission system
  - `lib/auth/permissions.ts`: permission constants and checks
  - Role definitions: owner, admin, agent, user
- [ ] Implement permission hooks
  - `lib/hooks/use-permissions.ts`: check user permissions
  - `lib/hooks/use-role.ts`: get user role
- [ ] Create permission-aware components
  - `components/auth/permission-guard.tsx`
  - `components/auth/role-based-view.tsx`

### 3.4 User Management UI
**Duration:** 4 hours
- [ ] Build user settings page
  - `app/(dashboard)/settings/profile/page.tsx`
  - `app/(dashboard)/settings/team/page.tsx`
- [ ] Create team invitation system
  - `convex/invitations.ts`: sendInvitation, acceptInvitation
  - Email invitation flow
- [ ] Implement user role management
  - Role change UI with confirmation
  - Audit logging for role changes

---

## Phase 4: CHAT WIDGET SDK DEVELOPMENT
**Estimation: 3 days**  
*Build the embeddable chat widget and TypeScript SDK.*

### 4.1 Widget SDK Core
**Duration:** 6 hours
- [ ] Create standalone widget package
  - `packages/widget-sdk/package.json`
  - `packages/widget-sdk/src/index.ts`: main entry point
- [ ] Implement widget initialization
  - `packages/widget-sdk/src/init.ts`: load script, configuration
  - `packages/widget-sdk/src/config.ts`: type-safe configuration
- [ ] Build widget container
  - `packages/widget-sdk/src/widget-container.ts`: DOM injection, styling
  - CSS isolation with shadow DOM or scoped styles

### 4.2 Widget UI Components
**Duration:** 6 hours
- [ ] Create chat bubble component
  - `packages/widget-sdk/src/components/bubble.tsx`
  - Customizable colors, position, animation
- [ ] Build chat interface
  - `packages/widget-sdk/src/components/chat-window.tsx`
  - Message list, input area, file upload
- [ ] Implement launcher button
  - `packages/widget-sdk/src/components/launcher.tsx`
  - Unread badge, animation states
- [ ] Add typing indicator
  - `packages/widget-sdk/src/components/typing-indicator.tsx`

### 4.3 Widget Communication Layer
**Duration:** 4 hours
- [ ] Implement WebSocket connection
  - `packages/widget-sdk/src/connection/websocket-client.ts`
  - Reconnection logic, heartbeat
- [ ] Create message queue system
  - `packages/widget-sdk/src/connection/message-queue.ts`
  - Offline support, retry logic
- [ ] Build event system
  - `packages/widget-sdk/src/events/event-emitter.ts`
  - Custom events: message, typing, connection

### 4.4 Widget Configuration & API
**Duration:** 4 hours
- [ ] Create configuration API
  - `packages/widget-sdk/src/api/config.ts`: update config dynamically
  - `packages/widget-sdk/src/api/events.ts`: track user events
- [ ] Implement session tracking
  - `packages/widget-sdk/src/session/tracker.ts`: page views, time on site
  - `packages/widget-sdk/src/session/storage.ts`: localStorage management
- [ ] Build widget delivery system
  - `app/api/widget/script/route.ts`: dynamic script delivery
  - CDN configuration for production

---

## Phase 5: AI AGENT PIPELINE & MEMORY SYSTEM
**Estimation: 3 days**  
*Implement AI integration, memory system, and human handoff.*

### 5.1 AI Provider Integration
**Duration:** 6 hours
- [ ] Set up AI provider clients
  - `lib/ai/providers/openai-client.ts`: OpenAI integration
  - `lib/ai/providers/claude-client.ts`: Anthropic Claude integration
  - `lib/ai/providers/mcp-client.ts`: Model Context Protocol
- [ ] Create AI orchestration layer
  - `convex/agents/orchestrator.ts`: route to appropriate provider
  - `convex/agents/prompt-manager.ts`: system prompt management
- [ ] Implement response streaming
  - `convex/agents/streaming.ts`: SSE streaming for AI responses
  - `lib/ai/stream-parser.ts`: parse streaming responses

### 5.2 Memory Vector Database
**Duration:** 6 hours
- [ ] Set up vector embeddings
  - `lib/vector/embedding-service.ts`: generate embeddings
  - Support for OpenAI embeddings and local models
- [ ] Implement memory storage and retrieval
  - `convex/memories.ts`: createMemory, searchMemories
  - Similarity search with cosine distance
- [ ] Create memory management UI
  - `app/(dashboard)/memories/page.tsx`: view and edit memories
  - `components/admin/memory-editor.tsx`: edit memory content

### 5.3 Human-AI Handoff System
**Duration:** 4 hours
- [ ] Implement handoff logic
  - `convex/agents/handoff.ts`: detect when human needed
  - Criteria: complexity, sentiment, user request
- [ ] Create agent assignment system
  - `convex/agents/assignment.ts`: round-robin, skills-based
  - `convex/agents/availability.ts`: track agent status
- [ ] Build handoff notification system
  - Real-time notification to available agents
  - Escalation rules for urgent conversations

### 5.4 Training Data Pipeline
**Duration:** 4 hours
- [ ] Create memory generation pipeline
  - `convex/jobs/memory-generation.ts`: scheduled job
  - Extract Q/A pairs from human responses
- [ ] Implement quality scoring
  - `convex/agents/quality-scorer.ts`: score memory usefulness
  - Filter out low-quality memories
- [ ] Build training data export
  - `app/(dashboard)/settings/ai/training-data/page.tsx`
  - Export memories for fine-tuning

---

## Phase 6: REAL-TIME ADMIN DASHBOARD
**Estimation: 2 days**  
*Build the main admin interface with real-time updates.*

### 6.1 Dashboard Layout & Navigation
**Duration:** 4 hours
- [ ] Create main dashboard layout
  - `app/(dashboard)/layout.tsx`: sidebar, header, main content
  - Responsive design for desktop/tablet
- [ ] Implement navigation system
  - `components/navigation/sidebar-nav.tsx`
  - `components/navigation/header-nav.tsx`
  - Active state management
- [ ] Build dashboard homepage
  - `app/(dashboard)/page.tsx`: overview stats, recent activity
  - Real-time metrics display

### 6.2 Conversation Management UI
**Duration:** 6 hours
- [ ] Create conversation list view
  - `app/(dashboard)/conversations/page.tsx`
  - Filtering, sorting, search
  - Real-time updates for new messages
- [ ] Build conversation detail view
  - `app/(dashboard)/conversations/[id]/page.tsx`
  - Message thread with real-time updates
  - User context sidebar
- [ ] Implement agent workspace
  - `components/admin/conversation-workspace.tsx`
  - Quick replies, canned responses
  - File attachment interface

### 6.3 Real-time Analytics Dashboard
**Duration:** 4 hours
- [ ] Create analytics components
  - `components/analytics/metrics-cards.tsx`: KPIs
  - `components/analytics/charts/response-time-chart.tsx`
  - `components/analytics/charts/conversation-volume-chart.tsx`
- [ ] Implement real-time data updates
  - Convex subscriptions for live metrics
  - WebSocket updates for agent activity
- [ ] Build reporting filters
  - Date range picker
  - Website filter
  - Agent performance comparison

### 6.4 Website Management Interface
**Duration:** 4 hours
- [ ] Create website list view
  - `app/(dashboard)/websites/page.tsx`
  - Installation status, conversation counts
- [ ] Build website configuration
  - `app/(dashboard)/websites/[id]/page.tsx`
  - Widget customization (colors, position, messages)
  - AI settings (model, temperature, prompts)
- [ ] Implement installation guide
  - `components/website/installation-guide.tsx`
  - Script snippet with dynamic values
  - Verification status

---

## Phase 7: AUDIO PROCESSING & TRANSCRIPTION
**Estimation: 2 days**  
*Implement audio recording, transcription, and playback features.*

### 7.1 Audio Recording System
**Duration:** 4 hours
- [ ] Implement browser audio recording
  - `lib/audio/recorder.ts`: Web Audio API wrapper
  - Support for MP3, WAV, Opus formats
- [ ] Create recording UI components
  - `components/chat/audio-recorder.tsx`
  - Visual feedback, waveform display
  - `components/chat/audio-visualizer.tsx`
- [ ] Build recording management
  - `convex/audio/recordings.ts`: store recording metadata
  - Chunked upload for large recordings

### 7.2 Transcription Service
**Duration:** 4 hours
- [ ] Integrate transcription providers
  - `lib/audio/transcription/openai-whisper.ts`
  - `lib/audio/transcription/deepgram.ts`
  - Fallback chain for reliability
- [ ] Implement transcription queue
  - `convex/audio/transcription-queue.ts`
  - Background processing with retries
- [ ] Create transcription editor
  - `components/audio/transcription-editor.tsx`
  - Edit AI-generated transcripts
  - Timestamp synchronization

### 7.3 Audio Playback & Synchronization
**Duration:** 4 hours
- [ ] Build audio player component
  - `components/audio/audio-player.tsx`
  - Play/pause, seek, speed control
  - Waveform visualization
- [ ] Implement transcript synchronization
  - `lib/audio/sync-transcript.ts`
  - Highlight current spoken word
  - Click transcript to seek audio
- [ ] Create audio message component
  - `components/chat/audio-message.tsx`
  - Inline playback in chat thread

### 7.4 Audio Storage & Optimization
**Duration:** 4 hours
- [ ] Implement audio compression
  - `lib/audio/compression.ts`: browser-side compression
  - Bitrate adjustment based on network
- [ ] Create audio storage management
  - `convex/audio/storage.ts`: track storage usage
  - Automatic cleanup of old recordings
- [ ] Build audio analytics
  - `lib/audio/analytics.ts`: recording duration, quality metrics
  - Storage cost optimization

---

## Phase 8: NOTIFICATION SYSTEM (MULTI-CHANNEL)
**Estimation: 2 days**  
*Implement Telegram, Discord, email, and push notifications.*

### 8.1 Notification Dispatcher
**Duration:** 4 hours
- [ ] Create notification core system
  - `lib/notifications/dispatcher.ts`: fan-out to channels
  - `lib/notifications/queue.ts`: rate limiting, retries
- [ ] Implement notification templates
  - `lib/notifications/templates/`: template system
  - Variables: {user}, {conversation}, {website}
- [ ] Build user preference system
  - `convex/notifications/preferences.ts`
  - Per-channel opt-in/opt-out

### 8.2 Telegram Integration
**Duration:** 4 hours
- [ ] Set up Telegram Bot API
  - `lib/notifications/channels/telegram.ts`
  - Webhook configuration
- [ ] Implement Telegram commands
  - `/start`, `/stop`, `/status`
  - Conversation assignment via Telegram
- [ ] Create Telegram notification UI
  - Rich formatting, inline buttons
  - Conversation quick replies

### 8.3 Discord Integration
**Duration:** 4 hours
- [ ] Set up Discord Webhooks
  - `lib/notifications/channels/discord.ts`
  - Embed formatting, mentions
- [ ] Implement Discord slash commands
  - `/assign`, `/resolve`, `/note`
  - Interactive message components
- [ ] Create Discord channel management
  - Auto-create channels per website
  - Thread per conversation

### 8.4 Email & Push Notifications
**Duration:** 4 hours
- [ ] Implement email notifications
  - `lib/notifications/channels/email.ts`
  - Resend.com or SMTP integration
  - HTML templates with branding
- [ ] Set up push notifications
  - `lib/notifications/channels/push.ts`
  - Service Worker: `public/sw.js`
  - Browser permission management
- [ ] Create notification center UI
  - `components/notifications/notification-center.tsx`
  - Mark as read, action buttons

---

## Phase 9: STRIPE BILLING & SUBSCRIPTIONS
**Estimation: 2 days**  
*Implement subscription management, usage tracking, and billing UI.*

### 9.1 Stripe Integration Core
**Duration:** 4 hours
- [ ] Set up Stripe SDK
  - `lib/billing/stripe-client.ts`
  - Environment-specific keys
- [ ] Implement webhook handlers
  - `app/api/webhooks/stripe/route.ts`
  - Event validation, idempotency
- [ ] Create subscription sync
  - `convex/billing/sync-subscription.ts`
  - Keep Convex in sync with Stripe

### 9.2 Subscription Management
**Duration:** 4 hours
- [ ] Implement plan definitions
  - `lib/billing/plans.ts`: feature matrix, limits
  - Free, Starter, Pro, Enterprise tiers
- [ ] Create checkout flow
  - `app/(dashboard)/billing/upgrade/page.tsx`
  - Stripe Checkout integration
- [ ] Build subscription management UI
  - `app/(dashboard)/billing/page.tsx`
  - Current plan, usage, next invoice

### 9.3 Usage Tracking & Metering
**Duration:** 4 hours
- [ ] Implement usage counters
  - `convex/billing/usage.ts`: increment usage
  - Conversations, messages, audio minutes, storage
- [ ] Create usage alerts
  - `convex/jobs/usage-alerts.ts`: scheduled checks
  - Notify at 80%, 90%, 100% of limits
- [ ] Build usage dashboard
  - `components/billing/usage-dashboard.tsx`
  - Daily/weekly/monthly trends

### 9.4 Billing Operations & Invoicing
**Duration:** 4 hours
- [ ] Implement invoice management
  - `convex/billing/invoices.ts`: fetch from Stripe
  - `app/(dashboard)/billing/invoices/page.tsx`
- [ ] Create billing webhooks
  - Payment succeeded/failed
  - Subscription created/updated/canceled
- [ ] Build admin billing interface
  - `app/(admin)/billing/[tenantId]/page.tsx`
  - Manual adjustments, refunds

---

## Phase 10: SCHEDULED JOBS & CRON SYSTEM
**Estimation: 1 day**  
*Implement background jobs for memory processing, cleanup, and notifications.*

### 10.1 Convex Scheduled Functions
**Duration:** 4 hours
- [ ] Set up scheduled jobs framework
  - `convex/jobs/scheduler.ts`: job registration
  - `convex/jobs/types.ts`: job definitions
- [ ] Implement memory processing jobs
  - `convex/jobs/memory-processing.ts`: nightly processing
  - Generate embeddings, clean duplicates
- [ ] Create notification jobs
  - `convex/jobs/notification-jobs.ts`: digest emails
  - Follow-up reminders

### 10.2 Cleanup & Maintenance Jobs
**Duration:** 4 hours
- [ ] Implement data cleanup
  - `convex/jobs/cleanup.ts`: delete old data
  - GDPR compliance, retention policies
- [ ] Create analytics aggregation
  - `convex/jobs/analytics-aggregation.ts`: daily rollups
  - Performance metrics, agent stats
- [ ] Build job monitoring
  - `convex/jobs/monitoring.ts`: track job execution
  - Alert on failures

### 10.3 Webhook Delivery Jobs
**Duration:** 4 hours
- [ ] Implement webhook queue
  - `convex/jobs/webhook-delivery.ts`: retry logic
  - Exponential backoff, dead letter queue
- [ ] Create third-party sync jobs
  - `convex/jobs/third-party-sync.ts`: sync to analytics tools
  - Google Analytics, Mixpanel, etc.
- [ ] Build job dashboard
  - `app/(admin)/jobs/page.tsx`
  - Job status, manual trigger

---

## Phase 11: MOBILE RESPONSIVENESS & PWA
**Estimation: 1 day**  
*Optimize for mobile devices and implement PWA features.*

### 11.1 Mobile-Responsive Dashboard
**Duration:** 4 hours
- [ ] Implement responsive layouts
  - Mobile-optimized sidebar (drawer)
  - Touch-friendly table interactions
- [ ] Create mobile-specific components
  - `components/mobile/bottom-nav.tsx`
  - `components/mobile/swipe-actions.tsx`
- [ ] Optimize for touch input
  - Larger tap targets
  - Swipe gestures for common actions

### 11.2 Progressive Web App
**Duration:** 4 hours
- [ ] Implement PWA manifest
  - `public/manifest.json`
  - App icons, theme colors
- [ ] Create Service Worker
  - `public/sw.js`: offline caching strategy
  - Background sync for messages
- [ ] Add install prompt
  - `components/pwa/install-prompt.tsx`
  - BeforeInstallPrompt event handling

### 11.3 Mobile Widget Optimization
**Duration:** 4 hours
- [ ] Optimize widget for mobile
  - Full-screen chat on mobile
  - Virtual keyboard handling
- [ ] Implement mobile-specific features
  - Tap-to-talk audio recording
  - Mobile file upload (camera, gallery)
- [ ] Test on various devices
  - iOS Safari, Chrome Android
  - Different screen sizes

---

## Phase 12: ADMIN UI & ADVANCED CONTROLS
**Estimation: 1 day**  
*Build super-admin interface for system management.*

### 12.1 Admin Dashboard
**Duration:** 4 hours
- [ ] Create admin layout
  - `app/(admin)/layout.tsx`
  - System-wide navigation
- [ ] Implement tenant management
  - `app/(admin)/tenants/page.tsx`
  - Create, suspend, delete tenants
- [ ] Build user administration
  - `app/(admin)/users/page.tsx`
  - Impersonation, force logout

### 12.2 System Configuration
**Duration:** 4 hours
- [ ] Create AI provider settings
  - `app/(admin)/settings/ai/page.tsx`
  - API key management, model selection
- [ ] Implement notification configuration
  - `app/(admin)/settings/notifications/page.tsx`
  - Global templates, rate limits
- [ ] Build billing configuration
  - `app/(admin)/settings/billing/page.tsx`
  - Plan definitions, pricing

### 12.3 Monitoring & Diagnostics
**Duration:** 4 hours
- [ ] Create system health dashboard
  - `app/(admin)/monitoring/page.tsx`
  - API latency, error rates, queue depths
- [ ] Implement log viewer
  - `app/(admin)/logs/page.tsx`
  - Real-time log streaming, filtering
- [ ] Build performance analytics
  - `components/admin/performance-charts.tsx`
  - Database query performance, cache hit rates

---

## Phase 13: TESTING & QUALITY ASSURANCE
**Estimation: 2 days**  
*Implement comprehensive testing strategy