# SKILLS MAP

## Priority Matrix
| Component | Skill | Priority | Usage |
|-----------|-------|----------|-------|
| **Level 1: Central Controller** | `hono_api` | HIGH | API Gateway, Authentication, Routing (`src/Level1_CentralController/APIGateway.ts`, `AuthGateway.ts`) |
| **Level 1: Central Controller** | `redis_skills` | HIGH | Rate Limiting, Session Storage (`src/Level1_CentralController/RateLimiter.ts`, `System.ts`) |
| **Level 1: Central Controller** | `cloudflare_workers` | HIGH | Edge Deployment & Runtime (`src/Level1_CentralController/`) |
| **Level 2: Transmission Network** | `socketio` | HIGH | Real-time WebSocket Management (`src/Level2_TransmissionNetwork/WebSocketManager.ts`) |
| **Level 2: Transmission Network** | `redis_skills` | HIGH | Pub/Sub for Event Bus, Socket.IO adapter (`src/Level2_TransmissionNetwork/EventBus.ts`) |
| **Level 2: Transmission Network** | `rabbitmq` | MEDIUM | Async Message Queue for guaranteed delivery (`src/Level2_TransmissionNetwork/MessageQueue.ts`) |
| **Level 3: Substation** | `stripe_integration` | HIGH | Payment Processing (`src/Level3_Substation/features/payments/PaymentService.ts`) |
| **Level 3: Substation** | `canvas_processor` | HIGH | Canvas JSON parsing & interaction mapping (`src/Level3_Substation/CanvasProcessor.ts`, `InteractionMapper.ts`) |
| **Level 3: Substation** | `whisper_js` | MEDIUM | Audio Transcription for product videos (`src/Level3_Substation/AudioTranscriber.ts`) |
| **Level 3: Substation** | `image_processing` | MEDIUM | Image Optimization (`src/Level3_Substation/ImageProcessor.ts`) |
| **All Levels** | `typescript_core` | HIGH | Core Language & Type Safety across all modules |
| **All Levels** | `nodejs_core` | HIGH | Runtime for all backend services |
| **Frontend (Web/Admin)** | `react_vite` | HIGH | Primary UI Framework for `web` and `admin-dashboard` apps |
| **Frontend (Web/Admin)** | `zustand` | HIGH | State Management for UI store (`updateStore` binding) |
| **Frontend (Web/Admin)** | `tanstack_router` | HIGH | Client-side routing (`navigate` binding) |
| **Frontend (Web/Admin)** | `react_query` | HIGH | Server state management, data fetching, mutations |
| **Storage** | `cloudflare_r2` | HIGH | Media storage for product images/videos (`src/Level3_Substation/StorageService.ts`) |
| **Notifications** | `resend` | MEDIUM | Transactional Email notifications |
| **Notifications** | `telegram_bot` | LOW | Telegram notifications for admin alerts |
| **Cron Jobs** | `node_cron` | MEDIUM | Scheduled tasks (inventory sync, analytics) |
| **Monitoring** | `sentry` | MEDIUM | Error tracking and performance monitoring |
| **Widget SDK** | `web_components` | LOW | Embeddable widgets for third-party sites |

## Integration Guide

This guide maps the available skills from `e:/Qodstaks/skills/` to the specific components and files within the LUXE Store Pentagon Architecture.

### Level 1: Central Controller (`central-controller` service)
*   **Primary Skills:** `hono_api`, `redis_skills`, `cloudflare_workers`
*   **Integration:**
    *   `e:/Qodstaks/skills/hono_api/` → Use for building `src/Level1_CentralController/APIGateway.ts` and `AuthGateway.ts`. Provides the edge-ready, TypeScript-first router.
    *   `e:/Qodstaks/skills/redis_skills/` → Use for implementing `src/Level1_CentralController/RateLimiter.ts` (token bucket algorithm) and storing ephemeral session/JWT data in `AuthGateway.ts` and `System.ts`.
    *   `e:/Qodstaks/skills/cloudflare_workers/` → Use as the deployment target and runtime environment for the entire `central-controller` service, leveraging its global edge network.

### Level 2: Transmission Network (`transmission-network` service)
*   **Primary Skills:** `socketio`, `redis_skills`, `rabbitmq`
*   **Integration:**
    *   `e:/Qodstaks/skills/socketio/` → Core of `src/Level2_TransmissionNetwork/WebSocketManager.ts`. Manages real-time connections for chat, live inventory, and collaborative features.
    *   `e:/Qodstaks/skills/redis_skills/` → Crucial for scaling. Use the Pub/Sub pattern to implement `src/Level2_TransmissionNetwork/EventBus.ts` and as the adapter for Socket.IO to enable horizontal scaling.
    *   `e:/Qodstaks/skills/rabbitmq/` → Use for `src/Level2_TransmissionNetwork/MessageQueue.ts` to handle background jobs (e.g., sending batch notifications, processing transcripts) with guaranteed delivery.

### Level 3: Substation (`substation` service)
*   **Primary Skills:** `stripe_integration`, `canvas_processor`, `whisper_js`, `image_processing`
*   **Integration:**
    *   `e:/Qodstaks/skills/stripe_integration/` → Directly powers `src/Level3_Substation/features/payments/PaymentService.ts`. Handle checkout sessions, webhooks, and subscription management.
    *   `e:/Qodstaks/skills/canvas_processor/` → The heart of the Canvas-First philosophy. Implement `src/Level3_Substation/CanvasProcessor.ts` to parse JSON specs and `InteractionMapper.ts` to translate bindings (like `updateStore`, `openModal`) into executable code.
    *   `e:/Qodstaks/skills/whisper_js/` → Integrate into `src/Level3_Substation/AudioTranscriber.ts` to generate transcripts for product videos, aiding SEO and accessibility.
    *   `e:/Qodstaks/skills/image_processing/` → Use in `src/Level3_Substation/ImageProcessor.ts` to optimize and create responsive variants of product images uploaded to Cloudflare R2.

### Frontend Applications (`web` & `admin-dashboard` apps)
*   **Primary Skills:** `react_vite`, `zustand`, `tanstack_router`, `react_query`
*   **Integration:**
    *   `e:/Qodstaks/skills/react_vite/` → The foundation for both applications. Provides the fast dev server and build tooling.
    *   `e:/Qodstaks/skills/zustand/` → Implement the central UI store. The Canvas `updateStore` binding will trigger Zustand actions.
    *   `e:/Qodstaks/skills/tanstack_router/` → Handle all client-side navigation. The Canvas `navigate` binding will call this router.
    *   `e:/Qodstaks/skills/react_query/` → Manage server state for products, cart, orders. Handle data fetching, caching, and mutations seamlessly.

### Cross-Cutting & Supporting Services
*   **Storage (`industrial-supply` service):**
    *   `e:/Qodstaks/skills/cloudflare_r2/` → Use for the `src/Level3_Substation/StorageService.ts` (or similar) to handle all media uploads and serve optimized images/videos.
*   **Notifications:**
    *   `e:/Qodstaks/skills/resend/` → Integrate into a notification service to send order confirmations, shipping updates, etc.
    *   `e:/Qodstaks/skills/telegram_bot/` → Optional integration for sending critical system alerts to an admin Telegram channel.
*   **Scheduled Tasks:**
    *   `e:/Qodstaks/skills/node_cron/` → Use within the `substation` or a dedicated worker service to run `cron jobs` like daily inventory sync with suppliers or nightly analytics reports.
*   **Observability:**
    *   `e:/Qodstaks/skills/sentry/` → Integrate into all backend services (`central-controller`, `transmission-network`, `substation`) and frontend apps for error tracking and performance monitoring.
*   **Widget SDK:**
    *   `e:/Qodstaks/skills/web_components/` → Use to build the embeddable product widgets, ensuring they are framework-agnostic and can be dropped into any third-party website.

### Foundational Skills
*   `typescript_core` and `nodejs_core` are prerequisites and should be applied across **all backend services and build processes** for type safety, modern JS features, and runtime execution.