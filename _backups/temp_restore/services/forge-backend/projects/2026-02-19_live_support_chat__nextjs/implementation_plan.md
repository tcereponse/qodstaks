# IMPLEMENTATION PLAN

## Project: Live Support Chat
**Stack:** Next.js (Fullstack) with Convex
**Total Estimated Timeline:** 8-14 days

---

## Phase 1: PROJECT FOUNDATION
**Objective:** Establish the monorepo structure, core shared packages, and initial configuration.
**Estimation:** 1-2 days
**Dependencies:** None

### Task 1.1: Monorepo & Tooling Setup
- **Description:** Initialize the monorepo with pnpm workspaces, install core dependencies, and configure tooling.
- **Deliverables:**
    - `package.json` (root) with workspaces defined.
    - `apps/` and `packages/` directories created.
    - Core dev dependencies installed (TypeScript, ESLint, Prettier, Tailwind CSS).
    - Basic scripts for dev, build, and lint.
- **File Paths:**
    - `/package.json`
    - `/tsconfig.json`
    - `/eslint.config.js`
    - `/prettier.config.js`

### Task 1.2: Shared Core Package
- **Description:** Create a `@live-support-chat/core` package for shared types, constants, and utilities.
- **Deliverables:**
    - Package `package.json` and `tsconfig.json`.
    - Core TypeScript types (User, Conversation, Message, etc.) based on Convex schema.
    - Shared constants (user roles, conversation statuses, AI models).
    - Utility functions (date formatting, string helpers).
- **File Paths:**
    - `/packages/core/package.json`
    - `/packages/core/src/types/index.ts`
    - `/packages/core/src/constants/index.ts`
    - `/packages/core/src/lib/utils.ts`

### Task 1.3: Shared UI Package (shadcn/ui)
- **Description:** Set up a shared UI package with shadcn/ui components to ensure design consistency.
- **Deliverables:**
    - Package `package.json` and `tsconfig.json`.
    - Installed and configured shadcn/ui with Tailwind.
    - Core UI components (Button, Card, Input, Badge, Avatar, etc.) initialized.
- **File Paths:**
    - `/packages/ui/package.json`
    - `/packages/ui/components.json`
    - `/packages/ui/src/components/ui/button.tsx`
    - `/packages/ui/src/components/ui/card.tsx`
    - `/packages/ui/src/components/ui/input.tsx`

---

## Phase 2: INFRASTRUCTURE & BACKEND
**Objective:** Set up the core backend infrastructure: Convex database, API routes, and real-time engine.
**Estimation:** 2-3 days
**Dependencies:** Phase 1 (Shared Core Types)

### Task 2.1: Convex Database & Schema
- **Description:** Initialize Convex project and define the database schema.
- **Deliverables:**
    - Convex project configured in `/apps/admin/convex/`.
    - Schema file defining all tables (`users`, `websites`, `conversations`, `messages`, `memories`, `events`, `notifications`).
    - Indexes for common queries.
- **File Paths:**
    - `/apps/admin/convex/schema.ts`
    - `/apps/admin/convex/tsconfig.json`
    - `/apps/admin/convex/_generated/dataModel.d.ts`

### Task 2.2: Convex Functions (Mutations & Queries)
- **Description:** Implement core data access and mutation functions.
- **Deliverables:**
    - CRUD mutations for core entities (createConversation, sendMessage, updateWebsiteSettings).
    - Queries for fetching data (getWebsiteConversations, getUserNotifications).
    - Internal functions for scheduled jobs (cleanupOldData).
- **File Paths:**
    - `/apps/admin/convex/conversations.ts`
    - `/apps/admin/convex/messages.ts`
    - `/apps/admin/convex/websites.ts`
    - `/apps/admin/convex/users.ts`

### Task 2.3: Admin App Foundation & API Gateway
- **Description:** Create the Next.js admin application with App Router, authentication, and API routes for the widget.
- **Deliverables:**
    - Next.js app initialized in `/apps/admin/`.
    - Convex provider and client setup.
    - NextAuth.js configuration for email/password auth.
    - API route (`/apps/admin/app/api/widget/route.ts`) for initial widget handshake and security.
- **File Paths:**
    - `/apps/admin/next.config.js`
    - `/apps/admin/app/providers.tsx` (Convex & NextAuth Providers)
    - `/apps/admin/app/api/auth/[...nextauth]/route.ts`
    - `/apps/admin/app/api/widget/route.ts`

---

## Phase 3: FRONTEND & UI
**Objective:** Build the core user interfaces for the Admin Dashboard and the embeddable Widget.
**Estimation:** 2-4 days
**Dependencies:** Phase 2 (Backend Functions, Auth)

### Task 3.1: Admin Dashboard Layout & Navigation
- **Description:** Create the main dashboard layout with sidebar navigation and header.
- **Deliverables:**
    - Root layout (`/apps/admin/app/layout.tsx`) with sidebar and header.
    - Navigation components linking to core views (Dashboard, Conversations, Memories, Settings).
    - Responsive design for mobile/desktop.
- **File Paths:**
    - `/apps/admin/app/layout.tsx`
    - `/apps/admin/app/components/layout/sidebar-nav.tsx`
    - `/apps/admin/app/components/layout/header.tsx`

### Task 3.2: Core Admin Views
- **Description:** Implement the primary dashboard pages.
- **Deliverables:**
    - **Dashboard View (`/apps/admin/app/dashboard/page.tsx`)**: Overview stats, recent conversations, activity feed.
    - **Conversations View (`/apps/admin/app/conversations/page.tsx`)**: List of conversations with filtering by status, assignment, and website.
    - **Conversation Detail View (`/apps/admin/app/conversations/[id]/page.tsx`)**: Real-time chat interface for admins to respond, view context, and assign.
    - **Memories View (`/apps/admin/app/memories/page.tsx`)**: List of training examples, with search and usage stats.
- **File Paths:**
    - `/apps/admin/app/dashboard/page.tsx`
    - `/apps/admin/app/conversations/page.tsx`
    - `/apps/admin/app/conversations/[id]/page.tsx`
    - `/apps/admin/app/memories/page.tsx`

### Task 3.3: Embeddable Chat Widget
- **Description:** Build the client-side widget that can be embedded on any website.
- **Deliverables:**
    - Widget package (`/apps/widget/`) as a standalone React component library.
    - Core Widget component with toggleable chat bubble and modal interface.
    - Real-time message sending/receiving via Convex client.
    - Context capture logic (URL, userAgent).
    - Basic theming via props.
- **File Paths:**
    - `/apps/widget/package.json`
    - `/apps/widget/src/components/ChatWidget.tsx`
    - `/apps/widget/src/hooks/useWidgetConvexClient.ts`
    - `/apps/widget/src/lib/context-capture.ts`

---

## Phase 4: WIRING & ADVANCED FEATURES
**Objective:** Connect components, implement real-time features, AI integration, and audio support.
**Estimation:** 2-3 days
**Dependencies:** Phase 3 (Core UI Built)

### Task 4.1: Real-Time Wiring & Event System
- **Description:** Implement real-time subscriptions and the event-driven handoff between AI and Human.
- **Deliverables:**
    - Convex subscriptions in admin conversation view for live updates.
    - Convex action (`/apps/admin/convex/aiOrchestrator.ts`) that routes new messages: first checks memories, then AI, flags for human if low confidence.
    - System to create `notifications` for human assistance requests.
- **File Paths:**
    - `/apps/admin/convex/aiOrchestrator.ts`
    - `/apps/admin/convex/notifications.ts`
    - Real-time subscription hooks in `/apps/admin/app/hooks/useConversation.ts`

### Task 4.2: AI Integration & Memory System
- **Description:** Integrate with Claude/OpenAI and implement the memory (training) system.
- **Deliverables:**
    - Convex action to call AI API with conversation history and relevant memories.
    - Function to search memories (vector store simulation via Convex full-text search initially).
    - Mutation to automatically create a `memory` entry when a human sends a message (if marked as training example).
- **File Paths:**
    - `/apps/admin/convex/ai.ts`
    - `/apps/admin/convex/memories.ts` (search & create functions)

### Task 4.3: Audio Message Support
- **Description:** Allow recording, uploading, transcribing, and playback of audio messages.
- **Deliverables:**
    - Audio recorder component in widget UI.
    - Convex mutation to upload audio to R2/S3 and get a URL.
    - Scheduled Convex function (or external service call) to transcribe audio via Whisper and update the message.
    - Audio player component in chat UI.
- **File Paths:**
    - `/apps/widget/src/components/AudioRecorder.tsx`
    - `/apps/admin/convex/audio.ts`
    - `/apps/admin/app/components/chat/AudioPlayer.tsx`

---

## Phase 5: TESTS, POLISH & DEPLOYMENT
**Objective:** Ensure quality, performance, and prepare for production deployment.
**Estimation:** 1-2 days
**Dependencies:** Phase 4 (Core Features Complete)

### Task 5.1: Testing Suite
- **Description:** Implement unit and integration tests for critical paths.
- **Deliverables:**
    - Vitest setup for testing Convex functions.
    - Unit tests for core utilities and hooks.
    - Playwright setup and 1-2 key E2E tests (e.g., login, send a message).
- **File Paths:**
    - `/apps/admin/vitest.config.ts`
    - `/apps/admin/convex/__tests__/conversations.test.ts`
    - `/apps/admin/playwright.config.ts`
    - `/apps/admin/e2e/dashboard.spec.ts`

### Task 5.2: Performance Optimization & Polish
- **Description:** Optimize load times, implement caching, and polish UI/UX.
- **Deliverables:**
    - Implement React `cache()` and `unstable_cache` for admin API routes where beneficial.
    - Optimize widget bundle size (code splitting, lazy loading).
    - Add loading skeletons for all data-fetching components.
    - Review and enforce accessibility (a11y) standards.
- **File Paths:**
    - Loading components in `/apps/admin/app/components/ui/loading/`
    - Cache configuration in `/apps/admin/app/lib/cache.ts`

### Task 5.3: Deployment Configuration & Documentation
- **Description:** Prepare for Vercel deployment and create basic user/developer documentation.
- **Deliverables:**
    - `vercel.json` and `.env.example` files for both admin and widget apps.
    - A simple README.md with setup instructions.
    - A script tag example for embedding the widget.
- **File Paths:**
    - `/apps/admin/vercel.json`
    - `/apps/admin/.env.example`
    - `/README.md`
    - `/apps/widget/README.md` (embed instructions)