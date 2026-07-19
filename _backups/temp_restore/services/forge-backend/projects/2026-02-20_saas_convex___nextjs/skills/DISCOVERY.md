# Skills Discovery Report

## 1. Technologies Detected in Blueprint

*   **Frontend Framework & Rendering:** Next.js (App Router), React
*   **Backend & Real-time Database:** Convex (real-time queries, functions, scheduling)
*   **UI/UX:** TypeScript SDK, embeddable widget, admin dashboard, responsive design
*   **AI/ML Integration:** Claude/OpenAI API, AI agent pipeline, memory systems, training data generation
*   **Multi-Agent Systems:** AI-human handoff, agent orchestration
*   **File & Media Handling:** Audio recording/transcription, file uploads (R2/S3), screenshots
*   **Notifications:** Multi-channel (Telegram, Discord, Email, Push)
*   **Payments & Subscriptions:** Stripe integration, tiered pricing
*   **DevOps & Infrastructure:** CDN, WebSockets, cron-like scheduled jobs, scalability/performance targets
*   **Security:** Authentication, rate limiting, SOC2 compliance, end-to-end encryption

## 2. Available Skills from Catalog

*   **Frontend & UI:** `frontend-design`, `react-best-practices`, `ui-ux-pro-max`, `web-design-guidelines`
*   **Project & Development Workflow:** `project-development`, `receiving-code-review`, `requesting-code-review`, `finishing-a-development-branch`, `using-git-worktrees`
*   **AI & Agent Systems:** `multi-agent-patterns`, `dispatching-parallel-agents`, `subagent-driven-development`, `hosted-agents`, `memory-systems`, `planning-with-files`, `writing-plans`, `executing-plans`
*   **Document & File Processing:** `docx`, `xlsx`, `pptx`, `pdf`, `filesystem-context`
*   **Evaluation & Debugging:** `evaluation`, `advanced-evaluation`, `systematic-debugging`, `verification-before-completion`, `webapp-testing`
*   **Tooling & Integration:** `mcp-builder`, `tool-design`, `skill-creator`, `writing-skills`, `using-superpowers`
*   **Context Management:** `context-fundamentals`, `context-optimization`, `context-compression`, `context-degradation`
*   **Creativity & Ideation:** `brainstorming`, `algorithmic-art`, `canvas-design`, `composition-patterns`, `theme-factory`, `slack-gif-creator`, `remotion`
*   **Miscellaneous:** `defuddle`, `doc-coauthoring`, `json-canvas`, `obsidian-bases`, `obsidian-cli`, `obsidian-markdown`, `notebooklm`, `bdi-mental-states`, `internal-comms`, `web-artifacts-builder`, `brand-guidelines`

## 3. Identified Skills Gaps

**❌ Gap: Convex Development —** The blueprint's core backend, real-time state, and scheduled jobs depend entirely on Convex. The catalog lacks specific skills for designing schemas, writing queries/mutations, and implementing real-time patterns with this platform.
*   **Recommendation:** Create a `convex-development` skill covering schema design, reactive queries, mutations, actions, scheduling, and integration with Next.js.

**❌ Gap: Real-time WebSocket Implementation —** The architecture requires a WebSocket Gateway and Manager for live chat. While `multi-agent-patterns` is related, it doesn't cover the low-level connection management, pub/sub, and session tracking needed.
*   **Recommendation:** Create a `realtime-websocket-management` skill focused on connection lifecycle, event buses, presence systems, and scaling considerations.

**❌ Gap: Stripe Integration for SaaS —** Managing subscriptions, tiered pricing, and webhooks is a critical, complex requirement. No existing skill covers this specific SaaS payment flow.
*   **Recommendation:** Create a `stripe-saas-integration` skill for implementing checkout, customer portals, subscription lifecycle management, and handling webhooks securely.

**❌ Gap: Audio Processing Pipeline —** The blueprint specifies audio recording, transcription, and synchronized playback. This involves browser APIs, backend processing, and potentially third-party services.
*   **Recommendation:** Create an `audio-processing-workflow` skill covering client-side recording, server-side upload/transcription (e.g., via OpenAI Whisper or similar), and media playback synchronization.

**❌ Gap: Multi-channel Notification System —** While `internal-comms` exists, the requirement to fan-out notifications to Telegram, Discord, Email, and Push services is a distinct, integration-heavy task.
*   **Recommendation:** Create a `multi-channel-notification-dispatcher` skill focused on abstracting provider APIs (Telegram Bot, Discord Webhook, Resend/SendGrid, VAPID for push), templating, and delivery status tracking.

**❌ Gap: Embeddable Widget/SDK Development —** Creating a TypeScript SDK that can be embedded on any website involves specific challenges like isolation, script delivery, cross-origin communication, and configuration.
*   **Recommendation:** Create an `embeddable-widget-sdk` skill covering script injection, iframe/postMessage strategies, theming, and lifecycle management.

## 4. Suggested Custom Skills to Create

Based on the gaps, the following new skills should be prioritized for creation to fully support this blueprint:

1.  **`convex-development`:** *The most critical gap.* Covers data modeling, real-time queries, mutations, server functions, cron jobs, and integration patterns with Next.js App Router.
2.  **`stripe-saas-integration`:** Essential for the business model. Covers pricing tables, checkout sessions, subscription management, webhook handling, and reporting.
3.  **`embeddable-widget-sdk`:** Core to the product's distribution. Covers building a robust, configurable, and performant client-side widget.
4.  **`multi-channel-notification-dispatcher`:** Key for operational alerts and user engagement. Covers abstracting multiple external notification services.
5.  **`realtime-websocket-management`:** Foundational for the live chat experience. Covers connection handling, messaging, and state synchronization.
6.  **`audio-processing-workflow`:** A specialized but important feature. Covers the end-to-end flow from browser recording to transcribed, playable audio in the UI.

**Integration Note:** The project can leverage several existing catalog skills effectively:
*   Use `multi-agent-patterns` and `dispatching-parallel-agents` to design the AI-human handoff logic.
*   Use `memory-systems` and `planning-with-files` to inform the design of the self-learning AI training data pipeline.
*   Use `frontend-design`, `react-best-practices`, and `ui-ux-pro-max` for building the Next.js admin dashboard.
*   Use `project-development` and systematic debugging/evaluation skills to manage the overall build.