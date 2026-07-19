# LLMDOC - Technical Context & Development Standards

## 1. Project Identity & Strategic Context

**Project Name:** audit_nuclear_test
**Repository Type:** Turborepo Monorepo
**Core Mission:** To build a multi-tenant SaaS platform for real-time nuclear audit and surveillance, integrating advanced AI, big data analytics, and collaborative interfaces.
**Architectural Mandate:** Pentagon 5-Level Scalability Model

## 2. Canonical Structure & Path Mapping

The project structure is non-negotiable and must be adhered to for all file creation, import resolution, and architectural decisions.

### Root Workspace (`/`)
- **`package.json`**: Root package manager configuration and global scripts.
- **`pnpm-workspace.yaml`**: Defines the monorepo workspace structure (`apps/*`, `packages/*`).

### Applications (`/apps`)
- **`/apps/web`**: Next.js 14 frontend application (Gateway Layer - Level 1).
    - Uses App Router, Server Components, and Tailwind CSS.
    - Houses authentication flows, user/admin dashboards, and webhook endpoints.
- **`/apps/api`**: NestJS backend application (Logic & Transmission Layers - Levels 2 & 3).
    - Modular structure containing auth, billing, AI agent, events, and cron services.

### Shared Packages (`/packages`)
- **`/packages/database`**: Prisma ORM schema, client, and migrations (Data Layer - Level 4).
- **`/packages/shared`**: Shared TypeScript types, Zod schemas, configuration, and utilities (State Layer - Level 5).
- **`/packages/widget-sdk`**: React component library and hooks for external integration (State Layer - Level 5).
- **`/packages/vector-db`** *(Planned)*: Client and services for vector database operations (Data Layer - Level 4).

## 3. Core Technical Stack & Dependencies

### Frontend (Level 1: Central)
- **Framework:** Next.js 14 (App Router)
- **Styling:** Tailwind CSS, Shadcn/ui
- **State Management:** Zustand (client), TanStack Query (server-state)
- **Real-time:** Socket.io-client

### Backend (Level 2 & 3: Transmission & Substation)
- **Framework:** NestJS
- **API:** REST, GraphQL (optional), WebSocket (Socket.io)
- **Authentication:** Passport.js (OAuth2: Google, GitHub, Microsoft)
- **Payments:** Stripe SDK
- **AI/ML:** LangChain, OpenAI APIs (GPT, Whisper, Embeddings)
- **Queues/Jobs:** BullMQ (Redis)
- **Storage:** AWS SDK v3 (for R2/S3)
- **Notifications:** Resend (Email), Telegraf (Telegram), Discord.js

### Data & State (Level 4 & 5: Microgrid & EndUser)
- **Primary DB:** PostgreSQL
- **ORM:** Prisma
- **Cache/Session:** Redis
- **Vector DB:** Pinecone
- **Validation:** Zod
- **Language:** TypeScript (Strict Mode)

## 4. Architectural Principles & Implementation Rules

### Pentagon Model Compliance
All code must be placed within the defined canonical structure. Cross-layer communication follows strict protocols:
1.  **Level 1 (Web)** communicates with **Level 3 (API)** via secure HTTP/WebSocket calls.
2.  **Level 3 (API Logic)** interacts with **Level 4 (Database/Vector)** via internal package imports (`@audit-nuclear-test/database`).
3.  **Level 5 (Shared)** is consumed by all other layers for types, config, and utilities.
4.  **Level 2 (Events)** is triggered by logic in Level 3 and publishes to Level 1 and external services.

### Code Quality & "Zero Todo" Policy
- **No `// TODO:` or `// FIXME:` comments are permitted.** Unfinished logic must be implemented, logged as a known limitation, or the feature scope must be adjusted.
- **Error Handling is First-Class:** All async operations, external API calls, and database queries must be wrapped in try-catch blocks. Use the centralized error handler from `@audit-nuclear-test/shared`.
- **SOLID/DRY:** Services should have single responsibilities. Common logic must be abstracted into utilities within the `shared` package.
- **TypeScript Strictness:** The `strict` flag is enabled. The use of `any` is prohibited. Prefer `unknown` with type guards.

### State Management & Data Flow
- **Server State (TanStack Query):** Used for data fetched from the API (e.g., audit lists, user profiles). Cache and invalidation strategies must be defined.
- **Client State (Zustand):** Used for UI state that is not persisted to the backend (e.g., sidebar collapse, form drafts).
- **Real-time State (Socket.io):** For live monitoring and notifications. Connection lifecycle must be managed via the custom hook `useWebSocket` from the widget-sdk.

### Security & Multi-tenancy
- **Tenant Isolation:** All database queries **must** include a `tenantId` filter. This is enforced by a global Prisma middleware in the `database` package.
- **Authentication:** Use the NestJS Guards (`AuthGuard`) derived from Passport strategies. The JWT/tenant context must be available in all protected request handlers.
- **Authorization:** Implement Role-Based Access Control (RBAC) checks at the service or controller level using custom decorators (e.g., `@Roles('admin', 'auditor')`).

### Performance & Scalability
- **Database:** Use Prisma's `select` and `include` judiciously to avoid over-fetching. Implement pagination for all list endpoints.
- **Cache:** Use Redis via BullMQ for queue jobs and for caching frequent, expensive queries (e.g., regulatory document lists).
- **Frontend:** Implement React `memo`, `useMemo`, and `useCallback` for expensive component re-renders. Use Next.js dynamic imports for heavy components.

## 5. Development Workflow & Standards

### Environment Variables
All environment configuration is validated at startup using Zod schemas defined in `packages/shared/src/config/env.schema.ts`. Each app (`web`, `api`) must load and validate its required variables.

### API Design (NestJS)
- **Controllers:** Handle HTTP requests/responses, validation (using DTOs with Zod), and route definition.
- **Services:** Contain business logic. They are injectable and can use other services or the database client.
- **Modules:** Group related controllers, services, and providers. They define the application's dependency graph.

### Frontend Design (Next.js)
- **App Router:** Use for all new pages. Leverage Server Components for data fetching and static rendering where possible.
- **Components:** Follow Atomic Design principles. Base UI components are from Shadcn/ui. Business logic components reside in `apps/web/src/components/`.
- **Styling:** Use Tailwind CSS utility classes. For complex components, use `clsx` or `tailwind-merge` for conditional classes.

### Database Management (Prisma)
- **Schema:** Defined in `packages/database/prisma/schema.prisma`. Changes require a migration.
- **Migrations:** Use `prisma migrate dev` for development. All migrations must be committed to source control.
- **Client:** Generated and exported from `packages/database/src/index.ts`. Always use this client to ensure middleware is applied.

## 6. SOP & Project Memory Integration

### /SOP/solutions_fournies
This section documents recurring solutions and patterns established during the project.
- **Multi-tenant Data Filtering:** Implemented via a global Prisma middleware that injects `where: { tenantId }` into all model queries for the request's tenant.
- **Centralized Error Factory:** Created in `shared` package to ensure consistent error structure (code, message, HTTP status) across the API.
- **Realtime Connection Factory:** Abstracted Socket.io client setup and event typing into `useWebSocket` hook for consistent use in frontend and widget-sdk.

### /SOP/erreurs_rencontrees
This section logs common pitfalls and their resolutions.
- **Circular Dependency:** Occurred when `shared` types imported from `database` package, which also imported `shared` for utilities. **Resolution:** Moved Prisma-generated types (`Prisma.*`) directly into `database` package exports. `shared` only contains business-level TypeScript interfaces.
- **WebSocket Handshake Failures:** In development, due to CORS and port differences between Next.js dev server and NestJS server. **Resolution:** Configured Socket.io gateway in NestJS with explicit CORS origins and configured the Next.js `next.config.js` to rewrite API calls.
- **Prisma Client in Serverless:** Cold starts in serverless environments (e.g., Vercel) were slow. **Resolution:** Implemented a singleton pattern for the Prisma client and added connection pooling hints.

### Project Memory (.tiger/PULSE.md)
For tactical decisions, historical context, and rationale behind specific implementations (e.g., choice of Pinecone over pgvector, specific Stripe pricing model), always consult the `.tiger/PULSE.md` file.

### Skills Integration (.tiger/SKILLS_MAP.md)
When implementing specialized tasks (e.g., advanced RAG chunking strategies, Stripe subscription metering, real-time audio streaming), refer to the `.tiger/SKILLS_MAP.md` to identify documented procedures or experts within the codebase.

## 7. Deployment & Environment Coordination

### Build & Development
- **Root Commands:** Use `pnpm` from the root for all operations (`pnpm dev`, `pnpm build`, `pnpm lint`).
- **Turborepo:** Pipelines are defined in `turbo.json` for efficient, cached builds across apps and packages.

### Environment-Specific Configuration
- **UI/Views:** Components must be environment-aware. Use the `NEXT_PUBLIC_APP_ENV` variable to conditionally render features (e.g., debug panels, beta features).
- **API Endpoints:** The web app must use the `NEXT_PUBLIC_API_URL` variable to target the correct backend (local, staging, production).

### Key Scripts
- `pnpm dev`: Starts all apps (`web`, `api`) in development mode.
- `pnpm build`: Builds all apps and packages for production.
- `pnpm db:generate`: Generates the Prisma client.
- `pnpm db:migrate:deploy`: Applies pending migrations to the database.
- `pnpm lint`: Runs ESLint on the entire codebase.

---
*This LLMDOC serves as the single source of truth for the `audit_nuclear_test` project's technical standards and development practices. All contributors must align their work with these guidelines.*