---
project: chat_saas
created: 2026-02-19
status: active
sprint: 1
---

# Task List - chat_saas
> Goal: Build an AI-first customer support platform with seamless human fallback to provide 24/7, consistent, and cost-effective support for SaaS companies.

## Phase 1: Foundation [x]
- [ ] P1-T1 — Initialize Monorepo & Core Packages — /package.json, /apps, /packages
- [ ] P1-T2 — Setup Convex Project & Define Core Schema — /convex/schema.ts
- [ ] P1-T3 — Configure Shared TypeScript & Build Tools — /packages/types, /tsconfig.json, /turbo.json
- [ ] P1-T4 — Implement Central Gateway Service (Level 1) — /services/gateway
- [ ] P1-T5 — Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees

## Phase 2: Core Services [x]
- [ ] P2-T1 — Build Transmission Event Service (Level 2) — /services/transmission
- [ ] P2-T2 — Implement Substation Logic Service (Level 3) — /services/substation
- [ ] P2-T3 — Build Microgrid Data Service (Level 4) — /services/microgrid
- [ ] P2-T4 — Create Shared UI Component Library — /packages/ui
- [ ] P2-T5 — Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees

## Phase 3: Client Applications [x]
- [ ] P3-T1 — Develop Widget Core SDK & Bubble — /apps/widget
- [ ] P3-T2 — Implement Widget Context Collector (Level 5) — /apps/widget/components/ContextCollector
- [ ] P3-T3 — Build Admin Dashboard Shell & Layout — /apps/admin-dashboard
- [ ] P3-T4 — Implement Admin Real-time Conversation Monitor — /apps/admin-dashboard/components/ConversationMonitor
- [ ] P3-T5 — Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees

## Phase 4: AI & Features [ ]
- [ ] P4-T1 — Integrate AI Pipeline & Response Logic — /services/substation/aiPipeline.ts
- [ ] P4-T2 — Implement Human Fallback & Notification System — /services/substation/conversationOrchestrator.ts
- [ ] P4-T3 — Build Audio Recording & Processing Flow — /apps/widget/components/AudioRecorder, /services/substation/audioProcessor.ts
- [ ] P4-T4 — Create Memory Management System — /services/substation/memoryManager.ts
- [ ] P4-T5 — Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees

## Phase 5: Polish & Launch [ ]
- [ ] P5-T1 — Implement Website Configuration UI in Admin — /apps/admin-dashboard/pages/website-config
- [ ] P5-T2 — Add Authentication & API Key Management — /services/gateway/authManager.ts
- [ ] P5-T3 — Configure Scheduled Jobs (Memory, Webhooks) — /convex/scheduledJobs
- [ ] P5-T4 — Perform Security Hardening & Final Testing — /services/gateway/securityFilter.ts
- [ ] P5-T5 — Update SOPgenerateur — /SOP/solutions_fournies & /SOP/erreurs_rencontrees
