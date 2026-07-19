# LLMDOC - Technical Context & Development Standards
**Project:** pmpn | **Stack:** react_vite | **Date:** 2026-03-03
**Author:** Lead AI Engineer (Author of LLMDOC Standard)

---

## 1. Project Overview & Strategic Positioning

**Project Name:** LUXE Store E-Commerce Platform
**Mission:** To build a premium, real-time e-commerce platform that achieves pixel-perfect fidelity from Canvas designs to a fully interactive, scalable production application.

**Core Value Proposition:**
*   **Canvas-to-Code Fidelity:** A deterministic rendering engine ensures zero visual drift from design specifications.
*   **Real-Time Commerce:** Live inventory, collaborative sessions, and instant multi-channel notifications.
*   **Enterprise Scalability:** Pentagon 2.0 architecture designed for 10K+ concurrent users with sub-100ms latency.
*   **Multi-Channel Engagement:** Unified customer experience across web, mobile, and messaging platforms (Telegram/Discord).

**Architectural Mandate:** This project strictly adheres to the **Pentagon 2.0 Architecture**, a five-tier model ensuring clean separation of concerns, independent scalability, and robust error handling. All development must respect the defined canonical structure.

## 2. Canonical Project Structure & Pentagon Mapping

The project is organized as a monorepo using pnpm workspaces. The following structure is **MANDATORY** and maps directly to the Pentagon tiers.

```
luxe-store-monorepo/
├── apps/
│   └── luxe-store-frontend/          # [Pentagon L5: EndUser]
├── packages/
│   ├── @luxe-store/ui/               # Shared UI components (HeroUI, CanvasRenderer)
│   └── @luxe-store/shared/           # Shared types, utilities, constants
├── services/                         # [Pentagon L1-L4: Backend Services]
│   ├── api-gateway/                  # L1: Central Controller
│   ├── websocket-manager/            # L2: Transmission Network
│   ├── payment-service/              # L3: Substation
│   ├── notification-service/         # L3: Substation
│   ├── canvas-processor/             # L3: Substation
│   ├── audio-transcriber/            # L3: Substation
│   └── cron-scheduler/               # L4: Microgrid
├── .tiger/                           # Project Intelligence & Memory
│   ├── LLMDOC/
│   │   ├── INTERFACE_CONTRACTS.md
│   │   ├── DATA_SCHEMA.md
│   │   └── UI_ATOMIC_CATALOG.md
│   ├── PULSE.md                      # Project history & tactical decisions
│   ├── SKILLS_MAP.md                 # Directory of specialized implementation patterns
│   └── SOP/                          # Standard Operating Procedures
│       ├── solutions_fournies.md
│       └── erreurs_rencontrees.md
├── docker-compose.yml
├── package.json
├── pnpm-workspace.yaml
└── README.md
```

## 3. Core Development Standards (NUCLEUS RULES)

### 3.1 Architecture & Code
*   **Clean Architecture:** Dependencies flow inward. Core business logic is independent of frameworks, UI, and databases.
*   **Scalability (Pentagon):** Each tier (L1-L5) must be independently deployable and scalable.
*   **Design Patterns:** Use Singleton for service clients (DB, Redis), Factory for object creation (e.g., notification types), and Strategy for interchangeable algorithms (e.g., payment providers).
*   **Code Quality:** ES6+ syntax. JSDoc/TSDoc comments are required for all public functions and interfaces. **Zero TODOs allowed.** Errors must be handled gracefully with structured logging and user-friendly fallbacks.
*   **SOLID/DRY:** Strict adherence. Create reusable utilities in `@luxe-store/shared`.

### 3.2 Frontend (React/Vite)
*   **State Management:** Functional components with React Hooks (`useState`, `useEffect`, `useMemo`, `useCallback`). Global state via Zustand in `apps/luxe-store-frontend`.
*   **Styling:** Tailwind CSS for utility-first, responsive design. **HeroUI Rules:** **ALL** component imports must be from `'@heroui/react'`. Never use granular packages like `'@heroui/button'`. Use the curated color system (default, primary, secondary, success, warning, danger).
*   **Component Architecture:** Follow Atomic Design principles. Base components reside in `@luxe-store/ui`.
*   **Accessibility & SEO:** Implement ARIA attributes. Use semantic HTML. Ensure meta tags are managed for SEO.
*   **Canvas Fidelity (MANDATORY):** Implement `CanvasAutoStyler`/`CanvasRenderer` to achieve **pixel-perfect** rendering from JSON Canvas definitions.
    *   Map `styles` -> CSS with `position: absolute`, `box-sizing: border-box`.
    *   Bind `interactions` -> JS handlers (e.g., `window.open` for `openUrl`, `navigate` for routing).
*   **Interaction Logic:** Use the `InteractionProvider.tsx` (Context API) to expose interaction methods (`navigate`, `showNotification`, `updateCart`) to the entire component tree.

### 3.3 Backend (Node.js/TypeScript)
*   **Framework:** Use Express.js or Hono.js for lightweight, performant APIs.
*   **Structure:** Modular architecture with clear separation between routes, controllers, services, and data access layers.
*   **Middleware:** Implement centralized middleware for authentication, error handling, request validation, and logging.
*   **TypeScript:** Strict mode enabled (`"strict": true`). No `any` types. Use interfaces and types for all data structures.

### 3.4 Data & Persistence
*   **ORM:** Use Prisma (`dbEngine: "prisma"`) as the primary ORM for PostgreSQL.
*   **Caching:** Redis for session storage, rate limiting, and hot data caching.
*   **File Storage:** Cloudflare R2 / S3 for product media.
*   **Schema:** All data models must be defined in Prisma schema and reflected in `.tiger/LLMDOC/DATA_SCHEMA.md`.

## 4. Key Implementation Patterns

### 4.1 Canvas Rendering Engine (`CanvasRenderer.tsx`)
Located in `@luxe-store/ui`, this component is the cornerstone of visual fidelity.
```tsx
// Example Core Logic
const CanvasRenderer: React.FC<{ spec: CanvasSpec }> = ({ spec }) => {
  const { triggerInteraction } = useInteraction(); // From InteractionProvider

  const style = {
    position: 'absolute',
    ...spec.styles, // Direct mapping from Canvas JSON
    boxSizing: 'border-box',
  };

  const handleClick = () => {
    const interaction = spec.interactions.find(i => i.trigger === 'onClick');
    if (interaction) {
      triggerInteraction(interaction.binding, interaction.target, interaction.payload);
    }
  };

  // Dynamically render component type based on spec.type
  const Component = componentMap[spec.type] || 'div';
  
  return <Component style={style} onClick={handleClick} {...spec.props} />;
};
```

### 4.2 Interaction Provider (`InteractionProvider.tsx`)
Located in `apps/luxe-store-frontend`, this context provides global interaction methods.
```tsx
// Example Context Value
const InteractionContext = createContext<InteractionContextType>({
  navigate: (path: string) => { /* router implementation */ },
  openUrl: (url: string) => window.open(url, '_blank'),
  showNotification: (message: string, type: 'success' | 'error') => { /* toast */ },
  updateStore: (key: string, value: any) => { /* Zustand action */ },
});
```

### 4.3 Service Communication (Pentagon L1-L4)
*   **L1 -> L2:** API Gateway (`api-gateway`) authenticates request and publishes events to `EventBus` for real-time features.
*   **L3 -> L4:** Business services (`payment-service`) write to PostgreSQL via Prisma and cache results in Redis.
*   **Cross-Service:** Use the shared `EventBus` (Redis Pub/Sub) for decoupled communication (e.g., `ORDER_PAID` event triggers `notification-service`).

## 5. Operational Protocols (Nexus Protocol)

### 5.1 SOP Management
All developers must consult and update the Standard Operating Procedures:
*   **`/.tiger/SOP/solutions_fournies.md`:** Document repeatable solutions and patterns (e.g., "Implementing a new webhook handler").
*   **`/.tiger/SOP/erreurs_rencontrees.md`:** Log errors, their root cause, and the resolution. **This is mandatory for incident resolution and knowledge sharing.**

### 5.2 Skills Integration
For specialized tasks (e.g., configuring BullMQ for cron jobs, implementing CRDT for collaboration), refer to `/.tiger/SKILLS_MAP.md` which indexes proven implementation patterns.

### 5.3 Project Memory
The `/.tiger/PULSE.md` file contains the project's tactical history—key decisions, experiment results, and rationale. Always review before making significant architectural changes.

## 6. Development Workflow & Quality Gates

1.  **Setup:** `pnpm install` at root. Develop within the specific app/service directory.
2.  **Build:** Each service and app must have its own build script. Root `package.json` contains aggregate scripts.
3.  **Test:** Unit tests for business logic (L3). Integration tests for API endpoints (L1). E2E tests for critical user journeys (L5).
4.  **Run Locally:** `docker-compose up` to spin up dependent services (PostgreSQL, Redis). Run apps/services in development mode.
5.  **Commit:** Changes must reference the Pentagon tier affected (e.g., `[L5][FEAT]: Add product quick-view via Canvas interaction`).
6.  **Deploy:** Each Pentagon tier should have independent CI/CD pipelines, allowing for granular rollouts.

---
**Document Status:** Active | **Governance:** This LLMDOC is the single source of truth for all technical decisions and standards. All deviations require approval and an update to this document and the relevant SOP.