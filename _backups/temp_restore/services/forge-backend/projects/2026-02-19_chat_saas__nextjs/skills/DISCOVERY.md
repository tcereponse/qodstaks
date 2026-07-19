# Skills Discovery Report

## 1. Technologies Detected in Blueprint

Based on the provided blueprint for the chat SaaS application, the following core technologies and capabilities have been identified:

*   **Frontend Framework:** Next.js (React)
*   **Backend/Realtime:** Convex (Database & Functions)
*   **AI/LLM Integration:** AI Pipeline for message processing, transcription, and memory training.
*   **File/Media Handling:** Audio recording, upload to R2/Cloudflare, transcription.
*   **Real-time Communication:** WebSockets for event distribution and live updates.
*   **State Management:** Client-side state for widget, session, and audio.
*   **UI/UX:** Admin dashboard, customizable chat widget, responsive design.
*   **Development Practices:** TypeScript, structured project architecture (Pentagon model), API design, security (XSS, input validation).
*   **Infrastructure/Operations:** Scheduled jobs (crons), load balancing, scalability planning.

## 2. Matching Skills from Catalog

The following skills from the available catalog are directly applicable to this project:

*   **✅ Available: react-best-practices** – Essential for building the Next.js frontend, admin dashboard, and the TypeScript React SDK for the widget.
*   **✅ Available: frontend-design** – Crucial for designing the user interfaces for both the admin dashboard and the customer-facing chat widget.
*   **✅ Available: ui-ux-pro-max** – Needed to ensure the chat widget and admin dashboard are intuitive, responsive, and provide a high-quality user experience.
*   **✅ Available: web-design-guidelines** – Informs the design and implementation of the widget to ensure it integrates well and looks professional on any client website.
*   **✅ Available: project-development** – Provides the structured approach needed to manage the development of a complex, multi-app SaaS project.
*   **✅ Available: writing-plans** – Aligns with the detailed technical planning evident in the blueprint (Pentagon Architecture, data models).
*   **✅ Available: verification-before-completion** – Critical for ensuring each component (Gateway, Transmission layer, AI Pipeline) works correctly before moving on, supporting the reliability (99.9% uptime) goal.
*   **✅ Available: context-fundamentals** – Core to the "Context-Aware Widget" which captures page context, user behavior, and session history for the AI.
*   **✅ Available: theme-factory** – Supports the "Customizable bubble (colors, avatar, text)" requirement for the widget.
*   **✅ Available: tool-design** – Useful for designing the internal tools and interfaces within the admin dashboard (e.g., Memory management interface, AI settings panel).

## 3. Identified Skill Gaps

The following critical technologies or concepts in the blueprint have **no direct match** in the current skills catalog:

1.  **❌ Gap: Convex (Database & Realtime Backend)** – The blueprint specifies Convex as the `dbEngine`. This is a significant gap as Convex handles data schemas, serverless functions, real-time queries, and mutations. A skill for modeling data, writing queries, and structuring Convex functions is needed.
    *   **Recommendation:** Create a **`convex-development`** skill covering schema design (`defineTable`), writing queries/mutations, managing indexes, and implementing real-time subscriptions.

2.  **❌ Gap: WebSockets / Real-time Event Systems** – The "Transmission (Events)" level is built around an `EventBus` and WebSocket connections for pub/sub.
    *   **Recommendation:** Create a **`real-time-systems`** skill focused on designing and implementing WebSocket servers, connection management, pub/sub patterns, and integrating with frameworks like Next.js or Convex.

3.  **❌ Gap: AI Pipeline Integration & LLM Orchestration** – The core "AI + Human Pipeline" and `AIPipeline` component involves calling external AI APIs, managing conversation context, handling confidence thresholds, and orchestrating the human fallback logic.
    *   **Recommendation:** Create an **`llm-orchestration`** skill covering prompt engineering for support chatbots, context window management, response streaming, confidence scoring, and integrating services like OpenAI, Anthropic, or Groq.

4.  **❌ Gap: Audio Processing & Cloud Storage** – The blueprint includes client-side audio recording, upload to Cloudflare R2, and transcription via an AI API.
    *   **Recommendation:** Create a **`media-processing`** skill covering browser MediaRecorder API, file upload flows to cloud storage (R2, S3), and integrating transcription services.

5.  **❌ Gap: Scheduled Jobs / Cron Management** – The system requires scheduled tasks for memory consolidation, notifications, and cleanup.
    *   **Recommendation:** Create a **`scheduled-jobs`** skill focused on designing idempotent background jobs, cron syntax, job queues, and implementing them within Convex (using `cronJobs`) or other serverless environments.

## 4. Suggested Custom Skills to Create

To fully equip the team for this project, the following new skills should be developed:

1.  **`convex-development`**
    *   **Purpose:** To effectively use Convex as the unified backend for database, real-time sync, and serverless functions.
    *   **Coverage:** Schema definition with validation, writing queries & mutations, implementing real-time subscriptions, file storage, cron jobs, and integrating with Next.js.

2.  **`llm-orchestration`**
    *   **Purpose:** To build the intelligent core of the application—the AI pipeline that processes messages, decides on human fallback, and learns from memories.
    *   **Coverage:** LLM API integration, conversation context management, prompt templating for support scenarios, confidence thresholding, response streaming, and cost/performance optimization.

3.  **`real-time-systems`**
    *   **Purpose:** To implement the low-latency event distribution layer (`EventBus`, `MessageRouter`) required for live chat and admin monitoring.
    *   **Coverage:** WebSocket server implementation (e.g., using `ws`), connection state management, room/channel patterns, heartbeats, and scaling considerations.

4.  **`media-processing`**
    *   **Purpose:** To handle the audio feature from end-to-end: recording in the browser, secure upload, storage, and transcription.
    *   **Coverage:** Browser Media APIs, multipart uploads to cloud storage, pre-signed URLs, and integrating speech-to-text services.

5.  **`scheduled-jobs`**
    *   **Purpose:** To reliably execute periodic tasks for system maintenance and data processing.
    *   **Coverage:** Designing idempotent and retry-able jobs, using Convex `cronJobs` or similar, monitoring job execution, and handling failures.

**Priority Order:** `convex-development` and `llm-orchestration` are the highest priority, as they form the backbone of the data and logic layers. `real-time-systems` is next for the event layer, followed by `media-processing` and `scheduled-jobs` for specific feature sets.