# SKILLS MAP - Live Support Chat

## Priority Matrix
| Component | Skill | Priority | Usage |
|-----------|-------|----------|-------|
| Real-time Engine | `convex` | HIGH | Core messaging, subscriptions, mutations |
| Admin Dashboard | `nextjs` | HIGH | Main admin interface with App Router |
| Authentication | `nextauth` | HIGH | Multi-tenant user management |
| AI Integration | `openai` | HIGH | AI agent responses |
| Vector Search | `pinecone` | HIGH | Semantic memory storage |
| File Storage | `r2` | HIGH | Audio files, screenshots |
| Payments | `stripe` | HIGH | Subscription billing |
| Widget SDK | `react` | HIGH | Embeddable chat component |
| Audio Processing | `whisper` | MEDIUM | Audio transcription |
| Notifications | `telegram-bot` | MEDIUM | Operator alerts |
| Monitoring | `sentry` | MEDIUM | Error tracking |
| Email | `resend` | LOW | Transactional emails |
| Analytics | `plausible` | LOW | Usage analytics |

## Integration Guide

### Level 1: Central (Gateway)
- **Admin Dashboard**: `e:/Qodstaks/skills/nextjs/` → `/app/admin/*`
- **Widget Gateway**: `e:/Qodstaks/skills/nextjs/` → `/app/api/widget/*`
- **Authentication**: `e:/Qodstaks/skills/nextauth/` → `/app/api/auth/*`
- **API Gateway**: `e:/Qodstaks/skills/nextjs/` → `/middleware.ts`

### Level 2: Transmission (Events)
- **Real-time Engine**: `e:/Qodstaks/skills/convex/` → `/convex/*`
- **Event Bus**: `e:/Qodstaks/skills/convex/` → `/convex/mutations/*`
- **Webhook Dispatcher**: `e:/Qodstaks/skills/stripe/` → `/convex/webhooks/*`
- **Notification Queue**: `e:/Qodstaks/skills/telegram-bot/` → `/convex/notifications/*`

### Level 3: Substation (Logic)
- **AI Orchestrator**: `e:/Qodstaks/skills/openai/` → `/convex/ai/*`
- **Memory Manager**: `e:/Qodstaks/skills/pinecone/` → `/convex/memory/*`
- **Audio Processor**: `e:/Qodstaks/skills/whisper/` → `/convex/audio/*`
- **Billing Engine**: `e:/Qodstaks/skills/stripe/` → `/convex/billing/*`

### Level 4: Microgrid (Data)
- **Primary Database**: `e:/Qodstaks/skills/convex/` → `/convex/schema.ts`
- **Vector Store**: `e:/Qodstaks/skills/pinecone/` → `/lib/vector-store.ts`
- **File Storage**: `e:/Qodstaks/skills/r2/` → `/lib/storage.ts`
- **Cache Layer**: `e:/Qodstaks/skills/redis/` → `/lib/cache.ts`

### Level 5: EndUser (State)
- **Widget Component**: `e:/Qodstaks/skills/react/` → `/components/widget/*`
- **Session Management**: `e:/Qodstaks/skills/nextjs/` → `/lib/session.ts`
- **Offline Queue**: `e:/Qodstaks/skills/react/` → `/hooks/useOfflineQueue.ts`

## Critical Path Dependencies
1. **Convex Setup** → Foundation for all real-time operations
2. **Next.js + NextAuth** → Admin dashboard and authentication
3. **OpenAI Integration** → Core AI functionality
4. **Stripe Configuration** → Monetization pipeline
5. **Widget SDK** → Client-facing component

## Development Phases
**Phase 1 (Week 1-2)**: Core infrastructure
- Convex schema and mutations
- Next.js admin shell
- Basic widget with Convex integration

**Phase 2 (Week 3-4)**: AI pipeline
- OpenAI integration
- Conversation routing logic
- Memory system foundation

**Phase 3 (Week 5-6)**: Admin features
- Real-time dashboard
- Multi-tenant management
- Billing integration

**Phase 4 (Week 7-8)**: Advanced features
- Audio support
- Vector search
- Notifications and webhooks

## Risk Mitigation
- **Convex Learning Curve**: Start with simple mutations, gradually add complexity
- **AI Cost Control**: Implement usage limits and caching
- **Real-time Scaling**: Use Convex subscriptions efficiently
- **Widget Performance**: Lazy load and optimize bundle size

## Success Metrics
- <100ms message delivery latency
- <3s widget load time
- 99.9% API uptime
- AI handles 80% of queries without human intervention
- Memory system reduces repeat questions by 50% monthly