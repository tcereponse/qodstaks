# PULSE - Staks SaaS Dashboard
**Date:** 2024-01-15  
**Status:** Architectural Planning / Pre-Implementation  
**Lead:** Senior Lead Developer

---

## 1. Current Architectural Status

### ✅ DECIDED & LOCKED
- **Core Stack:** Prisma (ORM), Custom Auth (JWT-based), React (Web), Expo (Mobile).
- **Architecture Pattern:** Pentagon 2.0 (5-layer separation of concerns).
- **Core Differentiator:** Canvas-to-Code pixel-perfect UI generation from JSON specs.
- **Multi-tenancy Model:** Database-level isolation via `organizationId` on all tenant-scoped tables.
- **Real-time Layer:** Socket.IO for WebSockets, Redis for pub/sub event bus.
- **File Storage:** Cloudflare R2 for media uploads.
- **Payment Provider:** Stripe for subscriptions and billing.
- **Notification Channels:** Push (Expo), Telegram, Discord, Email (Resend/SendGrid).

### ⚠️ PENDING DECISIONS
- **Specific Redis Hosting:** Managed (Upstash/Redis Cloud) vs. Self-hosted.
- **Email Provider Final Selection:** Resend vs. SendGrid.
- **Mobile State Management:** Zustand vs. TanStack Query for Expo.
- **API Gateway Technology:** Custom Node.js vs. Fastify vs. Hono for Level 1.
- **Monitoring & Observability Stack:** Specific tools for logs (Sentry?), metrics (Prometheus?), and tracing (OpenTelemetry?).

---

## 2. Key Technical Decisions & Justifications

| Decision | Justification |
| :--- | :--- |
| **Prisma as ORM** | Provides type-safe database access, essential for rapid development with a complex multi-tenant schema. Simplifies migrations and enforces data model consistency across the team. |
| **Custom JWT Auth** | Offers maximum flexibility for our multi-tenancy and role-based access control (RBAC) requirements. Avoids vendor lock-in and allows for fine-grained token claims (e.g., `orgId`, `role`). |
| **Pentagon 2.0 Architecture** | Enforces strict separation of concerns (Gateway, Network, Business Logic, Data, UI). This is critical for long-term maintainability, independent scaling of layers, and clear team ownership boundaries. |
| **Canvas-Driven UI Generation** | This is our core USP. By generating React components directly from a design Canvas JSON, we guarantee pixel-perfect fidelity between design and implementation, drastically reducing UI development time and drift. |
| **Database-Level Multi-tenancy** | Using `organizationId` on all relevant tables provides strong data isolation, simplifies backups/restores per tenant, and aligns with Prisma's query model. More secure than schema-based or DB-per-tenant at our initial scale. |
| **Socket.IO + Redis Pub/Sub** | Socket.IO simplifies real-time bidirectional communication (fallbacks, rooms). Redis Pub/Sub decouples event producers from consumers, enabling scalable, reliable notification and data sync systems. |
| **Cloudflare R2 for Storage** | S3-compatible API with zero egress fees. Cost-effective for serving user-uploaded media globally, integrates well with our stack, and offers built-in CDN. |

---

## 3. Immediate Challenges & Unknowns

### 🚨 HIGH RISK / HIGH UNCERTAINTY
1.  **Canvas JSON Parser & React Generator:** This is novel, complex, and core to the product. Unknowns: Performance of dynamic component generation, handling of complex interactive bindings (`onClick`, `onMount`), and state management integration.
2.  **Event Binding System Abstraction:** Creating a declarative system (e.g., `"onClick": "navigate('/dashboard')"`) that safely maps to executable code without `eval()` is a significant security and engineering challenge.
3.  **Multi-tenancy Data Leak Prevention:** Ensuring absolute isolation in all queries, including raw SQL, joins, and Prisma middleware. A single leak is catastrophic.
4.  **Real-time Sync Consistency:** Designing the `SyncEngine` to handle conflicting updates from multiple client sessions (web & mobile) for the same tenant data.

### ⚠️ MEDIUM COMPLEXITY
5.  **Unified Notification Hub:** Creating a single API interface that reliably fans out messages to 4+ very different external services (Expo, Telegram, Discord, Email).
6.  **Widget SDK Security:** Allowing 3rd-party iframe/script embedding without introducing XSS vulnerabilities or performance bottlenecks to the main dashboard.
7.  **Stripe Integration Scalability:** Handling webhooks securely, managing subscription lifecycle events, and prorating charges correctly across our plan structure.

---

## 4. Next Actions (Immediate Sprint)

### 1. Spike: Proof-of-Concept for Canvas Renderer
- **Objective:** Validate the core premise. Create a minimal `CanvasParser` and `ComponentGenerator` that can take a sample JSON spec and render a static React component with correct styling.
- **Deliverable:** A working prototype in a `/spikes/canvas-poc` directory.
- **Owner:** Lead Frontend Developer.
- **Timebox:** 3 days.

### 2. Initialize Core Project & Data Model
- **Objective:** Set up the monorepo structure, install core dependencies, and define the foundational Prisma schema with multi-tenancy.
- **Tasks:**
    - Initialize Turborepo/pnpm monorepo with `apps/web`, `apps/mobile`, `packages/api`, `packages/db`.
    - Install Prisma, configure database connection.
    - Draft `schema.prisma` with `User`, `Organization`, `Membership` tables, establishing the tenant relationship pattern.
- **Deliverable:** A working `prisma db push` and basic TypeScript setup.
- **Owner:** Tech Lead / Backend Developer.
- **Timebox:** 2 days.

### 3. Design Level 1 (Central Controller) API Contract
- **Objective:** Define the request/response flow and security middleware before implementation.
- **Tasks:**
    - Draft OpenAPI/Swagger spec for the first 3 core endpoints (e.g., `GET /api/:orgId/dashboard`, `POST /api/auth/login`).
    - Document the required headers (`X-Org-Id`, `Authorization`).
    - Outline the middleware pipeline: `AuthGateway -> RateLimiter -> ValidationMiddleware -> APIGateway`.
- **Deliverable:** API specification document in `/docs/api-contracts`.
- **Owner:** Senior Lead Developer.
- **Timebox:** 1.5 days.

---
**NEXT PULSE:** Review outcomes of Spike #1 and adjust architecture accordingly.