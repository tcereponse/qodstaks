# LLMDOC - Technical Context & Development Standards

## 1. Project Context & Architecture

**Project Name:** faitefois | LUXE Store E-commerce Platform
**Date:** 2026-03-01
**Stack:** React Vite (Frontend), Node.js Hono (Backend)

### 1.1. Canonical Structure Compliance
This project adheres to the defined monorepo-like structure with clear separation between the frontend application and backend service.
- **Frontend Application:** `luxe-store-frontend` (React Vite + HeroUI)
- **Backend Service:** `luxe-store-backend` (Node.js Hono + Drizzle ORM)
- **Root Configuration:** Docker, environment variables, and project documentation.

### 1.2. Pentagon Architecture 2.0 Implementation
The system is designed with five distinct abstraction layers, ensuring clean separation of concerns and scalability.

**Level 1: Central Controller (Gateway)**
- **Location:** `luxe-store-backend/src/Level1_CentralController/`
- **Purpose:** Serves as the single entry point for all API requests. Handles cross-cutting concerns: authentication, authorization, rate limiting, request logging, and initial error handling.
- **Key Modules:** `AuthGateway.ts`, `APIGateway.ts`, `RateLimiter.ts`, `ErrorHandler.ts`.

**Level 2: Transmission Network (Events)**
- **Location:** `luxe-store-backend/src/Level2_TransmissionNetwork/`
- **Purpose:** Manages asynchronous communication and real-time events. Decouples services and enables push notifications, webhooks, and background job processing.
- **Key Modules:** `EventBus.ts`, `NotificationHub.ts`, `WebSocketManager.ts`, `MessageQueue.ts`.

**Level 3: Substation (Business Logic)**
- **Location:** `luxe-store-backend/src/Level3_Substation/`
- **Purpose:** The core of the application. Contains all business rules, workflows, and service logic organized by domain features (e.g., auth, products, orders, payments).
- **Key Modules:** Feature-based services like `ProductService.ts`, `OrderService.ts`, `PaymentService.ts`, and the critical `CanvasProcessor.ts`.

**Level 4: Microgrid (Data/Persistence)**
- **Location:** `luxe-store-backend/src/Level4_Microgrid/`
- **Purpose:** Abstracts all data access and storage mechanisms. Provides a clean interface for the business logic to interact with databases, caches, and file storage.
- **Key Modules:** `DatabaseClient.ts` (Drizzle), `RedisCache.ts`, `R2Storage.ts`.

**Level 5: EndUser (Frontend)**
- **Location:** `luxe-store-frontend/src/`
- **Purpose:** The user interface layer. Built with React, it renders the pixel-perfect Canvas design, manages local state, and handles user interactions. It communicates with the backend via the Central Controller.
- **Key Directories:** `components/`, `app/` (routing & stores), `lib/` (Canvas renderer, API clients).

## 2. Development Standards & Conventions

### 2.1. Code Quality & Principles
- **DRY & SOLID:** Strictly enforced. Business logic is centralized in Level 3 services. Components are small, focused, and reusable.
- **Error Handling:** All synchronous and asynchronous errors must be caught and handled gracefully. Level 1 `ErrorHandler.ts` provides a centralized mechanism for API errors. Frontend errors are captured via React Error Boundaries and reported to monitoring services (e.g., Sentry).
- **Zero TODOs:** Code must be complete and production-ready. Incomplete features or known issues must be tracked in the project's issue tracker, not in code comments.
- **TypeScript:** Strict mode is mandatory. Use interfaces and types for all data structures. Avoid `any`. Generics should be used to create reusable utilities and components.

### 2.2. Frontend (React Vite) Standards
- **Component Architecture:** Follow Atomic Design principles. Components are located in `luxe-store-frontend/src/components/` with subdirectories for `atoms`, `molecules`, `organisms`, `templates`, and `pages`.
- **State Management:**
    - **Local State:** `useState`, `useReducer`.
    - **Global State:** Zustand stores in `src/app/store/` (e.g., `auth.store.ts`, `cart.store.ts`).
    - **Server State:** React Query (TanStack Query) for data fetching, caching, and synchronization.
- **Styling:** Tailwind CSS for utility-first styling. CSS Modules for component-scoped styles when necessary. Ensure full responsiveness.
- **Canvas Fidelity (MANDATORY):** A `CanvasAutoStyler` component/system must be implemented to translate JSON Canvas definitions into React components with pixel-perfect accuracy.
    - **Location:** `luxe-store-frontend/src/lib/canvas/`
    - **Responsibilities:**
        1. Parse Canvas JSON nodes.
        2. Map styles to inline CSS or Tailwind classes (absolute positioning, `z-index`, `box-sizing: border-box`).
        3. Bind interactions (e.g., `openUrl` -> `window.open`, `navigate` -> `react-router-dom` navigation).
        4. Handle backdrop filters and other advanced CSS properties.
- **Performance:** Use `React.memo`, `useMemo`, and `useCallback` appropriately to prevent unnecessary re-renders. Implement code-splitting via React.lazy and Vite's dynamic imports.

### 2.3. Backend (Node.js Hono) Standards
- **Framework:** Use Hono.js for its performance and modern API. Structure routes within their respective Level 3 feature services.
- **Modularity:** Each feature in `Level3_Substation/features/` is self-contained with its own service, validation schemas (using Zod), and types.
- **Validation:** All incoming request data must be validated using Zod schemas before reaching business logic.
- **Database:** Use Drizzle ORM for type-safe SQL queries. All database interactions are performed through the `DatabaseClient` in Level 4.
- **Security:** Implement OWASP Top 10 mitigations. Use parameterized queries (via Drizzle), sanitize inputs, enforce CORS policies in Level 1, and use Helmet.js for security headers.

### 2.4. API Design
- **RESTful Conventions:** Use standard HTTP methods and status codes. API routes are prefixed (e.g., `/api/v1/`).
- **Response Format:** Standardized JSON response envelope.
    ```json
    {
      "success": true,
      "data": { ... },
      "message": "Operation successful"
    }
    ```
- **Error Response:**
    ```json
    {
      "success": false,
      "error": {
        "code": "VALIDATION_ERROR",
        "message": "Invalid input provided.",
        "details": [ ... ]
      }
    }
    ```

### 2.5. Environment & Configuration
- **Environment Variables:** All configuration (database URLs, API keys, etc.) must be loaded from environment variables. Use `dotenv` in development. An `.env.example` file is provided at the root.
- **Docker:** The project is containerized. `docker-compose.yml` defines services for the backend, database (PostgreSQL), and cache (Redis). Ensure all services are correctly linked and networks are defined.

## 3. Operational Protocols

### 3.1. SOP Management
- **Location:** `.tiger/SOP/`
- **Purpose:** To document recurring solutions and encountered errors to accelerate future development and onboarding.
- **Procedure:**
    1. **On Problem Resolution:** Document the solution in `/SOP/solutions_fournies.md`.
    2. **On Error Encounter:** Document the error and its resolution in `/SOP/erreurs_rencontrees.md`.
    3. **Project Completion:** The SOP must be reviewed and updated with any final learnings.

### 3.2. Skills Integration
- **Location:** `/skills` directory and `.tiger/SKILLS_MAP.md`
- **Purpose:** To catalog and reference specialized knowledge, code snippets, and patterns relevant to this project's stack (e.g., Canvas rendering, Stripe integration, HeroUI component patterns).
- **Usage:** Before implementing a complex feature (e.g., the Canvas renderer), consult the SKILLS_MAP for existing patterns or utilities.

### 3.3. Project Memory
- **Location:** `.tiger/PULSE.md`
- **Purpose:** A living document tracking tactical decisions, architectural pivots, and key milestones. It serves as the project's narrative and justification log.
- **Usage:** Refer to PULSE.md to understand the "why" behind existing code and architectural choices.

## 4. Build, Test & Deployment

### 4.1. Development Workflow
1.  **Setup:** Run `docker-compose up -d` to start dependent services (DB, Redis).
2.  **Backend:** Navigate to `luxe-store-backend`, run `npm install` and `npm run dev`.
3.  **Frontend:** Navigate to `luxe-store-frontend`, run `npm install` and `npm run dev`.
4.  **Vite HMR** provides fast feedback for frontend changes, which is critical for Canvas design tweaks.

### 4.2. Testing Strategy
- **Unit Tests:** For Level 3 business logic and utility functions (Jest/Vitest).
- **Integration Tests:** For API endpoints, testing the integration between Level 1, 3, and 4.
- **Component Tests:** For React components, especially the Canvas renderer (React Testing Library).
- **E2E Tests:** Critical user journeys like checkout (Playwright/Cypress).

### 4.3. Deployment
- **Frontend:** Built with `npm run build` (Vite), output is static files deployable to Vercel, Netlify, or similar.
- **Backend:** Built into a Docker image. Deployable to Railway, Render, or any container orchestration platform.
- **CI/CD:** GitHub Actions workflows should be defined to run tests, build images, and deploy on push to main branches.

---
*This LLMDOC establishes the foundational context and standards for the LUXE Store project. All development must align with these directives to ensure consistency, quality, and adherence to the Pentagon architecture.*