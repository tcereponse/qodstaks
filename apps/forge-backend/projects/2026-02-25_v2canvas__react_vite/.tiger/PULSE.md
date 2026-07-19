# Project Tactical Log (PULSE.md)
**Project:** v2canvas-app (Standard Nuclear 2.0)  
**Tech Stack:** Next.js (React), Prisma, NextAuth, NextUI, Framer Motion, Zustand  
**Architecture:** Pentagon 2.0 (5-Level Scalability)  
**Lead:** Senior Lead Developer  
**Date:** Initial Entry  

---

## 1. Current Architectural Status

### **Decided & Locked**
- **Core Framework:** Next.js 14 (App Router) for SSR/SSG, API routes, and optimal React 18 integration.
- **UI/Component Library:** NextUI v2 + Tailwind CSS for design system consistency and glassmorphism support.
- **State Management:** Zustand for lightweight, scalable client-state (microgrid/store).
- **Data Layer:** Prisma ORM with PostgreSQL (primary), planning for Redis cache layer (microgrid/cache).
- **Authentication:** NextAuth.js (Auth.js) for flexible session and OAuth handling.
- **Motion/Interactions:** Framer Motion for declarative animations tied to canvas interaction dictionaries.
- **Architecture Pattern:** Pentagon 2.0 with clear separation into `gateway`, `transmission`, `substation`, `microgrid`, and `core` (implied) levels.
- **Codegen Approach:** Canvas JSON will be parsed into typed React component trees via a dedicated `canvas-parser` (gateway level).

### **Pending & Under Design**
- **Canvas Parser Specification:** Exact mapping schema from canvas tool (Figma/Playground) JSON to NextUI components needs finalization.
- **Event Bus Implementation:** Choice between a custom pub/sub (`EventEmitter`) or a lightweight library (e.g., `mitt`) for the `transmission/event-bus`.
- **WebSocket Solution:** Selection of library/implementation for real-time notifications (`transmission/websocket`). Considering `socket.io` or `ws` with a Next.js-compatible wrapper.
- **Admin Dashboard Scope:** Depth of analytics and real-time monitoring features in the Admin UI.
- **Testing Strategy:** Unit (Jest/Vitest) vs. Integration (Cypress/Playwright) mix and coverage targets.

---

## 2. Key Technical Decisions from Blueprint

| Decision | Justification | Pattern/Principle |
| :--- | :--- | :--- |
| **Pentagon 2.0 Architecture** | Enforces strict separation of concerns and scalability at five distinct levels (UI, events, business logic, data, core). Prevents logic spillage, e.g., business rules in UI components. | Clean Architecture, Layered Pattern |
| **NextUI + Tailwind** | Provides a consistent, themable component library that aligns with modern design trends (glassmorphism). Tailwind allows pixel-perfect styling matching canvas specs. | Design System, Utility-First CSS |
| **Zustand over Redux/Context** | Minimal boilerplate, excellent TypeScript support, and scalable enough for 10k+ canvas element state. Avoids prop-drilling without Context re-render overhead. | Flux-like State Management |
| **Prisma + PostgreSQL** | Type-safe database access, migrations, and efficient queries. PostgreSQL reliability and JSON support fit canvas JSON storage needs. | ORM, Relational + Document Hybrid |
| **Framer Motion for Interactions** | Declarative API maps cleanly to canvas interaction dictionaries (e.g., `onClick` → `whileTap`). Performance optimized for 60fps animations. | Strategy Pattern (animation strategies) |
| **Canvas Parser as Gateway Service** | Isolates the impure conversion of external JSON into internal component trees. Allows swapping canvas tool sources without affecting business logic. | Adapter Pattern, Separation of Concerns |
| **Event Bus for Component Communication** | Decouples canvas elements; a button in one component can trigger an action in another without direct coupling. Essential for dynamic bindings. | Observer Pattern, Loose Coupling |
| **Microgrid Caching Layer** | Planned Redis cache for frequent canvas JSON and user sessions to meet <100ms latency requirement at scale. | Cache-Aside Pattern |

---

## 3. Immediate Challenges & Unknowns

### **Technical Challenges**
1. **Canvas JSON Schema Volatility:** The structure from the design tool may change. Need a versioned, resilient parser that can handle missing or new properties without breaking.
2. **Performance with 10k+ Elements:** Virtualization strategy for large canvases is not yet defined. Need to research `react-virtual` or `tanstack-virtual` for rendering only viewport elements.
3. **Interaction Binding Execution:** Dynamically mapping triggers like `onMount` or `onClick` to bindings (`navigate`, `updateStore`) securely and efficiently requires a robust, sandboxed runtime in `substation/interaction-logic`.
4. **Real-time Notification Scaling:** WebSocket connection management for thousands of concurrent users with push notifications. Need to design connection pooling and fallback (SSE) strategies.

### **Architectural Unknowns**
1. **Level 5 ("Core") Definition:** The blueprint mentions but does not detail the fifth level. Is this for shared utilities, constants, or core types? Requires clarification.
2. **Authentication Scope:** Does NextAuth handle only user auth, or also canvas-level permissions (e.g., who can edit/view a canvas)? Authorization model is pending.
3. **Monorepo vs. Single Repo:** Potential for micro-frontends (admin vs. main app) may push toward a monorepo (Turborepo). Current setup is single repo; may need evolution.
4. **DevOps & Deployment:** CI/CD pipeline, environment strategy (staging, production), and containerization (Docker) are not yet specified.

---

## 4. Next Actions (Immediate First 3 Steps)

1. **Scaffold Pentagon 2.0 Directory Structure**  
   - Create the `src/` level directories: `gateway/`, `transmission/`, `substation/`, `microgrid/`, `core/` (placeholder).  
   - Within each, create the subdirectories as per blueprint (e.g., `gateway/canvas-parser`, `microgrid/store`).  
   - Output: A clean, empty architecture ready for module implementation.

2. **Implement Core Type Definitions and Canvas Interface**  
   - Define TypeScript interfaces in `core/types/` for `CanvasElement`, `InteractionTrigger`, `Binding`, `Notification`, etc.  
   - Create a baseline `CanvasJSON` interface that the parser will expect.  
   - Output: Shared type safety across all levels.

3. **Build the Gateway Canvas Pser (Minimal Viable)**  
   - Create `gateway/canvas-parser/` with a `useCanvasParser()` hook and a `parseCanvasToComponents()` function.  
   - Implement a simple proof-of-concept: map a hardcoded JSON to a single NextUI component.  
   - Output: A working pipeline from JSON to rendered component, establishing the pattern for expansion.

---

**Signed,**  
Senior Lead Developer  
*Architecture first, fidelity always.*