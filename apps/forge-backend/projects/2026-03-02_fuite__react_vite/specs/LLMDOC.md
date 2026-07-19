# LLMDOC - Technical Context & Development Standards
**Project:** fuite | **Stack:** react_vite | **Date:** 2026-03-02
**Author:** Lead AI Engineer (LLMDOC Standard)

---

## 1. Executive Summary

This document defines the technical architecture, development standards, and operational protocols for the **LUXE Store E-Commerce Platform**. The project's core mission is to deliver a premium "Canvas-to-Code" platform that achieves **pixel-perfect fidelity** in converting visual design specifications (Canvas JSON) into a fully functional, production-ready React application. The architecture is built upon the **Pentagon 5-Level Scalability Model**, ensuring a clean separation of concerns, enterprise-grade scalability, and maintainability.

## 2. Architectural Mandates & Canonical Structure

### 2.1. Pentagon 5-Level Architecture
All development must strictly adhere to the following layered architecture. Code organization must map directly to these levels and the canonical project structure.

| Level | Name | Responsibility | Physical Location (Monorepo) |
| :--- | :--- | :--- | :--- |
| **1** | Central Controller | Global orchestration, API Gateway, Auth, Rate Limiting | `/apps/gateway` |
| **2** | Transmission Network | Real-time communication, Event Bus, Notifications | `/services/*` (e.g., `notification-service`) |
| **3** | Substation | Core Business Logic & Domain Services | `/packages/*` (e.g., `canvas-engine`, `shared-utils`) |
| **4** | Microgrid | Data Persistence, Cache, Storage | `/services/*` (Prisma schemas in root, clients in services) |
| **5** | EndUser | Frontend UI, Client State, Interactions | `/apps/luxe-store-web`, `/apps/luxe-store-admin` |

### 2.2. Monorepo Enforcement
The project is a **strict monorepo** managed by `pnpm`. The following structure is canonical and must not be altered without architectural review.

```
/
├── apps/
│   ├── luxe-store-web/          # Customer-facing e-commerce app (Level 5)
│   └── luxe-store-admin/        # Administrative dashboard (Level 5)
├── packages/                     # Shared libraries & business logic (Level 3)
│   ├── canvas-engine/           # Core Canvas JSON parsing & rendering logic
│   ├── ui-kit/                  # Reusable HeroUI component library
│   ├── shared-utils/            # Common utilities, formatters, validators
│   └── widget-sdk/              # System for embeddable components
├── services/                     # Backend services & data layer (Level 1,2,4)
│   ├── gateway/                 # Central API Gateway & Auth (Level 1)
│   ├── notification-service/    # Push, Email, Telegram (Level 2)
│   ├── payment-service/         # Stripe integration (Level 3 logic)
│   ├── media-service/          # File uploads, R2/S3, transcription (Level 4)
│   └── canvas-service/         # Canvas processing backend (Level 3)
├── prisma/                      # Shared database schema & migrations
├── docker-compose.yml
├── package.json
├── pnpm-workspace.yaml
└── .env.example
```

## 3. Core Technical Standards (NUCLEUS)

### 3.1. Frontend (React + Vite)
*   **Framework:** React 18+ with Vite 5. Use Functional Components and Hooks exclusively.
*   **UI Library:** **MANDATORY:** Use `@heroui/react` for all component imports. **NEVER** import from individual packages like `@heroui/button`.
*   **State Management:** Zustand for global state. React Context (`InteractionProvider`) for interaction logic propagation.
*   **Styling:** Tailwind CSS with `box-sizing: border-box` as default. Ensure responsive design.
*   **Canvas Rendering (CRITICAL):** Every project must implement a `CanvasAutoStyler` (React) to achieve pixel-perfect fidelity.
    *   Map Canvas JSON `styles` directly to inline CSS with `position: absolute`.
    *   Automatically bind interaction triggers (`onClick`, `openUrl`, `navigate`) to the `InteractionProvider`.
    *   Components must be rendered with exact dimensions, z-index, and backdrop filters as defined.
*   **Code Quality:** ES6+ syntax, proper JSDoc/TSDoc comments, PropTypes or TypeScript interfaces. Follow DRY and SOLID principles.

### 3.2. Backend (Node.js + Express)
*   **Structure:** Modular Express.js servers within each `/service`.
*   **Error Handling:** Implement a centralized error-handling middleware. All errors must be caught, logged, and returned in a consistent JSON format.
*   **Authentication:** Custom JWT-based auth strategy, validated at the Gateway (Level 1).
*   **Logging:** Structured JSON logging for all services.

### 3.3. TypeScript
*   **Strictness:** `strict: true` in all `tsconfig.json` files.
*   **Typing:** Avoid `any`. Use interfaces for data models and types for unions/utilities.
*   **Generics:** Implement generics for reusable utilities (e.g., API response wrappers).

### 3.4. Database
*   **ORM:** Prisma. The single source of truth for schema is in `/prisma/schema.prisma`.
*   **Migrations:** Use `prisma migrate dev`. Never modify the database manually.

## 4. Operational Rules & Protocols

### 4.1. Zero-TODO Policy
*   **No `// TODO` comments are allowed in committed code.** All tasks must be captured in the project's issue tracker (e.g., GitHub Issues) or the `/SOP/solutions_fournies.md` log if they represent a resolved workaround.

### 4.2. Error Handling as First-Class Citizen
*   All asynchronous operations must have `try/catch` blocks or equivalent error boundaries.
*   Frontend: Implement React Error Boundaries for component-level errors.
*   Backend: Unhandled promise rejections and exceptions must crash the service (to be restarted by process manager), but only after logging the error.

### 4.3. Nexus Protocol (SOP Management)
*   **`/SOP/solutions_fournies.md`**: Log all non-trivial solutions, architectural decisions, and workarounds implemented during development.
*   **`/SOP/erreurs_rencontrees.md`**: Document all significant errors, bugs, and their root cause + resolution.
*   **MANDATORY:** These SOP files must be updated at the completion of every major feature or sprint.

### 4.4. Skills Integration
*   For specialized tasks (e.g., complex WebSocket handling, advanced Stripe workflows), consult the `/skills/` directory and the `.tiger/SKILLS_MAP.md` file to ensure the correct implementation pattern is followed.

### 4.5. Project Memory
*   The `.tiger/PULSE.md` file contains the tactical decision log and project history. Review it before making significant changes to understand context.

## 5. Key Implementation Patterns

### 5.1. CanvasAutoStyler / Renderer (MANDATORY)
A React component/utility that must be present in both `luxe-store-web` and `luxe-store-admin`.

**Location:** `/apps/[app-name]/src/engine/CanvasRenderer.tsx`

**Responsibilities:**
1.  Accept a Canvas node JSON object as a prop.
2.  Apply styles directly to a wrapper `div`:
    ```css
    position: absolute;
    left: Xpx; top: Ypx; width: Wpx; height: Hpx;
    z-index: Z;
    /* Map all other Canvas styles (backgroundColor, borderRadius, etc.) */
    ```
3.  Inject children components based on the node's `type` (e.g., `Text`, `Rectangle`, `Instance` of a HeroUI component).
4.  Bind interaction events (`onClick`, `onMouseOver`) to functions provided by the `InteractionProvider`.

### 5.2. InteractionProvider (Context Provider Pattern)
**Location:** `/apps/[app-name]/src/engine/bindings/InteractionProvider.tsx`

**Purpose:** Provides a global context with methods (`handleOpenUrl`, `handleNavigate`, `handleUpdateStore`) that map Canvas interaction definitions to real application behavior.

**Usage:** Wrap the main `App` component with this provider. The `CanvasRenderer` consumes this context to make interactive elements functional.

### 5.3. HeroUI Theming & Consistency
*   A theme configuration must be defined in a central file (e.g., `src/theme.ts`).
*   Use the curated color palette: `default`, `primary`, `secondary`, `success`, `warning`, `danger`.
*   Ensure all interactive elements (buttons, links) have consistent focus states and are accessible (ARIA labels).

## 6. Development Workflow

1.  **Setup:** Run `pnpm install` at the monorepo root.
2.  **Environment:** Copy `.env.example` to `.env` and configure services.
3.  **Database:** Run `docker-compose up -d` for dependent services (DB, Redis). Then `pnpm -F db prisma migrate dev`.
4.  **Development:** Run services in parallel: `pnpm --parallel dev`.
5.  **Build:** `pnpm --parallel build`.
6.  **Testing:** **// Placeholder for test command.**

## 7. Quality Gates

*   **Pre-commit:** ESLint and TypeScript compilation must pass.
*   **Pre-push:** All unit tests must pass.
*   **Build:** The Vite build must succeed without warnings for all apps.
*   **Architectural Review:** Any deviation from the Pentagon model or canonical structure requires review.

---
*This LLMDOC serves as the single source of truth for the fuite project. All contributors must adhere to its standards.*