# SKILLS MAP - qswx Project

## Priority Matrix
| Component | Skill | Priority | Usage |
|-----------|-------|----------|-------|
| **Level 1: Central Controller** | | | |
| AuthGateway | `auth/jwt-auth.ts` | HIGH | JWT validation, multi-tenancy headers |
| APIGateway | `api/gateway-routing.ts` | HIGH | Intelligent routing, load balancing |
| RateLimiter | `security/rate-limiting.ts` | MEDIUM | Rate limiting per organization |
| ValidationMiddleware | `validation/zod-pipeline.ts` | HIGH | Zod validation pipeline |
| **Level 2: Transmission Network** | | | |
| WebSocketManager | `realtime/socket-io-manager.ts` | HIGH | Socket.IO with tenant rooms |
| EventBus | `events/redis-pubsub.ts` | HIGH | Distributed pub/sub with Redis |
| SyncEngine | `realtime/data-sync.ts` | MEDIUM | Real-time data synchronization |
| NotificationHub | `notifications/multi-channel.ts` | HIGH | Multi-channel notification distribution |
| WebhookDispatcher | `webhooks/dispatcher.ts` | MEDIUM | External webhook delivery |
| **Level 3: Substation** | | | |
| CanvasProcessor | `canvas/json-parser.ts` | CRITICAL | Parse JSON Canvas → React components |
| InteractionMapper | `canvas/interaction-mapper.ts` | CRITICAL | Map triggers to bindings |
| PaymentService | `payments/stripe-integration.ts` | HIGH | Stripe abstraction layer |
| AudioTranscriber | `ai/audio-transcription.ts` | LOW | Whisper/Deepgram integration |
| WidgetSDKService | `sdk/widget-generator.ts` | MEDIUM | Embeddable widget generation |
| **Level 4: Microgrid** | | | |
| DatabaseClient | `database/drizzle-orm.ts` | HIGH | PostgreSQL with Drizzle ORM |
| RedisCache | `cache/redis-client.ts` | HIGH | Redis cluster caching |
| R2Storage | `storage/cloudflare-r2.ts` | HIGH | Cloudflare R2 media storage |
| SQLiteLocal | `database/sqlite-offline.ts` | LOW | SQLite for mobile offline data |
| SearchEngine | `search/elastic-meilisearch.ts` | MEDIUM | Search functionality |
| **Level 5: EndUser** | | | |
| CanvasRenderer | `frontend/canvas-renderer.tsx` | CRITICAL | Canvas → HeroUI rendering |
| InteractionEngine | `frontend/binding-engine.ts` | CRITICAL | Execute Canvas bindings |
| Zustand Stores | `state/zustand-stores.ts` | HIGH | Feature-specific state management |
| React Router | `routing/lazy-loading.tsx` | HIGH | Lazy-loaded routing |
| **Cross-Cutting** | | | |
| Error Handling | `error/error-boundary.ts` | HIGH | Global error management |
| Logging | `monitoring/structured-logging.ts` | MEDIUM | Structured logging system |
| Testing | `testing/vitest-setup.ts` | MEDIUM | Vitest testing framework |
| CI/CD | `devops/github-actions.yml` | MEDIUM | GitHub Actions workflows |

## Integration Guide

### Level 1: Central Controller
```
src/Level1_CentralController/
├── System.ts              # Uses: `system/initialization.ts`
├── AuthGateway.ts         # Uses: `auth/jwt-auth.ts` + `auth/multi-tenancy.ts`
├── APIGateway.ts          # Uses: `api/gateway-routing.ts` + `api/load-balancer.ts`
├── RateLimiter.ts         # Uses: `security/rate-limiting.ts`
└── ValidationMiddleware.ts # Uses: `validation/zod-pipeline.ts`
```

### Level 2: Transmission Network
```
src/Level2_TransmissionNetwork/
├── WebSocketManager.ts    # Uses: `realtime/socket-io-manager.ts`
├── EventBus.ts           # Uses: `events/redis-pubsub.ts`
├── SyncEngine.ts         # Uses: `realtime/data-sync.ts`
├── NotificationHub.ts    # Uses: `notifications/multi-channel.ts`
└── WebhookDispatcher.ts  # Uses: `webhooks/dispatcher.ts`
```

### Level 3: Substation
```
src/Level3_Substation/
├── features/
│   ├── auth/             # Uses: `auth/strategies.ts` + `auth/permissions.ts`
│   ├── dashboard/        # Uses: `canvas/json-parser.ts` + `canvas/interaction-mapper.ts`
│   ├── billing/          # Uses: `payments/stripe-integration.ts` + `payments/subscriptions.ts`
│   ├── notifications/    # Uses: `notifications/templates.ts` + `notifications/queue.ts`
│   └── media/           # Uses: `storage/cloudflare-r2.ts` + `media/image-processor.ts`
├── CanvasProcessor.ts    # Uses: `canvas/json-parser.ts` + `canvas/component-factory.ts`
├── InteractionMapper.ts  # Uses: `canvas/interaction-mapper.ts` + `canvas/binding-registry.ts`
├── PaymentService.ts    # Uses: `payments/stripe-integration.ts` + `payments/webhook-handler.ts`
├── AudioTranscriber.ts  # Uses: `ai/audio-transcription.ts` + `ai/speech-processing.ts`
└── WidgetSDKService.ts  # Uses: `sdk/widget-generator.ts` + `sdk/security.ts`
```

### Level 4: Microgrid
```
src/Level4_Microgrid/
├── DatabaseClient.ts     # Uses: `database/drizzle-orm.ts` + `database/migrations.ts`
├── RedisCache.ts        # Uses: `cache/redis-client.ts` + `cache/strategies.ts`
├── R2Storage.ts         # Uses: `storage/cloudflare-r2.ts` + `storage/upload-handler.ts`
├── SQLiteLocal.ts       # Uses: `database/sqlite-offline.ts` + `database/sync-engine.ts`
└── SearchEngine.ts      # Uses: `search/elastic-meilisearch.ts` + `search/indexing.ts`
```

### Level 5: EndUser
```
src/Level5_EndUser/
├── app/
│   ├── router.tsx       # Uses: `routing/lazy-loading.tsx` + `routing/auth-guards.tsx`
│   └── store/           # Uses: `state/zustand-stores.ts` + `state/persistence.ts`
├── components/
│   ├── shared/          # Uses: `ui/component-library.tsx` + `ui/animations.ts`
│   └── canvas/
│       └── CanvasRenderer.tsx # Uses: `frontend/canvas-renderer.tsx` + `ui/hero-ui.tsx`
├── engine/
│   └── bindings/
│       └── InteractionEngine.ts # Uses: `frontend/binding-engine.ts` + `events/event-handlers.ts`
├── hooks/               # Uses: `hooks/custom-hooks.ts` + `hooks/optimization.ts`
├── utils/               # Uses: `utils/helpers.ts` + `utils/formatters.ts`
├── App.tsx              # Uses: `app/providers.tsx` + `app/error-boundary.tsx`
├── main.tsx             # Uses: `app/initialization.tsx`
└── index.css            # Uses: `styles/globals.css` + `styles/tailwind-config.ts`
```

### Cross-Cutting Concerns
```
.tiger/
├── error-handling/      # Uses: `error/error-boundary.ts` + `error/error-codes.ts`
├── logging/            # Uses: `monitoring/structured-logging.ts` + `monitoring/metrics.ts`
├── testing/            # Uses: `testing/vitest-setup.ts` + `testing/mock-factories.ts`
└── ci-cd/              # Uses: `devops/github-actions.yml` + `devops/deployment.ts`
```

## Critical Path Dependencies
1. **Canvas Processing Chain** (CRITICAL PATH):
   ```
   Canvas JSON → CanvasProcessor → CanvasRenderer → InteractionEngine
   ```
   - Must use: `canvas/json-parser.ts` → `frontend/canvas-renderer.tsx` → `frontend/binding-engine.ts`

2. **Authentication Flow**:
   ```
   AuthGateway → JWT Validation → Multi-tenancy → Feature Access
   ```
   - Must use: `auth/jwt-auth.ts` → `auth/multi-tenancy.ts` → `auth/permissions.ts`

3. **Real-time Notification Pipeline**:
   ```
   EventBus → NotificationHub → Multi-channel Dispatch
   ```
   - Must use: `events/redis-pubsub.ts` → `notifications/multi-channel.ts` → `notifications/queue.ts`

## Skill Gaps & Recommendations
1. **Missing Skills**:
   - Canvas-specific interaction mapping (create: `canvas/binding-registry.ts`)
   - Multi-tenancy data isolation (create: `database/tenant-isolation.ts`)
   - Offline-first mobile sync (create: `realtime/offline-sync.ts`)

2. **Priority Recommendations**:
   - Week 1-2: Implement Canvas processing chain (CRITICAL)
   - Week 3-4: Set up authentication + multi-tenancy (HIGH)
   - Week 5-6: Build real-time notification system (HIGH)
   - Week 7-8: Implement payment + media services (MEDIUM)

## Quality Gates
- **Canvas Fidelity**: 100% pixel-perfect match to JSON specifications
- **Performance**: <100ms API response, <200ms initial render
- **Security**: Zero-trust architecture with tenant isolation
- **Reliability**: 99.9% uptime with graceful degradation
- **Maintainability**: Clear separation of concerns across 5 levels