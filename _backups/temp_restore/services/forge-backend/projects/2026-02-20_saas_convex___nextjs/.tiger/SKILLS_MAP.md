# SKILLS MAP

## Priority Matrix
| Component | Skill | Priority | Usage |
|-----------|-------|----------|-------|
| **Level 1: Central Controller** | | | |
| Next.js App Router | `nextjs-app-router` | HIGH | Core routing, layouts, and page structure in `app/` |
| API Routes & Middleware | `nextjs-api-routes` | HIGH | Public API endpoints in `app/api/`, authentication, rate limiting |
| Authentication | `next-auth` | HIGH | Session management for `app/(auth)/` and `app/(dashboard)/` |
| UI Components | `shadcn-ui` | HIGH | Reusable, accessible components for admin dashboard and widget |
| **Level 2: Transmission Network** | | | |
| Real-time State & Data | `convex` | HIGH | Primary backend: database, real-time queries, mutations, actions |
| Event Management | `convex-events` | MEDIUM | Pub/sub for cross-module communication in `lib/events/` |
| WebSocket Management | `convex-presence` | MEDIUM | Connection lifecycle for live chat in `lib/realtime/` |
| Notifications | `resend` (Email), `node-telegram-bot-api`, `discord.js` | MEDIUM | Multi-channel dispatcher in `lib/notifications/` |
| **Level 3: Substation** | | | |
| AI Integration | `anthropic-sdk`, `openai` | HIGH | AI Agent logic in `convex/agents/providers/` |
| AI Memory & Context | `convex-vector-search` | HIGH | Self-learning memory system in `convex/agents/memory.ts` |
| File Uploads | `convex-file-uploads` | MEDIUM | Screenshot/attachment handling via R2/S3 |
| Audio Processing | `convex-file-uploads`, `openai-whisper` | LOW | Recording, transcription, sync in `convex/audio/` |
| Billing & Subscriptions | `stripe` | HIGH | Subscription management in `convex/billing/` |
| **Infrastructure & DevOps** | | | |
| Deployment | `vercel` | HIGH | Hosting for Next.js frontend and serverless functions |
| Environment & Secrets | `dotenv`, `convex-environment` | HIGH | Configuration management |
| Testing | `vitest`, `playwright` | MEDIUM | Unit, integration, and E2E tests |
| Monitoring & Logging | `sentry`, `logtail` | MEDIUM | Error tracking and performance monitoring |

## Integration Guide

### Level 1: Central Controller (Gateway)
*   **`nextjs-app-router`**: Structure the entire application using the `app/` directory.
    *   `app/(auth)/login/page.tsx`, `app/(auth)/register/page.tsx`
    *   `app/(dashboard)/layout.tsx`, `app/(dashboard)/page.tsx`
    *   `app/(dashboard)/sites/page.tsx`, `app/(dashboard)/conversations/page.tsx`
*   **`nextjs-api-routes` + `next-auth`**: Handle public APIs and secure the admin dashboard.
    *   `app/api/widget/route.ts` - Serve widget config.
    *   `app/api/webhook/stripe/route.ts` - Process Stripe events.
    *   `app/api/upload/route.ts` - Handle file uploads (proxy to Convex).
    *   `middleware.ts` - Apply authentication and rate limiting.
*   **`shadcn-ui`**: Build all user interfaces.
    *   Admin Dashboard components (tables, cards, forms).
    *   Settings and configuration modals.
    *   Reusable layout components (sidebar, header).

### Level 2: Transmission Network (Events)
*   **`convex`**: The backbone for all real-time data and business logic.
    *   **Schema**: Define all data models in `convex/schema.ts`.
    *   **Queries**: Live subscriptions for dashboard (`convex/dashboard/`), chat sessions (`convex/conversations/`).
    *   **Mutations**: Update conversation state, send messages, manage sites.
    *   **Actions**: Call external services (AI APIs, Stripe, notification channels).
*   **`convex-events` / Custom PubSub**: Implement in `lib/events/`.
    *   `bus.ts` - Central event emitter.
    *   `handlers/` - Listeners for events like `conversation.escalated`, `message.received`.
*   **`convex-presence`**: Manage live agent availability and user session state in `lib/realtime/presence.ts`.
*   **Notification Channels**: Use respective SDKs in `lib/notifications/channels/`.
    *   `telegram.ts` - Alert agents of new escalations.
    *   `discord.ts` - Post updates to team channels.
    *   `email.ts` (`resend`) - Send daily digests or billing alerts.

### Level 3: Substation (Business Logic)
*   **AI Core (`anthropic-sdk`, `openai`)**:
    *   `convex/agents/orchestrator.ts` - Main logic for AI-human handoff.
    *   `convex/agents/providers/claude.ts` - Primary AI provider.
    *   `convex/agents/providers/openai.ts` - Fallback/Whisper transcription.
*   **Memory System (`convex-vector-search`)**:
    *   `convex/agents/memory.ts` - Store embeddings of human responses, query for context.
    *   Scheduled function to process and index new training data.
*   **Conversation Engine**:
    *   `convex/conversations/messages.ts` - Send, receive, and route messages.
    *   `convex/conversations/sessions.ts` - Manage session lifecycle and context (URL, screenshots).
*   **Billing (`stripe`)**:
    *   `convex/billing/` - Handle subscriptions, usage metering, and sync with Stripe via webhooks.
*   **File & Audio**:
    *   `convex/file-uploads` - Store screenshots/attachments in R2.
    *   `convex/audio/` - Use `openai-whisper` (via Action) for transcription.

### Infrastructure & Cross-Cutting
*   **Widget Delivery**: A separate, CDN-hosted script (potentially a Vite library build) that imports the **Convex client** and **`shadcn-ui`** components for its UI. It will communicate directly with the Convex backend.
*   **Environment**: Use `convex environment` variables for API keys and `dotenv` for local Next.js configuration.
*   **Scheduled Jobs**: Use **Convex Schedules** (`cron` syntax) in `convex/scheduled/` for memory processing, analytics aggregation, and data cleanup.
*   **Testing**: `vitest` for Convex functions, `playwright` for E2E testing of widget and dashboard flows.