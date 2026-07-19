---
project: live_support_chat
created: 2026-02-19
status: active
sprint: 1
---

# Task List - live_support_chat
> Goal: Provide an AI-first, human-fallback support system that learns from human interactions for scalable, high-quality customer support.

## Phase 1: Foundation [x]
- [ ] Initialize Next.js project with TypeScript and Tailwind — /apps/admin-dashboard
- [ ] Set up Convex project and database schema — /convex
- [ ] Configure authentication with NextAuth.js — /apps/admin-dashboard/auth
- [ ] Create base UI components library — /packages/ui
- [ ] Set up development environment and tooling — /package.json, /docker-compose.yml
- [ ] Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees

## Phase 2: Core Infrastructure [x]
- [ ] Implement real-time messaging engine with Convex — /convex/chat
- [ ] Build embeddable chat widget (React component) — /packages/widget
- [ ] Create API gateway for widget communication — /apps/api-gateway
- [ ] Set up file storage for audio/screenshots (R2/S3) — /convex/storage
- [ ] Implement multi-tenant data isolation — /convex/schema.ts
- [ ] Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees

## Phase 3: AI & Intelligence Layer [x]
- [ ] Integrate AI provider (Claude/OpenAI) — /convex/ai
- [ ] Build AI orchestrator with conversation routing — /convex/orchestrator
- [ ] Implement memory system for training data — /convex/memory
- [ ] Set up vector store for semantic search — /convex/vector
- [ ] Create human fallback handoff logic — /convex/handoff
- [ ] Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees

## Phase 4: Admin Dashboard & Management [x]
- [ ] Build admin dashboard layout and navigation — /apps/admin-dashboard
- [ ] Create live conversation monitoring interface — /apps/admin-dashboard/conversations
- [ ] Implement website/client management — /apps/admin-dashboard/websites
- [ ] Build AI settings configuration panel — /apps/admin-dashboard/settings
- [ ] Add real-time notification system — /apps/admin-dashboard/components/notifications
- [ ] Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees

## Phase 5: Polish & Scale [x]
- [ ] Implement audio message recording/transcription — /packages/widget/audio
- [ ] Add context capture (URL, screenshots, events) — /packages/widget/context
- [ ] Set up scheduled jobs (cleanup, processing) — /convex/cron
- [ ] Integrate billing with Stripe — /convex/billing
- [ ] Implement performance monitoring and analytics — /apps/admin-dashboard/analytics
- [ ] Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees
