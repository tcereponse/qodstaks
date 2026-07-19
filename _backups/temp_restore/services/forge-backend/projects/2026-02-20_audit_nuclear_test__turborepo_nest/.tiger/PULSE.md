# PULSE - Project Tactical Log
**Project:** `audit_nuclear_test`  
**Date:** 2024-05-27  
**Lead:** Senior Lead Developer  
**Status:** ARCHITECTURE & INITIALIZATION

---

## 1. CURRENT ARCHITECTURAL STATUS

### ✅ DECIDED & LOCKED IN
*   **Framework:** Next.js 14 (App Router) for `apps/web`. Chosen for full-stack capabilities, server components, and mature ecosystem.
*   **Database ORM:** Prisma. Provides type safety, migrations, and a clean abstraction layer, critical for rapid iteration and data integrity.
*   **Core Infrastructure Provider:** Vercel (for Web/API) + Cloudflare (R2, D1, Workers). Leverages the "Cloudflare Stack" for edge performance, cost-effective object storage, and global distribution.
*   **Authentication Pattern:** Custom OAuth2 flow with NextAuth.js / Auth.js. Required for granular, multi-tenant RBAC beyond generic SaaS templates.
*   **Primary Architectural Pattern:** Pentagon Architecture (Central, Data, Logic, Integration, Interface). Provides clear separation of concerns for a complex domain.
*   **Multi-tenancy Strategy:** Database-level isolation using a `tenant_id` on all tenant-scoped tables, with Row-Level Security (RLS) policies where supported (PostgreSQL). This balances security, performance, and operational simplicity.
*   **Real-time Layer:** WebSockets via `socket.io` or `ws` with a Node.js/WebSocket server. Necessary for live monitoring and alerts.

### ⚠️ PENDING DECISION / IN DESIGN
*   **Vector Database for RAG:** Evaluating Pinecone vs. pgvector (within primary Postgres). Trade-off between managed performance/scalability vs. operational simplicity and data locality.
*   **Job Queue & Background Processing:** Need to choose between:
    *   In-house with Bull/Redis on a separate worker.
    *   Cloudflare Queues + Durable Objects for a serverless, integrated stack.
*   **API Gateway / BFF Pattern:** Finalizing the structure of `apps/api`. Will it be a monolithic Next.js API route collection or a separate Fastify/Node.js service for pure API concerns?
*   **Widget SDK Implementation Details:** Technology (React hooks vs. vanilla JS bundle) and deployment strategy (CDN-hosted vs. npm package).
*   **Audio Processing Pipeline:** Technology stack for transcription (OpenAI Whisper vs. AWS Transcribe) and real-time stream analysis.

---

## 2. KEY TECHNICAL DECISIONS FROM BLUEPRINT (JUSTIFICATION)

| Decision | Justification & Strategic Rationale |
| :--- | :--- |
| **Custom Auth over SaaS BaaS (Auth0, Clerk)** | The nuclear audit domain requires extremely granular, hierarchical, and tenant-aware RBAC. Custom OAuth2 with NextAuth.js provides the flexibility to model complex permission structures (e.g., Site Manager, Radiation Officer, Auditor) and embed tenant context directly into the session/JWT, which is non-negotiable for data isolation. |
| **Prisma as ORM** | Type safety is paramount for preventing data corruption in a high-stakes domain. Prisma's declarative schema, type-generated client, and built-in migration tooling accelerate development and reduce errors. It aligns with the "Data" layer of the Pentagon architecture. |
| **Vercel + Cloudflare Hybrid** | **Vercel** offers the best-in-class developer experience and performance for Next.js, including crucial optimizations like incremental static regeneration. **Cloudflare R2** provides S3-compatible storage at ~80% lower cost, essential for storing audit logs, reports, and audio files. This hybrid approach optimizes for both developer velocity and runtime cost/performance. |
| **Database-Level Multi-Tenancy** | Simpler and more performant than schema-per-tenant for our expected scale (<10k tenants). It allows for efficient cross-tenant analytics for the admin panel and simplifies backup/restore operations. The security burden shifts to ensuring the `tenant_id` is **always** correctly applied in queries, which Prisma middleware and helper functions will enforce. |
| **Pentagon Architecture** | This is not over-engineering. The clear boundaries (Central=Gateway, Data=Persistence, Logic=Business Rules, Integration=3rd Parties, Interface=UI) are essential for managing the complexity of real-time data, AI agents, external integrations (Stripe, Telegram), and multiple client interfaces (Web, Widget SDK). It enforces modularity from day one. |
| **Real-time as a First-Class Citizen** | The "Surveillance Temps Réel" value proposition cannot be met with polling. A dedicated WebSocket layer is required for instant anomaly alerts and live dashboard updates. This decision impacts infrastructure (need for stateful connections) and application state management. |

---

## 3. IMMEDIATE CHALLENGES & UNKNOWNS

### **High Priority**
1.  **RAG Pipeline Design:** How do we chunk, embed, and index complex regulatory documents (PDFs, docs)? What is the update mechanism when regulations change? The "Intelligence Contextuelle" advantage depends on solving this.
2.  **Tenant Context Propagation:** Designing a foolproof, developer-friendly pattern to ensure the current `tenant_id` is available in **every** API call, database query, and job queue task. A single leak is a critical failure.
3.  **WebSocket Scaling Strategy:** How will the WebSocket server scale horizontally? How is connection state managed? How do we broadcast tenant-specific events without leaking data? Need to prototype the pub/sub model.

### **Medium Priority**
4.  **Stripe Integration Complexity:** Modeling multi-tenant subscriptions with usage-based billing (for API calls, storage) is complex. Need to design the data model for `Subscription`, `UsageRecord`, and webhook handlers upfront.
5.  **Admin Dashboard Data Access:** The admin needs to query across all tenants for analytics and support. We must build a secure, auditable "super-user" context that bypasses tenant isolation without creating a security vulnerability.
6.  **Monorepo Tooling:** Finalizing the Turborepo build pipeline, shared package structure (`@audit/ui`, `@audit/db`, `@audit/config`), and ensuring fast, deterministic local development.

---

## 4. NEXT ACTIONS

### **Step 1: Bootstrap Core Monorepo & Database**
*   **Action:** Initialize Turborepo with `apps/web` (Next.js) and `packages/db` (Prisma). Set up PostgreSQL locally with Docker. Define and push the initial Prisma schema focusing on `User`, `Tenant`, `Account` (OAuth), and `Session` tables. Establish the foundational multi-tenant relationship.
*   **Owner:** Lead Developer
*   **Success Criteria:** `prisma db push` succeeds, basic types are generated, and the monorepo builds without errors.

### **Step 2: Implement Authentication Foundation**
*   **Action:** Set up NextAuth.js (v5/Auth.js) with GitHub OAuth provider. Implement a custom `Adapter` for Prisma. Create the core `auth()` utility and a middleware to protect routes. Build the initial sign-in/sign-up pages.
*   **Owner:** Lead Developer
*   **Success Criteria:** A user can sign in with GitHub, a session is created in the DB, and protected routes redirect unauthenticated users.

### **Step 3: Design & Prototype Tenant Isolation Pattern**
*   **Action:** Create a `context` utility (`getTenantContext`) that extracts tenant ID from the user's session/profile. Write Prisma middleware that automatically injects `where: { tenant_id: <id> }` into relevant queries. Build a simple CRUD API (e.g., `api/audits`) that demonstrates the pattern works end-to-end.
*   **Owner:** Lead Developer
*   **Success Criteria:** A user belonging to Tenant A cannot create, read, update, or delete data belonging to Tenant B via the API, verified by automated tests.

---
*"Architecture is the art of how to waste space." – Philip Johnson. Our goal is to waste space intentionally, not accidentally.*