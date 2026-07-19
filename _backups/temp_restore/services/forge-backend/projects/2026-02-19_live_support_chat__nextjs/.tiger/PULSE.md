# PULSE - Project Tactical Log
**Project:** Live Support Chat (AI-First, Human-Fallback SaaS)
**Date:** 2024-01-15
**Status:** Architectural Planning / Pre-Implementation
**Lead:** Senior Lead Developer

---

## 1. CURRENT ARCHITECTURAL STATUS

### DECIDED / LOCKED-IN:
- **Core Stack:** Next.js 14 (App Router) + Convex + TypeScript.
- **Real-time Foundation:** Convex for state, subscriptions, and backend functions (replaces traditional DB+API+WebSocket stack).
- **Deployment Target:** Vercel (aligned with Next.js/Convex integration).
- **Architectural Pattern:** Pentagon 5-Level model (Blueprint-defined).
- **AI Provider Strategy:** Primary Claude API, fallback to OpenAI.
- **Multi-tenancy Model:** Data isolation at the Convex table level via tenant IDs.
- **Widget Delivery:** Edge-optimized via Vercel Edge Functions/Next.js API routes.

### PENDING / REQUIRES SPECIFICATION:
- **Specific Convex Schema:** Table structures, index strategies, and mutation/query definitions.
- **AI Orchestrator Logic:** Prompt engineering, context window management, and handoff triggers.
- **Memory System Implementation:** Vector DB choice (pgvector vs. Pinecone vs. Convex vector search), embedding model, and training pipeline.
- **File/Audio Storage:** CDN strategy for screenshots & audio messages (likely Vercel Blob or S3-compatible).
- **Authentication Details:** NextAuth.js provider configuration and session management flow.
- **Scheduled Jobs:** Convex cron vs. external scheduler (e.g., GitHub Actions, Inngest) for memory processing/cleanup.
- **Monitoring & Observability:** Tooling for logs, metrics, and APM (e.g., Datadog, Sentry).

---

## 2. KEY TECHNICAL DECISIONS FROM BLUEPRINT (Justification)

| Decision | Justification | Rationale & Trade-offs |
| :--- | :--- | :--- |
| **Convex as Backend** | Unifies real-time subscriptions, database, serverless functions, and scheduling into a single, coherent TypeScript platform. | **Pros:** Drastically reduces devops complexity, ensures immediate consistency, and provides built-in real-time. **Cons:** Vendor lock-in, learning curve, potential cost at scale. **Verdict:** Acceleration and correctness for an MVP outweigh risks. |
| **Next.js App Router** | Default framework for Convex integration. Enables hybrid static/ dynamic rendering, edge runtime, and streamlined data fetching. | **Pros:** Full-stack cohesion, excellent Vercel integration, modern React patterns. **Cons:** App Router maturity. **Verdict:** Strategic alignment with Vercel/Convex stack. |
| **Pentagon 5-Level Architecture** | Provides clear separation of concerns (Gateway, Transmission, Substation, etc.) for a complex real-time AI system. | **Pros:** Enforces modularity, simplifies reasoning about data flow, and maps well to Convex's function types. **Cons:** Slight over-engineering for trivial features. **Verdict:** Essential for long-term maintainability of hybrid AI/human workflows. |
| **AI-First, Human-Fallback** | AI handles initial query; human intervention trains the AI. Core product differentiator. | **Pros:** Creates a self-improving system, reduces human operator costs, provides instant responses. **Cons:** Increased complexity in handoff logic and state management. **Verdict:** This is the product's competitive edge; architecture must prioritize it. |
| **Widget as Script Tag / React SDK** | Maximizes addressable market by supporting any website (vanilla JS) and modern SPAs. | **Pros:** Zero-code integration for most users; optimized path for React sites. **Cons:** Dual implementation burden. **Verdict:** Business requirement for wide adoption. |
| **Multi-tenancy at Data Layer** | Tenant ID on all Convex tables/documents. Simpler than separate deployments/databases. | **Pros:** Efficient resource use, simpler operations, easier cross-tenant features. **Cons:** Requires rigorous query isolation. **Verdict:** Appropriate for initial scale; can be segmented later if needed. |

---

## 3. IMMEDIATE CHALLENGES & UNKNOWNS

### HIGH RISK / HIGH IMPACT:
1.  **Real-time Widget<->Admin Sync:** Ensuring sub-100ms latency for a user's message to appear in the admin dashboard via Convex subscriptions, considering network variability.
2.  **AI Context Management:** Designing the prompt/system context to include conversation history, captured URL/screenshot context, and product knowledge without exceeding token limits or degrading response quality.
3.  **Memory System MVP Scope:** Defining the minimal viable "memory" for launch. Is it simple Q&A storage, or do we need a vector similarity search from day one?

### TECHNICAL SPECIFICS NEEDED:
1.  **Convex Schema Design:** Detailed design of core tables (`conversations`, `messages`, `tenants`, `operators`, `memories`), including relationships and indexing strategy.
2.  **File Upload Flow:** End-to-end flow for screenshot/audio capture: widget -> signed upload URL -> CDN -> store metadata in Convex.
3.  **Human Handoff Mechanism:** Clear state machine for conversation status (`ai_handling`, `awaiting_operator`, `operator_handling`). How does an operator "pick up" a conversation?
4.  **Scheduled Job Implementation:** Should memory processing/cleanup be a Convex cron job or an external service? Need to evaluate complexity and reliability.

### OPERATIONAL / SECURITY:
1.  **Authentication & Tenant Isolation:** Ensuring a logged-in admin can only see their tenant's data. Validating widget requests are from authorized tenant domains.
2.  **Cost Projection:** Modeling Convex and AI API (Claude/OpenAI) costs per active conversation to inform pricing.

---

## 4. NEXT ACTIONS

### **Step 1: Spike - Core Convex Schema & Real-time Flow**
*   **Owner:** Lead Developer
*   **Task:** Create a minimal, functional prototype in a throwaway Convex project.
*   **Deliverables:**
    1.  Defined `schema.ts` with `conversations`, `messages`, `tenants` tables.
    2.  A mutation for "widget sends message" and a query/subscription for "admin gets conversation messages."
    3.  Proof that a message appears in a React admin UI in <100ms.
*   **Goal:** Validate the core real-time loop and data model before building anything else.

### **Step 2: Define AI Orchestrator Interface**
*   **Owner:** Lead Developer + (AI/ML Contributor if available)
*   **Task:** Draft the internal API for the AI agent.
*   **Deliverables:**
    1.  A TypeScript interface for `generateAIResponse(context: ConversationContext): Promise<Message>`.
    2.  A mock implementation using a hardcoded prompt.
    3.  A document outlining the `ConversationContext` object (tenant info, last N messages, captured URL, etc.).
*   **Goal:** Decouple the AI integration so the rest of the system can be built against a contract.

### **Step 3: Initialize Monorepo & Foundational Code**
*   **Owner:** Lead Developer
*   **Task:** Set up the production repository and foundational structure.
*   **Deliverables:**
    1.  Turborepo or pnpm workspace setup with packages: `@livechat/admin`, `@livechat/widget`, `@livechat/types`, `@livechat/convex-schema`.
    2.  Convex project initialized in `/convex` with the schema from Step 1.
    3.  Next.js app skeleton in `/apps/admin` with NextAuth.js placeholder.
    4.  Basic widget library skeleton in `/packages/widget`.
    5.  ESLint, Prettier, TypeScript configs applied globally.
*   **Goal:** Create the structured workspace for parallel development.