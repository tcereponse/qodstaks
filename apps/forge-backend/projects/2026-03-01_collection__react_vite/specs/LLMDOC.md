# LLMDOC - Technical Context & Development Standards
**Project:** LUXE Store E-Commerce Platform | **Stack:** React/Vite, Node.js, TypeScript | **Date:** 2026-03-01
**Author:** Lead AI Engineer | **Status:** Active Development

---

## 1. ARCHITECTURAL MANDATES & PROJECT NEXUS

### 1.1 Canonical Structure Adherence
This project strictly follows the Pentagon 2.0 architecture as defined in the blueprint. All code, file paths, and service boundaries must respect the following monorepo structure:
```
collection/
├── apps/
│   ├── web/                    # Level 5: EndUser (Customer-facing React App)
│   └── admin-dashboard/        # Level 5: EndUser (Admin React App)
├── packages/
│   ├── ui/                     # Shared HeroUI component library
│   ├── canvas-engine/          # Core Canvas JSON parser & renderer
│   ├── shared-types/           # TypeScript interfaces & API contracts
│   └── widget-sdk/             # Embeddable product widget SDK
├── services/                   # Backend services (Levels 1-4)
│   ├── central-controller/     # Level 1: Gateway, Auth, Routing
│   ├── transmission-network/   # Level 2: WebSockets, Events
│   ├── substation/             # Level 3: Business Logic, Payments
│   └── industrial-supply/      # Level 4: Data, Storage, Cache
└── .tiger/                    # Project Intelligence & SOP
```

### 1.2 Pentagon Level Responsibilities & Tech Stack
| Level | Service | Primary Tech | Responsibility | Scalability Unit |
|-------|---------|--------------|----------------|------------------|
| 1 | `central-controller` | Hono, Redis, Cloudflare Workers | API Gateway, Auth, Rate Limiting | Per Region |
| 2 | `transmission-network` | Socket.IO, RabbitMQ, Redis | Real-time Events, Notifications | Per 10k Concurrent Users |
| 3 | `substation` | Node.js, Stripe, Whisper.js | Business Logic, Payments, Media | Per Feature Module |
| 4 | `industrial-supply` | PostgreSQL (Drizzle), R2, MeiliSearch | Data Persistence, Search, Cache | Per Database Shard |
| 5 | `apps/web`, `apps/admin-dashboard` | React 18, Vite, HeroUI, Zustand | UI Rendering, State, Interactions | Per Application |

### 1.3 Zero-TODO & Error-First Policy
- **No `// TODO` comments allowed.** All tasks must be captured in `.tiger/PULSE.md` with owner and deadline.
- **Errors are first-class citizens.** Every function/method must implement structured error handling using the `Result<T, E>` pattern or explicit `try/catch` with typed errors.
- **All external API calls** must include timeout, retry logic, and circuit breaker patterns.
- **Validation is mandatory** at all service boundaries (API inputs, WebSocket messages, DB writes).

---

## 2. OPERATIONAL RULES & DEVELOPMENT STANDARDS

### 2.1 Code Quality & Patterns
- **TypeScript Strict Mode:** Always enabled. No `any` types. Use `unknown` with type guards.
- **SOLID/DRY:** Single responsibility per module. Shared logic goes in `packages/`.
- **Design Patterns:**
  - **Singleton:** For service clients (DB, Redis, Stripe) managed via dependency injection.
  - **Factory:** For creating Canvas component renderers and payment processor instances.
  - **Strategy:** For interchangeable algorithms (e.g., image optimization, notification delivery).
- **Performance:** Use `useMemo`, `useCallback`, React.memo() to prevent unnecessary re-renders. Lazy load routes and heavy components.

### 2.2 Frontend & Canvas-Specific Mandates
1.  **Canvas Fidelity is Non-Negotiable:** The `CanvasRenderer` must translate JSON styles to pixel-perfect CSS.
    - All positioning uses `position: absolute` with `box-sizing: border-box`.
    - `z-index` values are preserved.
    - Backdrop filters and complex gradients are implemented using CSS or a polyfill.
2.  **Interaction Binding Engine:** The `InteractionEngine` in `packages/canvas-engine` must handle all triggers (`onClick`, `onMount`, etc.) and bindings (`navigate`, `updateStore`, etc.).
    - `openUrl` binding must use `window.open(url, '_blank')`.
    - `navigate` binding must use the project's router (React Router).
    - `updateStore` binding must dispatch to the correct Zustand store slice.
3.  **Component Architecture:** Follow Atomic Design within `apps/*/src/components/`.
    - `atoms/`: Basic UI elements (Button, Input from HeroUI).
    - `molecules/`: Composed elements (ProductCard, SearchBar).
    - `organisms/`: Complex sections (ProductGrid, CheckoutForm).
    - `templates/`: Page layouts.
    - `canvas/`: Canvas-specific renderers and hooks.
4.  **State Management:** Global state via Zustand in `apps/*/src/store/`. Local UI state via React `useState`. Server state via TanStack Query (if implemented).

### 2.3 Backend & API Standards
1.  **API Design:** RESTful principles for CRUD, RPC-style for actions. All responses follow the `APIResponse<T>` contract.
2.  **Validation:** Use Zod for runtime validation of all incoming requests in `central-controller`.
3.  **Authentication:** JWT-based auth managed by `central-controller`. RBAC implemented in `substation` business logic.
4.  **Logging:** Structured JSON logging using Pino. Include `requestId`, `userId`, `service`, and `level`.
5.  **Database:** Use Drizzle ORM for type-safe queries. All raw SQL must be parameterized to prevent injection.

### 2.4 Shared Packages & SDKs
- **`packages/shared-types`:** Contains all shared TypeScript interfaces (API contracts, DB models, Canvas spec). Must not have dependencies.
- **`packages/ui`:** Contains wrapped HeroUI components with project-specific styling and behavior. Uses Tailwind CSS.
- **`packages/canvas-engine`:** The core library for parsing Canvas JSON and converting it to React components + interactions. Must be framework-agnostic core with React bindings.
- **`packages/widget-sdk`:** A standalone, embeddable script for third-party sites. Must be vanilla ES6 modules, following the **Vanilla-Web Mandate** (`type="module"`, single entry point).

---

## 3. NEXUS PROTOCOL - SOP MANAGEMENT

### 3.1 `/SOP/solutions_fournies` (Established Solutions)
**SOP-001: Canvas Rendering Pipeline**
1.  **Input:** Canvas JSON payload from DB or API.
2.  **Process:** `CanvasEngine.parse()` validates schema, then `CanvasRenderer.render()` maps to component tree.
3.  **Output:** React component tree with inline styles and attached interaction handlers.
4.  **Location:** `packages/canvas-engine/src/renderer/`
5.  **Error Handling:** Invalid JSON throws `CanvasValidationError`. Missing component type throws `ComponentNotImplementedError`.

**SOP-002: Payment Processing Flow**
1.  **Trigger:** Checkout submission from `apps/web`.
2.  **Route:** `central-controller` → `substation/payments` service.
3.  **Process:** Create Stripe PaymentIntent, apply business rules (coupons, inventory hold).
4.  **Completion:** Webhook from Stripe updates order status via `transmission-network` event.
5.  **Location:** `services/substation/src/features/payments/`

### 3.2 `/SOP/erreurs_rencontrees` (Errors Encountered & Resolutions)
*This section is updated during development. Initial common patterns:*
- **Error:** "Canvas interaction `openModal` not found."
  - **Cause:** Modal component not registered in the `InteractionEngine` map.
  - **Fix:** Ensure all modal types are defined in `packages/canvas-engine/src/bindings/modalBindings.ts`.
- **Error:** "Database connection pool exhausted."
  - **Cause:** Missing connection pooling or leak.
  - **Fix:** Configure Drizzle with `{ max: 20 }` pool size in `packages/shared-types/src/DatabaseClient.ts`. Add connection health checks.

---

## 4. SKILLS INTEGRATION & TASK DELEGATION

Refer to `.tiger/SKILLS_MAP.md` for assigning specialized work:
- **Canvas/UI Complexities:** Assign to resources skilled in `framer-motion`, CSS Grid/Flexbox, and interaction design.
- **Backend/Data Flow:** Assign to resources skilled in distributed systems, PostgreSQL optimization, and event-driven architecture.
- **DevOps/Performance:** Assign to resources skilled in Vite/Rollup configuration, bundle analysis, and Cloudflare Workers.

**Example Task Delegation:**
> "Implement the product search with MeiliSearch. Use the `SearchEngine` client from `packages/shared-types`. Follow the error-handling pattern from SOP-001. Assign to backend-specialized resource per SKILLS_MAP."

---

## 5. PROJECT MEMORY & CONTEXT

### 5.1 Key Decisions (From `.tiger/PULSE.md`)
- **2026-02-28:** Chose Hono over Express for `central-controller` due to edge-runtime compatibility and superior TypeScript support.
- **2026-02-27:** Selected Drizzle ORM over Prisma for simpler schema control and better performance in serverless environments.
- **2026-02-26:** Adopted Pentagon 2.0 architecture to enforce clear separation between UI, business logic, and data layers, enabling independent scaling.

### 5.2 Environment & Configuration
- **Build Tool:** Vite 5 for frontend apps. `tsup` for packaging shared libraries.
- **Package Manager:** PNPM with workspace configuration (`pnpm-workspace.yaml`).
- **Styling:** Tailwind CSS with `@heroui/react` component library.
- **Local Development:** `docker-compose.yml` at root spins up PostgreSQL, Redis, and MeiliSearch.

---

## 6. COORDINATE & RENDERING INSTRUCTIONS

### 6.1 For UI/View Development
When creating a new view (e.g., Product Detail Page):
1.  **Source:** The primary UI definition should originate from a Canvas JSON spec stored in the DB.
2.  **Render:** Use the `CanvasRenderer` component from `packages/ui` which internally uses the `canvas-engine`.
3.  **Data Fetching:** The page component (`ProductDetailPage.tsx`) fetches the Canvas JSON and product data in parallel using `Promise.all()` or TanStack Query.
4.  **Composition:** The Canvas-rendered UI can be wrapped with additional, hard-coded components (e.g., a persistent cart sidebar) by composing them in the page layout.

### 6.2 For Backend Service Development
When adding a new API endpoint (e.g., `POST /api/wishlist`):
1.  **Location:** Implement business logic in `services/substation/src/features/wishlist/`.
2.  **Route:** Define the HTTP route in `services/central-controller/src/routes/wishlist.ts`. This route should validate input and call the `substation` service via an internal client or message queue.
3.  **Contract:** Update the request/response types in `packages/shared-types/src/api/wishlist.ts`.
4.  **Frontend Integration:** Update the corresponding query/mutation hook in `apps/web/src/hooks/useWishlist.ts`.

**This LLMDOC serves as the single source of truth for all architectural and development decisions. All contributors must align their work with these standards.**