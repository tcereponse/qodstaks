# LUXE Store - Project Tactical Log (PULSE)
**Date:** 2023-10-27  
**Status:** **ARCHITECTURE PHASE**  
**Lead:** Senior Lead Developer  
**Document:** `.tiger/PULSE.md`

---

## 1. CURRENT ARCHITECTURAL STATUS

### **Decided & Locked In:**
- **Core Stack:** React (TypeScript) frontend, Node.js backend, Pentagon 2.0 architecture.
- **Authentication:** Custom JWT-based auth system (no third-party auth provider).
- **Database:** **No decision made** — pending evaluation between PostgreSQL (relational) vs. MongoDB (document) for e-commerce data model.
- **Real-time Layer:** WebSockets for live features (inventory, chat, collaboration).
- **File Storage:** R2/S3-compatible service for media uploads.
- **Payment:** Stripe integration for checkout.
- **Deployment:** Vercel/Netlify for frontend, Node.js backend on scalable cloud (AWS/Linode).

### **Pending & Under Scrutiny:**
1.  **Database Selection:** Critical path item. Need to model product variants, inventory, orders, and multi-tenancy.
2.  **State Management:** Frontend global state solution (Context API + useReducer vs. Zustand vs. Redux Toolkit).
3.  **API Communication:** REST vs. tRPC/gRPC for internal services.
4.  **Canvas Engine Spec:** Detailed JSON schema for the Canvas-to-code pipeline is not yet defined.
5.  **Level 3 (Business Logic) & Level 4 (Data Layer) Implementation:** Awaiting DB decision and final API spec.

---

## 2. KEY TECHNICAL DECISIONS FROM BLUEPRINT (JUSTIFIED)

| Decision | Justification | Rationale |
| :--- | :--- | :--- |
| **Pentagon 2.0 Architecture** | Mandates strict separation of concerns into five levels (Gateway, Events, Business Logic, Data, Integration). | Enforces scalability and maintainability. Teams can develop and scale levels independently (e.g., scaling WebSocket servers separately from background workers). Critical for a multi-tenant, real-time system. |
| **Custom Authentication** | Blueprint explicitly states "Auth: custom". | Provides full control over user sessions, JWT claims, and multi-tenancy isolation. Avoids vendor lock-in and allows for bespoke features like collaborative session management. |
| **WebSockets for Real-time** | Required for live inventory, chat, and collaborative features. | HTTP polling is insufficient for sub-second updates. WebSockets provide full-duplex, low-latency communication essential for the "real-time commerce" value proposition. |
| **Stripe for Payments** | Industry standard for online payments. | Robust API, extensive documentation, and strong security compliance (PCI DSS). Handles complex flows like subscriptions, refunds, and international currencies out-of-the-box. |
| **R2/S3 for Media** | Scalable object storage is non-negotiable for product images/videos. | Offloads heavy assets from the application server. Provides CDN integration, durability, and cost-effective scaling for unpredictable media growth. |

---

## 3. IMMEDIATE CHALLENGES & UNKNOWNS

### **High-Priority Challenges:**
1.  **Database Modeling (CRITICAL):** How to efficiently model **product variants** (size, color), **inventory tracking** per variant, and **multi-tenant data isolation**? This decision (SQL vs. NoSQL) will dictate the entire Data Layer (Level 4) design.
2.  **Canvas JSON Schema Definition:** The "Canvas-First Development" core proposition is blocked. We need a precise, versioned schema that defines components, layouts, styles, and interaction bindings.
3.  **Real-time Data Consistency:** Ensuring inventory counts are accurate across multiple live sessions (e.g., last item purchased) requires a robust concurrency strategy (optimistic locking, event sourcing?).

### **Specific Unknowns:**
- **Unknown:** Performance characteristics of the Canvas Rendering Engine with complex, nested layouts.
- **Unknown:** Optimal strategy for diffing and patching Canvas JSON updates to minimize re-renders.
- **Unknown:** Load testing results for the WebSocket server under 10,000 concurrent connections.
- **Unknown:** Third-party widget SDK security model (authentication, rate limiting, CSP).

---

## 4. NEXT ACTIONS (CONCRETE FIRST 3 STEPS)

### **Step 1: Resolve Database Dilemma (Sprint 0)**
- **Action:** Create a side-by-side data model for **Product**, **Variant**, **Inventory**, and **Tenant** in both PostgreSQL (normalized) and MongoDB (embedded documents).
- **Owner:** Lead Backend Developer
- **Deliverable:** A decision document with pros/cons, expected query patterns, and a recommendation by **EOD 2023-10-30**.

### **Step 2: Define Canvas Interface (Sprint 0)**
- **Action:** Draft `CanvasSpec.v1.json` schema in a new `/specs` directory. Collaborate with a UI/UX designer to validate.
- **Owner:** Lead Frontend Developer
- **Deliverable:** A JSON Schema (or TypeScript interface) that defines at least a `Page`, `Container`, `Button`, and `Text` component with style and `onClick` binding by **EOD 2023-10-31**.

### **Step 3: Establish Project Foundation (Sprint 1 Kick-off)**
- **Action:** Initialize the monorepo structure with `packages/` for shared types and utilities. Set up the core `Level1_CentralController` with `System.ts` and `AuthGateway.ts` (skeleton).
- **Owner:** Senior Lead Developer
- **Deliverable:** A working, runnable skeleton with a health check endpoint (`GET /health`) and basic JWT verification middleware by **EOD 2023-11-02**.

---
**Next PULSE Update:** After completion of Step 1 (Database Decision).