# PULSE - Project Tactical Log
**Project:** SAAS CONVEX | **Status:** INITIALIZING | **Date:** 2024-01-15
**Lead:** Senior Lead Developer | **Context:** Initializing tactical log from approved blueprint.

---

## 1. CURRENT ARCHITECTURAL STATUS

### DECIDED & LOCKED
- **Core Stack:** Next.js 14 (App Router) + Convex (Backend-as-a-Service)
- **Deployment:** Vercel (Frontend/API) + Convex Cloud (Backend)
- **Authentication:** Custom auth layer (planned: Clerk or Auth.js) - *implementation pending*
- **Primary AI Provider:** Anthropic Claude (for quality/latency balance) - *OpenAI as fallback option*
- **File Storage:** Cloudflare R2 (S3-compatible, zero egress fees)
- **Real-time Foundation:** Convex provides database, functions, and subscriptions natively
- **Widget Delivery:** CDN-hosted via Vercel Edge Functions + Cloudflare

### PENDING DECISIONS (Require RFC)
1. **Auth Implementation Path**
   - Option A: Clerk (fastest time-to-market, SOC2 compliant)
   - Option B: Auth.js + custom user schema (more control, higher dev cost)
   - *Decision needed before user management implementation*

2. **State Management Strategy**
   - Convex hooks (`useQuery`, `useMutation`) for server state
   - Local UI state: Zustand vs. React Context + `useState`
   - *Need to decide before building complex dashboard components*

3. **Widget SDK Architecture**
   - Monorepo (Turborepo) vs. separate package repository
   - Build tool: Vite vs. tsup for widget bundle
   - *Impacts CI/CD and development workflow*

4. **Audio Processing Pipeline**
   - Client-side recording (Web Audio API) vs. server-side processing
   - Transcription service: Whisper API vs. AssemblyAI vs. Deepgram
   - *Cost/accuracy/latency tradeoffs to evaluate*

---

## 2. KEY TECHNICAL DECISIONS FROM BLUEPRINT (Justified)

### Decision 1: Convex as Unified Backend
**Choice:** Using Convex for database, real-time sync, server functions, and scheduling.
**Justification:**
- Eliminates need for separate WebSocket server, task queue, and real-time database
- Built-in optimistic updates reduce client-side complexity
- Type-safe from database to frontend via code generation
- Scales automatically with usage patterns
- **Tradeoff:** Vendor lock-in vs. development velocity

### Decision 2: Next.js App Router
**Choice:** Next.js 14 with App Router for admin dashboard.
**Justification:**
- Server Components reduce client bundle size for data-heavy admin views
- Built-in API routes for webhook handling and external integrations
- Streaming SSR for better perceived performance
- Vercel integration for seamless deployment
- **Tradeoff:** Learning curve vs. long-term maintainability

### Decision 3: Hybrid AI-Human Architecture
**Choice:** AI-first with seamless human fallback, not human-first with AI assist.
**Justification:**
- 80% of support queries are repetitive → AI handles instantly
- Human agents only for complex cases → higher value work
- Every human response trains AI → system improves over time
- **Tradeoff:** Initial AI training data requirement vs. long-term scalability

### Decision 4: Widget as TypeScript SDK
**Choice:** Framework-agnostic TypeScript SDK, not React-only.
**Justification:**
- Supports Vue, Angular, Svelte, and vanilla JS websites
- Smaller bundle size for non-React users
- Can build React/Vue wrappers on top of core SDK
- **Tradeoff:** More complex SDK architecture vs. broader adoption

### Decision 5: Cloudflare R2 for File Storage
**Choice:** R2 over S3 or other object storage.
**Justification:**
- Zero egress fees critical for screenshot/audio file delivery
- Built-in CDN with image optimization
- S3-compatible API (easy migration if needed)
- **Tradeoff:** Less mature than S3 but cost structure aligns with SaaS model

---

## 3. IMMEDIATE CHALLENGES & UNKNOWNS

### High-Risk Areas
1. **Real-time Audio Sync**
   - Unknown: How to synchronize audio playback with chat transcript timestamps
   - Challenge: Cross-browser audio API compatibility
   - Risk: Complex to implement, critical for user experience

2. **AI Memory System Design**
   - Unknown: Optimal vector embedding strategy for conversation context
   - Challenge: Balancing context window size with response latency
   - Risk: Poor memory → repetitive AI responses → user frustration

3. **Multi-tenant Data Isolation**
   - Unknown: Convex's performance with 1000+ tenants in single database
   - Challenge: Row-level security implementation in Convex
   - Risk: Data leakage between customers (catastrophic)

4. **Widget Performance Budget**
   - Unknown: Maximum acceptable bundle size for embeddable widget
   - Challenge: Feature-rich widget vs. load time <2s
   - Risk: Large bundle → slow websites → customers uninstall

### Dependency Risks
1. **Convex Platform Stability**
   - Newer platform with less battle-testing than Firebase/Supabase
   - Monitoring/alerting story not fully proven at scale

2. **AI Cost Predictability**
   - Claude API pricing may change
   - Token usage hard to predict for variable-length conversations

3. **Browser Compatibility**
   - Audio recording API support varies
   - Safari has limitations with certain media APIs

---

## 4. NEXT ACTIONS (First 3 Steps)

### Step 1: Spike - Convex Multi-tenancy Proof of Concept
**Owner:** Backend Lead
**Tasks:**
1. Create Convex schema with tenant isolation patterns
2. Implement row-level security using Convex auth integration
3. Load test with simulated 1000 tenants
4. Document findings and recommended architecture
**Deliverable:** RFC on multi-tenant architecture
**Timeline:** 3 days

### Step 2: Initialize Monorepo Structure
**Owner:** Lead Developer
**Tasks:**
1. Set up Turborepo with packages:
   - `apps/admin` (Next.js dashboard)
   - `apps/widget` (TypeScript SDK + demo)
   - `packages/convex-schema` (shared types)
   - `packages/ui` (shared components)
2. Configure shared tooling (ESLint, Prettier, TypeScript)
3. Set up CI/CD with Vercel and Convex deployment
**Deliverable:** Functional monorepo with basic Convex integration
**Timeline:** 2 days

### Step 3: Implement Authentication MVP
**Owner:** Full-stack Developer
**Tasks:**
1. Evaluate Clerk vs. Auth.js based on requirements
2. Implement chosen auth solution with Convex integration
3. Create basic user management (login, register, profile)
4. Set up protected routes in admin dashboard
**Deliverable:** Working auth system with at least 2 test users
**Timeline:** 4 days

---

## RISK REGISTER (Initial)
| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Convex scaling limits | Medium | High | Design for eventual migration to Postgres |
| AI response quality poor | High | High | Implement immediate human fallback toggle |
| Widget bundle too large | Medium | Medium | Code splitting, lazy loading, bundle analysis |
| Audio sync technical debt | High | Medium | Phase 2 feature, optional for MVP |
| Browser compatibility issues | Low | High | Progressive enhancement, feature detection |

---

**NEXT PULSE UPDATE:** After Step 3 completion (expected: 2024-01-22)  
**DECISIONS NEEDED BY:** Product Owner - Auth solution choice by 2024-01-18