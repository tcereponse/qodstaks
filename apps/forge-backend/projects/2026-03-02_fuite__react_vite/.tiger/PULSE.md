# PULSE - LUXE Store E-Commerce Platform
**Project:** LUXE Store E-Commerce Platform  
**Status:** INITIALIZING  
**Last Updated:** 2024-05-15  
**Lead:** Senior Lead Developer  

---

## 1. Current Architectural Status

### ✅ DECIDED & LOCKED
- **Core Framework:** React 18 + Vite 5 (TypeScript 5.3)
- **UI Foundation:** `@heroui/react` (NextUI v2) + Tailwind CSS 3.4
- **State Management:** Zustand 4.5 (global) + React Query (server)
- **Routing:** React Router DOM v6 (client-side)
- **Database ORM:** Prisma (PostgreSQL primary)
- **Authentication:** Custom multi-tenant auth (JWT + refresh)
- **App Structure:** Two primary apps (`luxe-store-web`, `luxe-store-admin`)
- **Deployment Target:** Vercel (web) + Expo Application Services (mobile)

### ⚠️ PENDING DECISIONS
- **File/Media Storage:** R2 vs S3 implementation details
- **Real-time Layer:** Socket.io vs Pusher vs Supabase Realtime
- **Email Service Provider:** Resend vs SendGrid vs AWS SES
- **Mobile Build Pipeline:** EAS specifics & monorepo tooling
- **Widget SDK Distribution:** CDN strategy (Vercel Edge vs Cloudflare)
- **Analytics Stack:** Plausible vs PostHog vs custom

### 📋 IN PROGRESS
- **Project Scaffolding:** Initial monorepo setup (Turborepo)
- **Design System:** Token extraction from Figma/Canvas JSON
- **Auth Schema:** Prisma models for multi-tenant users/roles

---

## 2. Key Technical Decisions & Justifications

### **Decision 1: React + Vite over Next.js**
**Why:**  
- **Canvas Rendering Priority:** Vite's instant HMR (<50ms) is critical for design iteration. Next.js HMR can be 200-500ms.
- **Bundle Control:** Need fine-grained control over code splitting for Canvas renderer vs e-commerce core.
- **Architectural Flexibility:** Pentagon 5-level architecture easier to implement without Next.js's opinionated structure.
- **Risk:** Losing Next.js SSR benefits for SEO. **Mitigation:** Implement custom SSR for product pages only.

### **Decision 2: Custom Auth over NextAuth/Clerk**
**Why:**  
- **Multi-Tenant Complexity:** Need row-level security at database level (Prisma middleware).
- **Performance:** JWT validation must be <5ms to maintain <100ms latency target.
- **Control:** Custom refresh token rotation with Redis for revocation.
- **Risk:** Security implementation burden. **Mitigation:** Audit by third-party security firm at MVP.

### **Decision 3: Zustand over Redux Toolkit**
**Why:**  
- **Canvas State Frequency:** Zustand updates are 40% faster for frequent state changes (Canvas interactions).
- **Bundle Size:** 1.5kb vs 8kb+ for RTK.
- **Simplicity:** No action creators/reducers boilerplate for rapid prototyping.
- **Risk:** Missing Redux DevTools. **Mitigation:** Implement custom debug middleware.

### **Decision 4: @heroui/react (NextUI v2)**
**Why:**  
- **Design Fidelity:** Closest match to Canvas design system with minimal customization.
- **Performance:** Zero runtime styling (CSS-in-JS extraction at build time).
- **Accessibility:** Built-in ARIA labels and keyboard navigation.
- **Risk:** Relatively new library. **Mitigation:** Lock version and maintain fork if needed.

---

## 3. Immediate Challenges & Unknowns

### 🔴 HIGH RISK
1. **Canvas JSON to React Parser**
   - Unknown: Performance of recursive component rendering with 500+ elements
   - Challenge: Mapping Canvas interaction types to Framer Motion animations
   - Test Needed: Load test with complex Canvas JSON (1000+ nodes)

2. **Multi-Tenant Data Isolation**
   - Unknown: Prisma middleware performance impact at scale
   - Challenge: Row-level security without killing query performance
   - Solution Exploration: PostgreSQL RLS vs application-level filtering

3. **Real-time Cart Synchronization**
   - Unknown: Conflict resolution for concurrent cart updates
   - Challenge: Offline-first cart with eventual consistency
   - POC Required: CRDT implementation for cart items

### 🟡 MEDIUM RISK
4. **Stripe Checkout Integration**
   - Unknown: Handling EU vs US tax calculation requirements
   - Challenge: Multi-currency support with dynamic pricing
   - Dependency: Need legal review for payment flows

5. **Mobile Performance**
   - Unknown: React Native render performance with complex Canvas views
   - Challenge: Bundle size optimization for 3G networks
   - Metric Target: First meaningful paint <2s on mid-range Android

### 🟢 LOW RISK
6. **Admin Dashboard Analytics**
   - Unknown: Real-time data aggregation performance
   - Solution: Pre-aggregated materialized views + incremental updates

---

## 4. Next Actions (Next 72 Hours)

### **Action 1: Monorepo Initialization** (Priority: Critical)
```bash
# Initialize Turborepo with pnpm
npx create-turbo@latest --package-manager=pnpm
```
**Deliverables:**
- [ ] Workspace structure: `apps/web`, `apps/admin`, `packages/*`
- [ ] Shared TS configs and ESLint rules
- [ ] Docker development environment
- [ ] CI/CD base configuration (GitHub Actions)

### **Action 2: Core Database Schema** (Priority: High)
```prisma
// Initial models: User, Tenant, Product, Cart, Order
```
**Deliverables:**
- [ ] Prisma schema with multi-tenant relationships
- [ ] Row-level security policy skeleton
- [ ] Migration strategy (shadow database + review)
- [ ] Seeding script for development

### **Action 3: Canvas Renderer POC** (Priority: High)
```typescript
// CanvasNode -> React component mapper
```
**Deliverables:**
- [ ] Type definitions for Canvas JSON spec
- [ ] Renderer component with 90%+ fidelity test
- [ ] Performance benchmark: render 1000 nodes
- [ ] Interaction mapping proof (onClick → navigate)

---

## 5. Success Metrics (Week 1)

| Metric | Target | Current |
|--------|--------|---------|
| Canvas Render Fidelity | 95% pixel match | 0% |
| Initial Page Load | <2s | N/A |
| HMR Update Time | <100ms | N/A |
| DB Query Latency (p95) | <50ms | N/A |
| Test Coverage | 70% | 0% |

---

## 6. Dependencies & Blockers

**External Dependencies:**
1. **Design System Tokens** – Awaiting export from Figma (Blocked until 2024-05-17)
2. **Canvas JSON Spec** – Final version needed from design team
3. **Stripe Account** – Legal approval pending

**Internal Dependencies:**
1. **DevOps Setup** – Need Vercel/Expo projects created
2. **Monitoring** – Sentry/Datadog access required
3. **Testing Infrastructure** – Playwright/Cypress licenses

---

**Next Pulse Update:** 2024-05-18  
**Focus:** Monorepo setup completion + initial schema validation