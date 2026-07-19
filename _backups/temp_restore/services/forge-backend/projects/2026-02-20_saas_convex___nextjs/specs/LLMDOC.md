# LLMDOC - Technical Context & Development Standards

**Project:** saas_convex_ | **Stack:** Next.js + Convex | **Date:** 2026-02-20 | **Author:** Lead AI Engineer

---

## 1. ARCHITECTURAL MANDATES

This project strictly adheres to the **Pentagon Architecture Model**, a five-tiered system designed for high scalability, clean separation of concerns, and operational resilience. All development must align with this structure.

### 1.1. Pentagon Architecture Compliance

| Level | Name | Purpose | Primary Technology | Project Path |
| :--- | :--- | :--- | :--- | :--- |
| **L1** | Central Controller | Entry points, routing, orchestration | Next.js App Router, API Routes | `/app/` |
| **L2** | Transmission Network | Real-time events, state sync, notifications | Convex Queries/Mutations, Event Bus | `/lib/events/`, `/lib/realtime/` |
| **L3** | Substation | Core business & AI logic | Convex Functions, Serverless Jobs | `/convex/` |
| **L4** | Microgrid | Data persistence & external storage | Convex DB, R2/S3, Vector DB | `/lib/db/`, `/lib/storage/` |
| **L5** | EndUser | Client-side state & UI components | React, Zustand, Shadcn/ui | `/components/`, `/packages/widget-sdk/` |

**Canonical Paths are Absolute:** All file references in code, documentation, and SOPs must use the paths defined in the Canonical Project Structure. No deviation is permitted.

### 1.2. Core Design Patterns
*   **Singleton:** Used for global service instances (e.g., Event Bus, Notification Dispatcher).
*   **Factory:** For creating different AI provider clients (OpenAI, Claude) and notification channels.
*   **Strategy:** For interchangeable algorithms in AI response routing and billing logic.
*   **Observer/Pub-Sub:** Fundamental to the L2 Transmission Network for decoupled event handling.
*   **Repository:** Abstracts data access in L4, providing a clean interface over Convex, Redis, and storage.

---

## 2. OPERATIONAL RULES

### 2.1. Zero-TODO Policy
All code committed to the main branch must be production-ready. `// TODO` or `// FIXME` comments are prohibited. Unfinished features must be developed on feature branches until complete. Use Convex scheduled functions or background jobs for deferred tasks, not code comments.

### 2.2. Error Handling as First-Class Citizen
*   **Frontend (L5):** All React Query hooks and data-fetching functions must include comprehensive error boundaries and user-friendly fallback UI. Use `try/catch` with specific error types.
*   **Transmission (L2/L3):** All Convex mutations and internal functions must throw typed, actionable errors. The Event Bus must have dead-letter queue semantics for failed events.
*   **API (L1):** Next.js route handlers must return standardized HTTP error responses (using a shared `HttpError` class) and log errors to a structured logging service.
*   **Validation:** Use Zod for runtime validation of all external inputs (API payloads, Convex args, widget messages).

### 2.3. State Management Strategy
*   **Server State:** Managed by **Convex**. Use `useQuery` and `useMutation` hooks for real-time data. Never store server state in client-side stores.
*   **Client/UI State:** Managed by **Zustand**. For ephemeral UI state (modal open, form inputs, client-side filters) not persisted to the backend.
*   **URL State:** Managed by **Next.js Navigation**. For shareable views, filters, and pagination.
*   **Form State:** Managed by **React Hook Form** with Zod integration for validation.

---

## 3. NEXUS PROTOCOL (SOP MANAGEMENT)

The Nexus Protocol ensures continuous improvement by documenting solutions and errors.

### 3.1. `/SOP/solutions_fournies`
**Purpose:** Archive of successful patterns, fixes, and architectural decisions.
**Update Trigger:** After resolving any non-trivial challenge or implementing a reusable solution.
**Format:**
```markdown
## [Brief Title]
*   **Date:** YYYY-MM-DD
*   **Context:** Problem or requirement.
*   **Solution:** Detailed description with code snippets (using canonical paths).
*   **Components Affected:** List of files/modules.
*   **Rationale:** Why this approach was chosen.
```

### 3.2. `/SOP/erreurs_rencontrees`
**Purpose:** Log of production incidents, development blockers, and their root cause analysis.
**Update Trigger:** Any error that impacts development, testing, or production.
**Format:**
```markdown
## [Error Summary]
*   **Date:** YYYY-MM-DD
*   **Environment:** Development / Staging / Production
*   **Symptoms:** Observed behavior.
*   **Root Cause:** Analysis of the underlying issue.
*   **Resolution:** Steps taken to fix.
*   **Preventive Measures:** Changes to process or code to prevent recurrence.
```

**MANDATORY:** The Lead Engineer must review and update these SOPs at the conclusion of every major sprint or project phase.

---

## 4. SKILLS INTEGRATION

Specialized tasks must leverage documented skills. Before implementing complex logic for AI agents, real-time synchronization, or audio processing, consult the knowledge base.

*   **Reference:** `/.tiger/SKILLS_MAP.md`
*   **Usage:** When tasked with a feature (e.g., "implement real-time presence"), check the SKILLS_MAP for a pre-vetted pattern or module reference.
*   **Example:** The skill `realtime_presence_convex` would provide the blueprint for implementing the user presence system in `/lib/realtime/presence.ts`.

---

## 5. PROJECT MEMORY

The project's tactical history, key decisions, and evolving context are maintained in the PULSE log.

*   **Reference:** `/.tiger/PULSE.md`
*   **Purpose:** Provides context for *why* certain architectural choices were made. Essential for onboarding and avoiding past mistakes.
*   **Consultation:** Required during planning phases and when encountering ambiguous requirements.

---

## 6. COORDINATE & RENDERING

### 6.1. Environment-Aware UI
Components must adapt based on their runtime environment.
*   **Widget Environment (`packages/widget-sdk`):** Components must be framework-agnostic, lightweight, and injectable into any DOM. They communicate via a defined message-passing API.
*   **Admin Environment (`/app/(dashboard)/`):** Components assume a React/Next.js context, can use hooks, and have access to the full application state and styling system.

### 6.2. Responsive & Accessible Foundation
*   **Styling:** Use **Tailwind CSS** exclusively. Follow the project's design token system (defined in `tailwind.config.js`).
*   **Components:** Build upon **Shadcn/ui** primitives for consistency and accessibility.
*   **ARIA:** All interactive components must have appropriate ARIA labels, roles, and keyboard navigation.
*   **Images:** Use Next.js `<Image>` component with optimized formats and sizes.

### 6.3. Data Fetching & Rendering Patterns
*   **Static Data:** Use `generateStaticParams` for public, non-user-specific pages (e.g., marketing site).
*   **Dynamic Data (Admin):** Use **Server Components** by default in `/app/`. Fetch data directly in the component with `fetch` or Convex helpers, then pass to interactive **Client Components** via props.
*   **Real-time Data:** Use Convex `useQuery` hooks **only within Client Components**. This ensures live subscriptions are managed correctly.
*   **Streaming:** For long-running AI responses in the admin dashboard, implement React 18+ Streaming with Suspense boundaries.

---
*This LLMDOC serves as the single source of truth for technical standards. All contributors must internalize these mandates before committing code.*