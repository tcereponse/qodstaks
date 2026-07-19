# LLMDOC - Technical Context & Development Standards

## 1. PROJECT IDENTITY & STRATEGIC CONTEXT

**Project Name:** Live Support Chat SaaS (Codename: "Nexus")
**Core Innovation:** Auto-training AI with seamless human handoff via Convex-first real-time architecture.
**Strategic Goal:** Dominate the developer-friendly, production-ready support chat market by eliminating configuration complexity and introducing memory-based AI learning.

**Key Differentiators:**
1.  **Self-Improving AI:** Human agent responses are automatically captured, contextualized, and used to train future AI responses (`memories` table, `isTrainingExample` flag).
2.  **Zero-Config Widget:** A single script tag or React component provides full functionality, abstracting away authentication and real-time setup.
3.  **Audio-Native Workflow:** Built-in audio recording, upload, transcription, and inline display as a first-class feature.
4.  **Pentagon Architecture:** A strict 5-level separation of concerns ensuring enterprise-grade scalability, maintainability, and clear data flow.

## 2. ARCHITECTURAL MANDATES (PENTAGON MODEL)

This project **must** adhere to the Pentagon 5-Level Architecture. Each level has a distinct responsibility and communication protocol.

### **Level 1: Central Controller (Gateway)**
*   **Responsibility:** System orchestration, public API exposure, security, and initial request/script loading.
*   **Location:** `/apps/api/src/Level1_CentralController/` or `/packages/core/src/Level1/`
*   **Key Components:**
    *   `System.ts`: Singleton orchestrator bootstrapping all subsystems.
    *   `ApiGateway.ts`: Express.js/Next.js Route Handlers for public REST/GraphQL endpoints. Validates API keys, applies rate limiting.
    *   `WidgetLoader.ts`: Serves the embeddable widget script and handles SDK initialization. Implements nonce for CSP.
    *   `SecurityMiddleware.ts:** Centralized auth (Clerk integration), input validation, CORS, and threat protection.
*   **Rule:** No business logic. Only routing, validation, and security.

### **Level 2: Transmission Network (Events)**
*   **Responsibility:** Real-time event distribution, message routing, and external notification dispatch.
*   **Location:** `/apps/api/src/Level2_TransmissionNetwork/` or `/packages/core/src/Level2/`
*   **Key Components:**
    *   `EventBus.ts`: Singleton event emitter (or Convex subscription manager) for publishing internal system events (e.g., `conversation:created`, `message:received`).
    *   `MessageRouter.ts:** Determines recipient for incoming messages: AI Pipeline, specific human agent, or broadcast. Implements priority and assignment logic.
    *   `NotificationEngine.ts:** Factory/Strategy pattern for sending alerts via Telegram, Discord, Email, or in-app. Queues failures for retry.
    *   `WebhookDispatcher.ts:** Manages asynchronous dispatch of payloads to external customer webhooks.
*   **Rule:** Stateless routing and dispatch. All state changes must be delegated to Level 3 or persisted via Level 4.

### **Level 3: Substation (Business Logic)**
*   **Responsibility:** Core application logic, AI integration, memory processing, and workflow management.
*   **Location:** `/apps/api/src/Level3_Substation/` or `/packages/core/src/Level3/`
*   **Key Components:**
    *   `ChatLogic.ts:** Manages conversation lifecycle (`active` -> `resolved`), tag application, and agent assignment logic.
    *   `AIPipeline.ts:** Strategy pattern for AI provider (Claude/OpenClaw). Formats prompts, handles streaming responses, manages token limits. **Must never expose API keys.**
    *   `MemorySystem.ts:** **CRITICAL COMPONENT.** Processes messages where `metadata.isTrainingExample === true`. Generates embeddings (optional), stores `(input, response, context)` tuples in the `memories` table. Provides retrieval for context-aware AI responses.
    *   `AudioProcessor.ts:** Orchestrates the audio pipeline: receives upload URL, triggers transcription service (e.g., OpenAI Whisper, AssemblyAI), updates `audioUploads` and `messages` tables.
    *   `BillingLogic.ts:** Handles Stripe webhooks, enforces subscription limits (`maxWebsites`, `maxMessagesPerMonth`), manages upgrade/downgrade paths.
*   **Rule:** Contains the "brains" of the operation. Pure business logic, no direct UI or data persistence calls. Interacts with Level 4 via defined interfaces.

### **Level 4: Microgrid (Data Layer)**
*   **Responsibility:** Data persistence, retrieval, caching, and file management. Single source of truth.
*   **Location:** `/apps/api/convex/` (Primary), `/packages/core/src/Level4/` (Abstractions)
*   **Key Components:**
    *   `ConvexStore.ts:** All Convex schema definitions (`tables.ts`), mutations, actions, and queries. This is the primary data layer.
    *   `VectorStore.ts:** (Optional) Abstract interface for vector operations (Pinecone, pgvector, Convex vector search). Used by `MemorySystem`.
    *   `FileStorage.ts:** Interface for R2/S3 operations. Handles signed URLs for audio upload/download.
    *   `CacheLayer.ts:** Redis or Convex-powered caching strategy for frequently accessed data (e.g., website settings, user profiles).
*   **Rule:** All data access must flow through this layer. Schemas defined here are the source of truth for the entire application.

### **Level 5: EndUser (UI/State)**
*   **Responsibility:** User interfaces and client-side state management.
*   **Location:** `/apps/web/` (Admin Dashboard), `/packages/widget/` (Chat Widget), `/packages/ui/` (Shared Components)
*   **Key Components:**
    *   `WidgetUI.tsx:** The embeddable chat bubble component. Uses Zustand for local state, Convex React hooks for real-time messages. Must be framework-agnostic (React, but exportable for Vue/Vanilla).
    *   `AdminDashboard.tsx:** Next.js App Router dashboard. Uses server components for initial data, client components for real-time updates via Convex.
    *   `SettingsPanel.tsx:** Forms for configuring AI instructions, tone, notifications, etc.
    *   `StateManager.ts:** Zustand stores for managing client-side UI state (e.g., theme, sidebar collapse, selected conversation).
*   **Rule:** Focus on presentation and user interaction. Business logic must be performed via mutations/actions sent to Level 1-3.

## 3. OPERATIONAL RULES & CODING STANDARDS

### **Zero-TODO Policy**
*   **Absolutely no `// TODO:` comments are permitted in committed code.**
*   Unfinished features must be managed via feature flags or remain in a separate development branch until fully implemented, tested, and documented.
*   If a known limitation exists, document it in `/SOP/erreurs_rencontrees.md` with a clear workaround and link to the tracking issue.

### **Error Handling as First-Class Citizen**
*   **All async operations must use `try/catch`.**
*   Create a hierarchical, custom `AppError` class extending `Error` with properties like `code`, `statusCode`, `isOperational`.
*   Use structured logging (e.g., Pino) with error codes and context. Never log secrets.
*   Implement global error boundaries in React and a centralized error-handling middleware in Express/Next.js.
*   Example:
    ```typescript
    // In Level1_CentralController/SecurityMiddleware.ts
    export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
      const appError = err instanceof AppError ? err : new AppError('InternalServerError', 'An unexpected error occurred', 500);
      logger.error({ err: appError, path: req.path });
      res.status(appError.statusCode).json({ error: appError.toJSON() });
    };
    ```

### **TypeScript Mandates**
*   **Strict mode is non-negotiable.**
*   **The `any` type is forbidden.** Use `unknown` with type guards, or precise interfaces.
*   All data models must have corresponding TypeScript `interface` or `type` definitions, derived from Convex schemas where possible.
*   Use generics for reusable utilities (e.g., API response wrappers, data fetchers).

### **Code Quality & Patterns**
*   **SOLID/DRY:** Functions and classes should have a single responsibility. Extract shared logic into utilities.
*   **Performance:** Use `React.memo`, `useMemo`, `useCallback` judiciously in the widget to prevent re-renders. Implement virtualized lists for long conversation histories.
*   **Security:**
    *   Sanitize all user-generated content before display (use `DOMPurify`).
    *   API keys for widgets must be validated against the `websites` table on every request.
    *   Implement CSP headers for the widget script.
*   **Documentation:** All public functions, components, and complex logic require JSDoc comments explaining purpose, parameters, and return values.

## 4. NEXUS PROTOCOL (SOP MANAGEMENT)

The Standard Operating Procedure (SOP) is a living document critical for project continuity and knowledge transfer.

### **SOP Location & Update Cadence**
*   `/SOP/solutions_fournies.md`: **Archive of solved problems and their implementations.** (e.g., "How we implemented audio transcription retry logic").
*   `/SOP/erreurs_rencontrees.md`: **Active log of known issues, limitations, and workarounds.** (e.g., "OpenAI Whisper API occasionally times out on files >25MB").
*   **Update Mandate:** These documents **MUST** be updated upon the completion of any significant feature, bug fix, or when a new systemic issue is identified. The final step of any PR merge is SOP review.

## 5. SKILLS & PROJECT MEMORY INTEGRATION

*   **Specialized Tasks:** Consult `/skills/` directory and `.tiger/SKILLS_MAP.md` for pre-vetted solutions and expert patterns (e.g., "real-time subscription optimization," "vector search implementation").
*   **Project History:** Before making significant architectural decisions, review `.tiger/PULSE.md` to understand past decisions, pivots, and the rationale behind the current state. This prevents cyclical debates and ensures consistency.

## 6. COORDINATE & RENDERING RULES

*   **Environment-Aware UI:** The Admin Dashboard (`/apps/web/`) uses Next.js App Router. Leverage Server Components for SEO-critical content and initial data fetching. Use Client Components only for interactivity and real-time features (via Convex hooks).
*   **Widget Context:** The Chat Widget must be environment-agnostic. It should infer its context (current page URL, user metadata) automatically upon load and pass it to the backend via the `conversations.userMetadata` field.
*   **Responsive Design:** All UI components must be built with Tailwind CSS and follow a mobile-first approach. The admin dashboard must be fully usable on tablet devices.
*   **Accessibility (A11y):** All interactive elements must have proper ARIA labels, keyboard navigation, and sufficient color contrast. Use `eslint-plugin-jsx-a11y`.

---
*This LLMDOC serves as the canonical reference for all development on the Nexus Live Support Chat SaaS project. All contributors are required to understand and adhere to these standards.*