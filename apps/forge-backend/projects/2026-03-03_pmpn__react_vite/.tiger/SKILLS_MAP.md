# SKILLS MAP - LUXE Store E-Commerce Platform

## Priority Matrix
| Component | Skill | Priority | Usage |
|-----------|-------|----------|-------|
| **Frontend Framework** | React + Vite | HIGH | Main UI framework for luxe-store-frontend |
| **API Gateway** | Hono.js | HIGH | Lightweight, high-performance routing for api-gateway |
| **Real-time Engine** | Socket.IO + Redis | HIGH | WebSocket management for websocket-manager |
| **State Management** | Zustand | HIGH | Global state for frontend applications |
| **UI Components** | HeroUI (Shadcn) | HIGH | Component library across all frontends |
| **Animations** | Framer Motion | HIGH | Canvas interactions and UI animations |
| **Database** | PostgreSQL + Prisma | HIGH | Primary database for all services |
| **Caching** | Redis | HIGH | Session storage, rate limiting, real-time sync |
| **File Storage** | Cloudflare R2/S3 | HIGH | Media uploads for canvas-processor |
| **Payment Processing** | Stripe SDK | HIGH | payment-service integration |
| **Audio Processing** | OpenAI Whisper | MEDIUM | audio-transcriber service |
| **Job Scheduling** | BullMQ | MEDIUM | cron-scheduler service |
| **Notifications** | Telegram/Discord APIs | MEDIUM | notification-service integrations |
| **Type Safety** | TypeScript | HIGH | All services and frontend |
| **Testing** | Vitest + React Testing Library | MEDIUM | Frontend and API testing |
| **Deployment** | Docker + PM2 | MEDIUM | Containerization and process management |
| **Monitoring** | Winston + Prometheus | LOW | Logging and metrics collection |

## Integration Guide

### 1. **luxe-store-frontend** (`/apps/luxe-store-frontend`)
```
src/
├── components/
│   ├── ComponentLibrary.tsx      # HeroUI components (HIGH)
│   ├── CanvasRenderer.tsx        # Canvas JSON to React (HIGH)
│   └── InteractionProvider.tsx   # Canvas interaction bindings (HIGH)
├── pages/
│   ├── Dashboard.tsx             # Main layout (HIGH)
│   └── [various pages].tsx       # React + Vite pages (HIGH)
├── lib/
│   ├── AnimationController.ts    # Framer Motion orchestrations (HIGH)
│   └── state/
│       └── store.ts              # Zustand global state (HIGH)
└── tests/
    └── *.test.tsx                # Vitest + React Testing Library (MEDIUM)
```

### 2. **api-gateway** (`/services/api-gateway`)
```
src/
├── APIGateway.ts                 # Hono.js routing (HIGH)
├── AuthGateway.ts                # JWT/OAuth2 (HIGH)
├── RateLimiter.ts                # Redis-based limiting (HIGH)
└── System.ts                     # Health checks (LOW)
```

### 3. **websocket-manager** (`/services/websocket-manager`)
```
src/
├── WebSocketManager.ts           # Socket.IO server (HIGH)
├── EventBus.ts                   # Redis Pub/Sub (HIGH)
├── SyncEngine.ts                 # CRDT-based sync (HIGH)
└── NotificationHub.ts            # Unified notifications (MEDIUM)
```

### 4. **payment-service** (`/services/payment-service`)
```
src/
├── PaymentService.ts             # Stripe integration (HIGH)
├── webhooks/
│   └── stripe.ts                 # Webhook handlers (HIGH)
└── models/
    └── Payment.ts                # Prisma schema (HIGH)
```

### 5. **notification-service** (`/services/notification-service`)
```
src/
├── TelegramNotifier.ts           # Telegram API (MEDIUM)
├── DiscordNotifier.ts            # Discord API (MEDIUM)
├── EmailNotifier.ts              # Email service (MEDIUM)
└── PushNotifier.ts               # Web push (MEDIUM)
```

### 6. **canvas-processor** (`/services/canvas-processor`)
```
src/
├── CanvasProcessor.ts            # Canvas JSON parsing (HIGH)
├── InteractionMapper.ts          # Interaction mapping (HIGH)
└── storage/
    └── R2Storage.ts              # Cloudflare R2 uploads (HIGH)
```

### 7. **audio-transcriber** (`/services/audio-transcriber`)
```
src/
├── AudioTranscriber.ts           # OpenAI Whisper API (MEDIUM)
├── processors/
│   └── whisper.ts                # Audio processing (MEDIUM)
└── models/
    └── Transcription.ts          # Prisma schema (HIGH)
```

### 8. **cron-scheduler** (`/services/cron-scheduler`)
```
src/
├── CronScheduler.ts              # BullMQ scheduler (MEDIUM)
├── jobs/
│   ├── inventorySync.ts          # Inventory sync job (MEDIUM)
│   ├── emailCampaigns.ts         # Email campaigns (MEDIUM)
│   └── analyticsAggregation.ts   # Analytics jobs (MEDIUM)
└── workers/
    └── jobWorker.ts              # BullMQ worker (MEDIUM)
```

### 9. **Shared Infrastructure** (`/packages`)
```
packages/
├── database/
│   └── DatabaseClient.ts         # PostgreSQL + Prisma (HIGH)
├── cache/
│   └── RedisCache.ts             # Redis client (HIGH)
├── storage/
│   └── R2Storage.ts              # Cloudflare R2 (HIGH)
└── sdk/
    └── WidgetSDKService.ts       # Embeddable widgets (HIGH)
```

## Skill Implementation Priority

### **PHASE 1: CRITICAL FOUNDATION (Weeks 1-2)**
1. **React + Vite + TypeScript** - Frontend core
2. **Hono.js + Prisma** - API gateway and database
3. **Socket.IO + Redis** - Real-time foundation
4. **Stripe SDK** - Payment processing

### **PHASE 2: CORE FUNCTIONALITY (Weeks 3-4)**
1. **HeroUI Components** - UI library implementation
2. **CanvasRenderer** - Canvas-to-code engine
3. **Cloudflare R2** - Media storage
4. **Zustand** - State management

### **PHASE 3: ENHANCEMENTS (Weeks 5-6)**
1. **Framer Motion** - Animations
2. **OpenAI Whisper** - Audio transcription
3. **BullMQ** - Job scheduling
4. **Telegram/Discord APIs** - Notifications

### **PHASE 4: OPTIMIZATION (Weeks 7-8)**
1. **Vitest + Testing Library** - Test coverage
2. **Winston + Prometheus** - Monitoring
3. **Docker + PM2** - Deployment automation
4. **Performance optimizations**

## Skill Dependencies

```
React + Vite
    ├── TypeScript (required)
    ├── HeroUI (required)
    ├── Zustand (required)
    └── Framer Motion (optional)

Hono.js
    ├── Prisma (required for DB)
    └── Redis (required for rate limiting)

Socket.IO
    └── Redis (required for horizontal scaling)

Canvas Processor
    ├── React (required for rendering)
    └── Framer Motion (required for animations)

Payment Service
    └── Stripe SDK (required)
```

## Risk Assessment

| Skill | Risk Level | Mitigation |
|-------|------------|------------|
| **Socket.IO Scaling** | MEDIUM | Implement Redis adapter early, load test with 10K+ connections |
| **Canvas Rendering** | HIGH | Create comprehensive test suite for Canvas JSON validation |
| **Stripe Webhooks** | MEDIUM | Implement idempotency keys and webhook signature verification |
| **Real-time Sync** | HIGH | Use CRDTs for conflict resolution, implement offline-first |
| **Multi-region Deployment** | HIGH | Use Cloudflare R2 for global media, implement geo-routing |

## Performance Targets per Skill

1. **React + Vite**: <200ms LCP, <50ms FCP
2. **Hono.js APIs**: <100ms P95 response time
3. **Socket.IO**: <50ms message delivery latency
4. **Redis Cache**: <5ms read/write operations
5. **Prisma Queries**: <50ms database queries
6. **Canvas Rendering**: <100ms render time for complex designs
7. **Stripe Payments**: <2s payment processing time
8. **Audio Transcription**: <30s for 5-minute audio files

This skills map ensures each component uses the optimal technology stack while maintaining consistency across the platform. The priority matrix guides implementation order based on business-critical functionality.