# LLMDOC - Technical Context & Development Standards
**Project:** v8canvas_ | **Stack:** React Native (Monorepo) | **Date:** 2026-02-25
**Author:** Lead AI Engineer (LLMDOC Standard)
**Status:** ACTIVE DEVELOPMENT

---

## 1. ARCHITECTURAL OVERVIEW & MANDATES

### 1.1 Pentagon Scalability Model (5-Level Architecture)
This project strictly adheres to the Pentagon 2.0 architecture for enterprise-grade scalability and separation of concerns. All code must be organized within these five levels:

1.  **Level 1: Central Controller (Gateway)** - External request handling, routing, auth.
2.  **Level 2: Transmission Network (Events/Sockets)** - Real-time communication, pub/sub.
3.  **Level 3: Substation (Business Logic)** - Core services, parsers, processors.
4.  **Level 4: Microgrid (Data/Persistence)** - Databases, caches, file storage.
5.  **Level 5: EndUser (Frontend State)** - UI components, client state, hooks.

**Canonical Paths (MUST be used):**
- Apps: `/apps/admin-dashboard`, `/apps/mobile-app`
- Packages: `/packages/ui-components`, `/packages/canvas-parser`, `/packages/shared-types`, `/packages/sdk`
- Services: `/services/api-gateway`, `/services/websocket-server`, `/services/media-processor`, `/services/cron-manager`

### 1.2 Design Patterns & Principles
- **Clean Architecture:** Dependencies point inward. Business logic is independent of frameworks.
- **Singleton:** For global services (Redis client, WebSocket manager, Stripe SDK).
- **Factory:** For creating Canvas component instances and parsers.
- **Strategy:** For interchangeable algorithms (e.g., different style mappers, payment providers).
- **SOLID/DRY:** Non-negotiable. Refactor common logic into shared packages.

---

## 2. TECHNOLOGY STACK & CODING STANDARDS

### 2.1 TypeScript (Strict Enforcement)
- **`strict: true`** is mandatory in all `tsconfig.json` files.
- **No `any` types.** Use `unknown` with type guards if necessary.
- **Interfaces vs Types:** Use `interface` for object shapes that can be extended (e.g., API contracts). Use `type` for unions, intersections, and aliases.
- **Generics:** Must be used for reusable utilities (API clients, data fetchers, hooks).

**Example:**
```typescript
// GOOD: Generic API response handler
interface ApiResponse<T> {
  data: T;
  error?: string;
}

async function fetchData<T>(endpoint: string): Promise<ApiResponse<T>> {
  // Implementation
}

// BAD: Using 'any'
function processData(data: any): any { /* ... */ }
```

### 2.2 React Native / Expo (Frontend)
- **Functional Components & Hooks Only.**
- **State Management:** Global state via Zustand (in `/packages/shared-types` or app state). Local state via `useState`, `useReducer`.
- **Performance:** Memoize with `useMemo`/`useCallback`. Profile with React DevTools.
- **Navigation:** Expo Router for file-based routing.
- **UI Library:** NextUI components, styled via Tailwind CSS (`nativewind`).
- **Animations:** Framer Motion for complex interactions.

### 2.3 Node.js / Express (Backend Services)
- **Modular Structure:** Each service (`/services/*`) is a standalone Express app.
- **Middleware Chain:** Error handling, auth, validation, logging, and compression middleware must be explicitly configured.
- **Logging:** Structured JSON logging (Pino) for all services.
- **Error Handling:** Centralized error handler middleware returning consistent JSON error responses.

### 2.4 Canvas Rendering Mandate (Pixel-Perfect Fidelity)
**Core Requirement:** Every UI element defined in a Canvas JSON spec must render identically in React Native.

**Implementation Pattern (`CanvasAutoStyler`):**
1.  **Absolute Positioning:** Canvas `x`, `y`, `width`, `height` map directly to React Native's `StyleSheet.absoluteFill` or absolute positioning.
2.  **Style Mapping:** A `StyleMapper` (in `/packages/canvas-parser`) transforms Canvas styles (shadows, borders, filters) to React Native equivalents, using polyfills where needed (e.g., `react-native-drop-shadow` for `drop-shadow`).
3.  **Interaction Binding:** An `InteractionCompiler` parses the `interactions` dictionary and binds triggers (`onPress`, `onLongPress`) to actions (`Linking.openURL`, navigation, Zustand store updates).
4.  **Component Generation:** A `ComponentBuilder` factory creates the appropriate React Native/NextUI component (View, Text, CustomButton) based on the Canvas `type`.

**Example Hook (`useCanvasRenderer`):**
```typescript
// In /apps/mobile-app/hooks/useCanvasRenderer.ts
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { mapCanvasStyles, compileInteractions } from '@v8canvas/canvas-parser';

export function useCanvasRenderer(canvasSpec: CanvasSpec) {
  const mappedStyles = useMemo(() => 
    mapCanvasStyles(canvasSpec.styles), [canvasSpec.styles]
  );

  const eventHandlers = useMemo(() => 
    compileInteractions(canvasSpec.interactions), [canvasSpec.interactions]
  );

  const Component = useMemo(() => 
    buildComponent(canvasSpec.type, canvasSpec.props), [canvasSpec.type]
  );

  return { Component, mappedStyles, eventHandlers };
}
```

---

## 3. PROJECT STRUCTURE & DEVELOPMENT WORKFLOW

### 3.1 Monorepo Management (PNPM Workspaces)
- **Root Dependencies:** Development tooling (TypeScript, Jest, ESLint) only.
- **Package/App Dependencies:** Declared in their own `package.json`. Use workspace protocol (`"@v8canvas/ui-components": "workspace:*"`).
- **Scripts:** Root `package.json` contains scripts for building, testing, and launching all workspaces.

### 3.2 Shared Resources
- **`/packages/shared-types`:** Contains all central TypeScript interfaces, types, and API contracts (e.g., `CanvasSpec`, `Interaction`). All other packages and apps depend on this.
- **`/packages/sdk`:** Typed client for frontend apps to interact with backend services.
- **`/packages/ui-components`:** Reusable, styled React Native components following Atomic Design principles.

### 3.3 Database & Migrations
- **Primary DB:** PostgreSQL for all services.
- **ORM:** Drizzle ORM. Schemas are defined in `/services/*/src/db/schema.ts`.
- **Migrations:** Version-controlled in `/services/*/drizzle/migrations`. Use `drizzle-kit` for generation.
- **Mobile DB:** SQLite (via `expo-sqlite`) for local persistence, with schemas derived from shared types.

### 3.4 Real-time Communication
- **WebSocket Server:** A dedicated service (`/services/websocket-server`) using Socket.IO.
- **Events:** All real-time events (canvas updates, user presence) are typed and defined in `/packages/shared-types`.
- **State Sync:** The `LiveSyncEngine` (Level 2) propagates changes from the admin dashboard to all connected mobile app sessions in real-time.

---

## 4. ERROR HANDLING & OPERATIONAL PROTOCOLS

### 4.1 Zero-TODO Policy
- No `// TODO:` comments are allowed in committed code.
- Unfinished features must be tracked in the project management system (e.g., Linear). Use feature flags if partially implemented code must be merged.

### 4.2 Graceful Error Handling
**Frontend:**
- All `fetch`/API calls must be wrapped in try-catch.
- Use error boundaries for catastrophic component failures.
- Display user-friendly messages; log technical details to monitoring service.

**Backend:**
- All services must have an error-handling middleware as the final layer.
- Operational errors (404, invalid input) return 4xx with a clear message.
- Programmer errors (5xx) are logged with stack trace, and a generic message is returned to the client.

**Example:**
```typescript
// In a service's error middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error({ err, reqId: req.id }, 'Unhandled error');

  if (err instanceof ValidationError) {
    return res.status(400).json({ error: err.message });
  }

  // Don't leak internal details
  res.status(500).json({ error: 'Internal server error' });
});
```

### 4.3 Nexus Protocol (SOP Management)
All project learnings and solutions are documented in the `/SOP` directory to build institutional knowledge.
- **`/SOP/solutions_fournies.md`:** Document successful patterns, fixes, and implementations.
- **`/SOP/erreurs_rencontrees.md`:** Log errors, their root causes, and resolutions.

**MANDATORY:** Update these SOP files upon completing a significant task or resolving a major issue.

---

## 5. DEPLOYMENT & QUALITY ASSURANCE

### 5.1 Environment Configuration
- Use `.env.example` as a template for all required environment variables.
- Never commit `.env` files.
- Configuration is validated at service startup.

### 5.2 Testing Strategy
- **Unit Tests:** For all business logic in `/packages` and `/services` (Jest).
- **Integration Tests:** For API endpoints and database interactions.
- **Component Tests:** For React Native components (React Native Testing Library).
- **E2E Tests:** For critical user flows (Detox).

### 5.3 Build & Deployment
- **Docker:** Each service and app has a `Dockerfile`. Root `docker-compose.yml` orchestrates local development.
- **CI/CD:** Pipeline runs tests, builds Docker images, and deploys based on branch (main -> production, develop -> staging).

---

## 6. REFERENCES & CONTINUITY

- **`.tiger/SKILLS_MAP.md`:** Consult for assigning specialized tasks (AI/ML for media processing, DevOps for deployment).
- **`.tiger/PULSE.md`:** Contains the project's tactical decision log and historical context. Review before making significant architectural changes.
- **`/SOP/`:** Contains growing knowledge base. Check for existing solutions before implementing new ones.

---
*This LLMDOC is the single source of truth for the v8canvas_ project's technical direction and standards. All contributors must adhere to its mandates.*