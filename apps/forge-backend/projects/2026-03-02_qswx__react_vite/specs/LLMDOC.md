# LLMDOC - Technical Context & Development Standards
**Project:** qswx | **Stack:** React + Vite | **Date:** 2026-03-02
**Lead AI Engineer:** Author of LLMDOC Standard

---

## 1. ARCHITECTURAL MANDATES & PROJECT STRUCTURE

This project is a **Staks SaaS Dashboard** built as a **monorepo** adhering to the **Pentagon 2.0 Architecture**. The primary goal is to achieve pixel-perfect fidelity for a Canvas-defined UI while maintaining enterprise-grade scalability and multi-tenancy.

### 1.1 Canonical Structure Adherence
All development must strictly follow the provided canonical structure. The monorepo is organized as follows:
```
qswx/
├── apps/
│   ├── web/                 # React Vite Frontend (Primary UI)
│   └── mobile/              # React Native via Expo (Future)
├── packages/
│   └── shared/              # Shared Types, Utilities, Constants
├── services/                # Backend Microservices
│   ├── api-gateway/         # Level 1: Central Controller
│   ├── event-bus/           # Level 2: Transmission Network
│   ├── notification-service/
│   ├── payment-service/
│   ├── media-service/
│   └── widget-sdk-service/
├── docker-compose.yml       # Local service orchestration
├── pnpm-workspace.yaml      # Monorepo package management
└── .env.example             # Environment variable templates
```

### 1.2 Pentagon 2.0 Architecture Implementation
The codebase is organized into five distinct levels, ensuring a clean separation of concerns and infinite scalability.

**Level 1: Central Controller (`services/api-gateway/`)**
*   **Purpose:** Single entry point, security, intelligent routing.
*   **Key Components:** `AuthGateway` (JWT validation, tenant header injection), `RateLimiter` (per-organization limits), `ValidationMiddleware` (Zod-based request validation).
*   **Rule:** All external requests must pass through this gateway. No service should be directly exposed.

**Level 2: Transmission Network (`services/event-bus/`)**
*   **Purpose:** Real-time communication and event-driven messaging.
*   **Key Components:** `WebSocketManager` (tenant-isolated Socket.IO rooms), `EventBus` (Redis-based Pub/Sub), `NotificationHub` (multi-channel dispatch).
*   **Rule:** Use events for cross-service communication. Prefer async messaging over direct HTTP calls between services.

**Level 3: Substation (`services/*-service/` business logic)**
*   **Purpose:** Core business logic and complex service operations.
*   **Key Services:**
    *   `notification-service`: Handles push (Expo), Telegram, Discord, and email.
    *   `payment-service`: Abstracted Stripe integration for subscriptions and billing.
    *   `media-service`: Manages uploads, storage on Cloudflare R2, and processing.
    *   `widget-sdk-service`: Generates embeddable widgets for third-party integration.
*   **Critical Component:** `CanvasProcessor` (located in a core service) parses JSON Canvas specs into renderable component definitions with mapped interactions.

**Level 4: Microgrid (Persistence Layer)**
*   **Purpose:** Data persistence, caching, and storage.
*   **Technology:** PostgreSQL (via Prisma/Drizzle), Redis Cluster, Cloudflare R2, ElasticSearch.
*   **Rule:** All database access must go through a defined `DatabaseClient` abstraction. Implement connection pooling and query optimization.

**Level 5: EndUser (`apps/web/` and `apps/mobile/`)**
*   **Purpose:** User interface and local state management.
*   **Frontend Stack:** React 18+ with Vite, TypeScript, Tailwind CSS, HeroUI component library.
*   **Mandatory Component:** `CanvasRenderer.tsx` - A React component that consumes Canvas JSON and renders pixel-perfect UI using absolute positioning, mapping styles to CSS and interactions to JavaScript handlers.
*   **State Management:** Zustand stores organized by feature (e.g., `useDashboardStore`, `useUserStore`).

## 2. OPERATIONAL RULES & CODING STANDARDS

### 2.1 Zero-TODO Policy
*   **Strict Enforcement:** No `// TODO:` or `// FIXME:` comments are permitted in committed code.
*   **Alternative:** Use the project's issue tracker (e.g., GitHub Issues) with clear labels (`enhancement`, `bug`). Reference the issue ID in comments if necessary: `// Ref: PROJ-123 - Optimize query`.
*   **Error Handling is First-Class:** Every function that can fail must have explicit, graceful error handling. Use structured error classes and always provide meaningful context to the end-user or logs.

### 2.2 Code Quality & Principles
*   **DRY & SOLID:** Actively identify and extract reusable logic. Services and components should have a single, clear responsibility.
*   **TypeScript Strictness:** Enable `strict: true`. The `any` type is forbidden. Use interfaces for object definitions and types for unions/utilities.
*   **React Best Practices:**
    *   Use functional components and hooks (`useState`, `useEffect`, `useMemo`, `useCallback`).
    *   Implement proper prop validation with TypeScript interfaces.
    *   Keep components small, focused, and follow the Atomic Design methodology.
*   **Performance:** Implement lazy loading for routes and heavy components. Use `React.memo` and `useMemo` wisely to prevent unnecessary re-renders. Optimize images and assets.

### 2.3 Canvas Fidelity & Rendering (NUCLEUS RULE)
**The core differentiator of this project is pixel-perfect Canvas-to-Code rendering.**

1.  **`CanvasRenderer` Component:** A non-negotiable component must be built at `apps/web/src/components/canvas/CanvasRenderer.tsx`.
2.  **Styling Fidelity:** Canvas `styles` objects must be mapped directly to inline CSS with `position: 'absolute'`, exact `top`/`left`/`width`/`height` values, and `boxSizing: 'border-box'`.
3.  **Interaction Binding:** Canvas `interactions` array must be parsed and bound to DOM events.
    *   `trigger: 'onClick'` -> `onClick` handler.
    *   `binding: 'navigate'` -> `useNavigate()` from React Router.
    *   `binding: 'openUrl'` -> `window.open(payload.url, '_blank')`.
    *   `binding: 'updateStore'` -> Dispatch to a Zustand store.
4.  **Example Mapping:**
    ```typescript
    // Canvas JSON snippet
    {
      "type": "Button",
      "props": { "label": "Upgrade Plan" },
      "styles": { "top": "100px", "left": "200px", "backgroundColor": "#3b82f6" },
      "interactions": [{ "trigger": "onClick", "binding": "openUrl", "target": "https://billing.staks.com" }]
    }

    // Rendered React (simplified)
    const CanvasButton = ({ spec }) => {
      const handleClick = () => {
        if (spec.interactions[0].binding === 'openUrl') {
          window.open(spec.interactions[0].target, '_blank');
        }
      };

      return (
        <button
          onClick={handleClick}
          style={{
            position: 'absolute',
            top: spec.styles.top,
            left: spec.styles.left,
            backgroundColor: spec.styles.backgroundColor,
            // ... map all other styles
          }}
        >
          {spec.props.label}
        </button>
      );
    };
    ```

## 3. NEXUS PROTOCOL & SOP MANAGEMENT

### 3.1 Standard Operating Procedures (SOP)
All project knowledge and resolutions must be documented to build institutional memory.

*   **Location:** `.tiger/` directory in the project root.
*   **`/SOP/solutions_fournies.md`:** Document every significant solution, pattern, or workaround developed. Include the problem, context, and the implemented solution with code snippets.
*   **`/SOP/erreurs_rencontrees.md`:** Log all major errors, bugs, and obstacles encountered during development. Detail the root cause, the debugging process, and the final fix.
*   **Update Mandate:** These SOP files **must be updated** at the conclusion of every major feature, sprint, or upon solving a critical issue.

### 3.2 Skills Integration
*   Refer to `.tiger/SKILLS_MAP.md` for a directory of specialized knowledge, such as "WebSocket clustering," "Stripe subscription lifecycle," or "Cloudflare R2 signed URL generation."
*   When implementing a complex task, check the SKILLS_MAP first for guidance or to add new learnings.

### 3.3 Project Memory (`PULSE.md`)
*   The `.tiger/PULSE.md` file serves as the tactical decision log and project history.
*   Before making significant architectural decisions, consult the PULSE to understand past context and rationale.
*   All key decisions (e.g., "Chose Drizzle over Prisma for performance in widget service") must be recorded here with a timestamp and brief rationale.

## 4. COORDINATION & ENVIRONMENT SPECIFICS

### 4.1 Multi-Environment Setup
*   **Development:** Use `docker-compose.yml` to spin up local instances of PostgreSQL, Redis, and other services. Environment variables are loaded from `.env.development`.
*   **Staging/Production:** Configuration is managed via environment variables injected at runtime (e.g., in Kubernetes secrets or Docker build args). The `api-gateway` is the public-facing service.

### 4.2 UI/View Coordination
*   **Web (`apps/web/`):** The primary dashboard. It must dynamically load Canvas configurations from the backend via a dedicated API endpoint (`GET /api/v1/canvas-config`).
*   **Mobile (`apps/mobile/`):** Future phase. Will share business logic via the `packages/shared` package but may render a simplified or native-component-based version of the Canvas.
*   **Responsive Design:** While the Canvas defines absolute positions, the `CanvasRenderer` must include logic to adapt or provide a responsive viewport for different screen sizes, as per the design requirements.

### 4.3 Development Workflow
1.  **Start:** Run `docker-compose up` to start core services.
2.  **Develop:** Work within the specific `app` or `service` directory. Use `pnpm` for package management (`pnpm install`, `pnpm --filter web dev`).
3.  **Test:** Each service and app must have its own unit and integration test suite.
4.  **Build:** The `web` app is built with Vite for production. Services are compiled with `tsc` or a bundler like `esbuild`.
5.  **Deploy:** Each service is containerized and deployed independently. The `api-gateway` routes traffic accordingly.

---
**This LLMDOC serves as the single source of truth for the qswx project.** All contributors must align their work with these standards, architectural mandates, and operational protocols.