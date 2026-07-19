# LLMDOC - Technical Context & Development Standards

**Project:** gros_prj | **Stack:** react_vite | **Date:** 2026-03-03
**Author:** Lead AI Engineer | **Status:** Active Development

---

## 1. Project Genesis & Strategic Context

**Project Codename:** `gros_prj`
**Canonical Name:** LUXE Store E-commerce Platform
**Strategic Objective:** To build a premium, real-time e-commerce platform that serves as the reference implementation for translating Canvas JSON designs into pixel-perfect, production-grade React applications using the Pentagon Architecture 2.0.

**Core Innovation:** The project's primary differentiator is its `CanvasAutoStyler/Renderer` engine, which guarantees design fidelity by mapping Canvas JSON definitions directly to HeroUI components with automated interaction bindings. This bridges the gap between visual design tools and functional web applications.

**Architectural Mandate:** This project is a monorepo adhering to the strict **Pentagon Architecture 2.0**, ensuring a clean separation of concerns across five distinct layers for maximum scalability and maintainability.

---

## 2. Canonical Structure & Path Mapping

All development must respect the following canonical paths. No deviation is permitted.

```json
{
  "monorepo": true,
  "apps": ["luxe-store-frontend"],
  "packages": ["canvas-engine", "interaction-system", "notification-sdk"],
  "services": [
    "api-gateway",
    "websocket-manager",
    "payment-service",
    "audio-transcriber",
    "notification-hub"
  ],
  "rootFiles": ["package.json", "pnpm-workspace.yaml", "docker-compose.yml", ".env.example"]
}
```

**Key Implications:**
*   **Frontend Application:** All React/Vite code resides under `/apps/luxe-store-frontend`.
*   **Shared Libraries:** Reusable logic (Canvas parsing, interaction handling) must be packaged in `/packages/*` and consumed via workspace imports.
*   **Backend Services:** Each service listed under `services` is a standalone Node.js/Express application within the monorepo.
*   **Tooling:** The project uses `pnpm` workspaces and `Docker` for containerization.

---

## 3. Core Technical Mandates (NUCLEUS RULES)

### 3.1 Architecture (Pentagon 2.0 Compliance)
All code must be organized within the five-level Pentagon model. The mapping from canonical structure is as follows:

*   **Level 1 (Central Controller):** Primarily implemented by the `api-gateway` service. Handles routing, auth, and security.
*   **Level 2 (Transmission Network):** Implemented by `websocket-manager` and `notification-hub`. Manages real-time events and cross-service communication.
*   **Level 3 (Substation - Business Logic):** Core domain logic lives in services like `payment-service` and `audio-transcriber`, and within the `packages` (e.g., `canvas-engine`).
*   **Level 4 (Microgrid - Persistence):** Database clients, schemas (Prisma), and storage adapters (R2/S3) are shared across services.
*   **Level 5 (EndUser - Frontend):** The `luxe-store-frontend` app. This is where the **CanvasAutoStyler/Renderer** is implemented.

**Design Patterns:** Use Singleton for service clients (DB, Redis), Factory for creating different notification types, and Strategy for interchangeable interaction bindings.

### 3.2 Frontend & Canvas Rendering (CRITICAL PATH)
This is the project's core competency. The following rules are **MANDATORY**:

1.  **HeroUI Usage:** All UI components must be imported from `'@heroui/react'`. **NEVER** use individual component packages like `'@heroui/button'`.
2.  **Color System:** Utilize the curated HeroUI color palette: `default`, `primary`, `secondary`, `success`, `warning`, `danger`.
3.  **Canvas Fidelity Engine:** The `CanvasRenderer` (in `/apps/luxe-store-frontend/src/components/canvas/`) must achieve **pixel-perfect** rendering.
    *   **Styling:** Map Canvas `styles` directly to inline CSS with `position: absolute`, precise `top/left/width/height`, `z-index`, and `box-sizing: border-box`.
    *   **Interactions:** Automatically bind Canvas `interactions` (e.g., `onClick`) to executable JavaScript handlers. `openUrl` must use `window.open`, `navigate` must use the React Router.
4.  **Interaction Provider:** All interaction logic (executing `updateStore`, `showNotification`, etc.) must be exposed via a React Context named `InteractionProvider.tsx` located in the frontend's `engine/bindings/` directory.

### 3.3 Code Quality & Operational Rules
*   **Zero TODOs:** No `// TODO` comments are allowed in committed code. All tasks must be captured in the project's issue tracker or `/SOP/`.
*   **Error Handling First-Class:** Every async operation, API call, and user input must have explicit, graceful error handling. Use try/catch blocks and provide user-friendly feedback.
*   **ES6+ & Clean Code:** Use modern JavaScript syntax (arrow functions, destructuring, async/await). Follow DRY and SOLID principles. Write JSDoc comments for all functions and complex logic.
*   **TypeScript Strictness:** Enable `strict` mode. Use `interface` and `type` definitions for all data structures. **Avoid `any`.** Use generics for reusable utilities.

### 3.4 React Development
*   **Functional Components & Hooks:** Use only functional components with hooks (`useState`, `useEffect`, `useMemo`, `useCallback`).
*   **Prop Validation:** Use TypeScript interfaces for component props.
*   **Component Structure:** Follow Atomic Design principles. Keep components small, focused, and reusable.

---

## 4. Nexus Protocol & Project Memory

### 4.1 Standard Operating Procedures (SOP)
The `/SOP/` directory is the single source of truth for operational knowledge.

*   **`/SOP/solutions_fournies.md`:** Document all **successful solutions** to non-trivial problems (e.g., "Implemented WebSocket reconnection with exponential backoff," "Fixed z-index conflict in CanvasRenderer").
*   **`/SOP/erreurs_rencontrees.md`:** Log all **significant errors and their resolutions** (e.g., "Build failed due to pnpm workspace symlink issue. Resolution: Ran `pnpm install --frozen-lockfile`").
*   **Mandatory Update:** These files **MUST** be updated upon the completion of any significant development phase or upon solving a critical issue.

### 4.2 Skills Integration
For specialized tasks (advanced WebSocket patterns, complex Canvas CSS transformations, Stripe integration nuances), consult the `.tiger/SKILLS_MAP.md` file. This map references expert-level implementations and patterns stored in the `/skills/` directory that can be integrated or adapted.

### 4.3 Project History & Decisions
Refer to `.tiger/PULSE.md` for the project's tactical history, including:
*   Key architectural decisions and their rationale.
*   Library/technology selection justifications.
*   Past sprint summaries and milestone completions.
*   This prevents context loss and ensures decision consistency.

---

## 5. Development Workflow & Coordination

### 5.1 Environment & Setup
1.  **Clone & Install:** `pnpm install` at the monorepo root.
2.  **Environment:** Copy `.env.example` to `.env` and configure all services (Database URLs, Stripe keys, R2 credentials).
3.  **Database:** Run `npx prisma migrate deploy` (or `dev`) from the appropriate service directory to set up the schema.
4.  **Run:** Use `docker-compose up` for backend services and `pnpm --filter luxe-store-frontend dev` to start the frontend.

### 5.2 View/UI Rendering Context
*   **Frontend (`/apps/luxe-store-frontend`):** The primary consumer environment. The `CanvasRenderer` operates here, translating JSON into the live UI.
*   **Canvas JSON Source:** The design definitions are considered the "source of truth" and are typically stored in the database (`products.canvas_spec`) or provided via API. The renderer must be resilient to malformed JSON.
*   **Responsive Design:** While Canvas designs may be absolute, the root containers and layout components must use Tailwind CSS to ensure responsiveness on mobile, tablet, and desktop.

### 5.3 Interaction Flow
1.  **User Action:** A user clicks a button rendered by the `CanvasRenderer`.
2.  **Trigger:** The renderer's pre-bound `onClick` handler fires.
3.  **Binding Execution:** The handler calls a method from the `InteractionProvider` (e.g., `executeBinding('navigate', '/cart')`).
4.  **Context Action:** The provider executes the logic (updates Zustand store, calls React Router, shows a HeroUI notification).
5.  **Optional Backend Sync:** For actions like `updateStore`, an API call may be made to the relevant backend service (e.g., `payment-service`).

---
**Document Version:** 1.0
**Next Review:** Upon completion of the Canvas Rendering Engine MVP.