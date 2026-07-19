---
project: saas_convex_
created: 2026-02-20
status: active
sprint: 1
---

# Task List - saas_convex_
> Goal: Create a hybrid AI-human support platform where AI handles 80% of queries instantly, while humans intervene only for complex cases, with every human response becoming training data for a self-improving system.

## Phase 1: Foundation [x]
- [ ] P1-T1 — Initialize Next.js project with TypeScript, Tailwind CSS, and Convex — /apps/nextjs-app
- [ ] P1-T2 — Set up project structure with Pentagon Architecture folders — /apps/nextjs-app
- [ ] P1-T3 — Configure Convex backend with initial schema — /convex/schema.ts
- [ ] P1-T4 — Implement authentication layout and routes — /apps/nextjs-app/app/(auth)
- [ ] P1-T5 — Create protected dashboard layout — /apps/nextjs-app/app/(dashboard)/layout.tsx
- [ ] Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees

## Phase 2: Transmission Network [x]
- [ ] P2-T1 — Implement Convex real-time hooks and utilities — /lib/realtime
- [ ] P2-T2 — Create event bus system for cross-module communication — /lib/events
- [ ] P2-T3 — Build WebSocket connection manager for chat — /lib/realtime/presence.ts
- [ ] P2-T4 — Set up multi-channel notification dispatcher — /lib/notifications/dispatcher.ts
- [ ] Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees

## Phase 3: Substation Core [x]
- [ ] P3-T1 — Implement AI Agent Orchestrator with handoff logic — /convex/agents/orchestrator.ts
- [ ] P3-T2 — Create Memory System for storing/retrieving training data — /convex/agents/memory.ts
- [ ] P3-T3 — Build Conversation Engine for message routing — /convex/conversations/routing.ts
- [ ] P3-T4 — Integrate AI providers (Claude/OpenAI) — /convex/agents/providers
- [ ] Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees

## Phase 4: User Interfaces [x]
- [ ] P4-T1 — Build embeddable Chat Widget TypeScript SDK — /apps/nextjs-app/components/widget
- [ ] P4-T2 — Create Admin Dashboard main page with live conversations — /apps/nextjs-app/app/(dashboard)/page.tsx
- [ ] P4-T3 — Implement Sites management interface — /apps/nextjs-app/app/(dashboard)/sites
- [ ] P4-T4 — Build Conversations view with user context — /apps/nextjs-app/app/(dashboard)/conversations
- [ ] Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees

## Phase 5: Integrations & Scale [x]
- [ ] P5-T1 — Implement Stripe subscription management — /apps/nextjs-app/app/(dashboard)/billing
- [ ] P5-T2 — Add file upload handling for screenshots/attachments — /apps/nextjs-app/app/api/upload
- [ ] P5-T3 — Create scheduled jobs for memory processing — /convex/
- [ ] P5-T4 — Build analytics and reporting dashboard — /apps/nextjs-app/app/(dashboard)/analytics
- [ ] Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees
