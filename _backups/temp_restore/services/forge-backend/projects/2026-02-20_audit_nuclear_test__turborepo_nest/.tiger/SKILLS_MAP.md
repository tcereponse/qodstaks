# SKILLS MAP - audit_nuclear_test

## Priority Matrix
| Component | Skill | Priority | Usage |
|-----------|-------|----------|-------|
| **Level 1: Central (Gateway)** | | | |
| Next.js App Router | `nextjs-app-router` | HIGH | `apps/web/src/app/` structure, layouts, routing |
| Authentication UI | `next-auth-ui` | HIGH | `apps/web/src/app/(auth)/` pages |
| Dashboard Components | `shadcn-ui` | HIGH | `apps/web/src/components/dashboard/` |
| Admin Interface | `shadcn-ui` + `tanstack-table` | HIGH | `apps/web/src/components/admin/` |
| Real-time UI | `socketio-client` | HIGH | `apps/web/src/components/realtime/` |
| State Management | `zustand` + `tanstack-query` | HIGH | `apps/web/src/lib/` |
| **Level 2: Transmission (Events)** | | | |
| WebSocket Gateway | `nestjs-websockets` | HIGH | `apps/api/src/modules/events/websocket.gateway.ts` |
| Notification Service | `bullmq` | HIGH | `apps/api/src/modules/events/notification.service.ts` |
| Telegram Bot | `nestjs-telegraf` | HIGH | `apps/api/src/modules/events/telegram.bot.ts` |
| Discord Integration | `discordjs` | HIGH | `apps/api/src/modules/events/discord.webhook.ts` |
| Email Service | `nestjs-resend` | HIGH | `apps/api/src/modules/events/email.service.ts` |
| **Level 3: Substation (Logic)** | | | |
| Authentication | `nestjs-passport` | HIGH | `apps/api/src/modules/auth/` |
| Billing/Stripe | `nestjs-stripe` | HIGH | `apps/api/src/modules/billing/` |
| AI Agent/RAG | `langchain-nestjs` | HIGH | `apps/api/src/modules/ai-agent/` |
| Audio Processing | `nestjs-audio` | MEDIUM | `apps/api/src/modules/audio/` |
| Multi-tenancy | `nestjs-multitenancy` | CRITICAL | Database layer, all services |
| **Infrastructure** | | | |
| Database ORM | `prisma` | HIGH | All data access layers |
| File Storage | `r2-s3` | MEDIUM | `apps/api/src/modules/storage/` |
| Cron Jobs | `nestjs-schedule` | MEDIUM | Automated maintenance tasks |
| Monitoring | `nestjs-monitoring` | MEDIUM | Performance and error tracking |

## Integration Guide

### Level 1: Central (Gateway) - `apps/web/`
- **`nextjs-app-router`**: Core framework for `apps/web/src/app/` structure
  - Layouts: `apps/web/src/app/layout.tsx`
  - Routes: `apps/web/src/app/(auth)/`, `(dashboard)/`, `admin/`
- **`next-auth-ui`**: Authentication pages and components
  - Files: `apps/web/src/app/(auth)/login/`, `register/`, etc.
- **`shadcn-ui`**: All UI components in `apps/web/src/components/ui/`
- **`tanstack-table`**: Data tables for admin dashboard
  - Files: `apps/web/src/components/admin/data-tables/`
- **`socketio-client`**: Real-time components
  - Files: `apps/web/src/components/realtime/`, `apps/web/src/lib/websocket.ts`
- **`zustand`**: Client-side global state
  - Files: `apps/web/src/lib/store/`
- **`tanstack-query`**: Server state management
  - Files: `apps/web/src/lib/query/`

### Level 2: Transmission (Events) - `apps/api/src/modules/events/`
- **`nestjs-websockets`**: WebSocket gateway
  - File: `apps/api/src/modules/events/websocket.gateway.ts`
- **`bullmq`**: Queue system for notifications
  - File: `apps/api/src/modules/events/notification.service.ts`
- **`nestjs-telegraf`**: Telegram bot integration
  - File: `apps/api/src/modules/events/telegram.bot.ts`
- **`discordjs`**: Discord webhook integration
  - File: `apps/api/src/modules/events/discord.webhook.ts`
- **`nestjs-resend`**: Email service
  - File: `apps/api/src/modules/events/email.service.ts`

### Level 3: Substation (Logic) - `apps/api/src/modules/`
- **`nestjs-passport`**: OAuth2 authentication
  - Files: `apps/api/src/modules/auth/strategies/`
- **`nestjs-stripe`**: Payment processing
  - Files: `apps/api/src/modules/billing/`
- **`langchain-nestjs`**: AI agent with RAG
  - Files: `apps/api/src/modules/ai-agent/`
- **`nestjs-audio`**: Audio processing and transcription
  - Files: `apps/api/src/modules/audio/`
- **`nestjs-multitenancy`**: Multi-tenant architecture
  - Applied to all services and database layer

### Infrastructure
- **`prisma`**: Database ORM for all data access
  - Schema: `apps/api/prisma/schema.prisma`
- **`r2-s3`**: File storage service
  - Files: `apps/api/src/modules/storage/`
- **`nestjs-schedule`**: Cron jobs for automation
  - Files: `apps/api/src/modules/cron/`
- **`nestjs-monitoring`**: Performance monitoring
  - Files: `apps/api/src/modules/monitoring/`

## Skill Acquisition Priority
1. **CRITICAL**: `nestjs-multitenancy`, `nestjs-passport`, `nestjs-stripe`
2. **HIGH**: `nextjs-app-router`, `nestjs-websockets`, `langchain-nestjs`
3. **MEDIUM**: `bullmq`, `nestjs-audio`, `r2-s3`
4. **LOW**: Monitoring and optimization tools

## Implementation Timeline
- **Week 1-2**: Core infrastructure (multi-tenancy, auth, database)
- **Week 3-4**: Payment system and basic API endpoints
- **Week 5-6**: AI agent integration and WebSocket setup
- **Week 7-8**: Frontend dashboard and admin interface
- **Week 9-10**: Notification systems and audio processing
- **Week 11-12**: Testing, optimization, and deployment