# Task List - Live Support Chat SaaS

📋 Vue d'Ensemble: Build a production-ready, developer-friendly SaaS platform for real-time hybrid human/AI chat support with auto-training capabilities, leveraging Convex for real-time infrastructure.

## Phase 1 : Central Controller & Foundation [ ]
- [ ] Initialize Project: Set up monorepo with TypeScript, Convex, React, Vite, and Clerk for auth.
- [ ] Implement Core Gateway (`System.ts`): Create system orchestration and health checks.
- [ ] Build `ApiGateway.ts`: Establish public REST/GraphQL endpoints for widget and admin API.
- [ ] Develop `WidgetLoader.ts`: Create script injection and TypeScript SDK initialization logic.
- [ ] Implement `SecurityMiddleware.ts`: Integrate Clerk auth, rate limiting, and request validation.
- [ ] Set up Base Convex Schemas: Define `users`, `websites`, and `conversations` tables as per blueprint.

## Phase 2 : Transmission Network & Real-Time Core [ ]
- [ ] Build `EventBus.ts`: Implement real-time event distribution system using Convex subscriptions.
- [ ] Develop `MessageRouter.ts`: Create logic to route incoming messages to AI pipeline or human agents.
- [ ] Implement `NotificationEngine.ts`: Set up foundational alerts for Telegram/Discord/Email.
- [ ] Create `WebhookDispatcher.ts`: Build system for dispatching events to external user-configured endpoints.
- [ ] Integrate Real-Time Subscriptions: Ensure all core entities (conversations, messages) are live in the dashboard.

## Phase 3 : Substation & Core Business Logic [ ]
- [ ] Develop `ChatLogic.ts`: Implement conversation flow management, typing indicators, and delivery status.
- [ ] Build `AIPipeline.ts`: Integrate Claude/OpenAI with context management, streaming, and error handling.
- [ ] Implement `MemorySystem.ts`: Create mechanism to capture human responses and use them to train future AI responses.
- [ ] Create `AudioProcessor.ts`: Build pipeline for audio recording, upload to R2, transcription via Whisper, and sync to chat.
- [ ] Develop `BillingLogic.ts`: Integrate Stripe for subscriptions, usage tracking, and plan enforcement.

## Phase 4 : Microgrid & Data Layer Completion [ ]
- [ ] Finalize `ConvexStore.ts`: Complete all mutations/queries for schemas, including `messages`, `memories`, `files`.
- [ ] Implement `FileStorage.ts`: Set up R2 (or alternative) for audio file uploads and management.
- [ ] Build `CacheLayer.ts`: Implement Redis or Convex-based caching for frequent queries (e.g., website settings).
- [ ] (Optional) Implement `VectorStore.ts`: Set up embeddings database (Pinecone/Supabase pgvector) for advanced memory recall.
- [ ] Create Scheduled Jobs: Set up Convex cron jobs for memory processing, data cleanup (>30 days), and webhook retries.

## Phase 5 : EndUser Interfaces & Polish [ ]
- [ ] Build `WidgetUI.tsx`: Develop embeddable, style-agnostic chat bubble component for React/Vue/Vanilla JS.
- [ ] Develop `AdminDashboard.tsx`: Create real-time interface for agents to view/manage conversations with user context.
- [ ] Implement `SettingsPanel.tsx`: Build UI for users to configure AI instructions, tone, notifications, and billing.
- [ ] Create `StateManager.ts`: Implement client-side state (Zustand) for widget and admin panel UI state.
- [ ] Final Testing & Deployment: Conduct end-to-end tests, load testing for 10k concurrent conversations, and deploy to production.
- [ ] Update SOPgenerateur (Capitalize solutions & errors in /SOP/)