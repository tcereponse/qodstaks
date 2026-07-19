# SKILLS MAP - Anti-Aveugle Frontend System

## Priority Matrix
| Component | Skill | Priority | Usage |
|-----------|-------|----------|-------|
| **Level 1: CentralController** | | | |
| SystemGateway | `system-initializer` | HIGH | Initialisation système complète avec health checks |
| AuthGateway | `jwt-auth` + `multi-tenant` | HIGH | Validation JWT avec support multi-tenant |
| APIGateway | `api-router` | HIGH | Routing intelligent vers niveaux inférieurs |
| RateLimiter | `rate-limiter` | MEDIUM | Limitation par IP/organisation |
| RequestValidator | `zod-validator` | HIGH | Validation type-safe des payloads |
| ErrorHandler | `error-handler` | MEDIUM | Formatage standardisé des erreurs |
| **Level 2: TransmissionNetwork** | | | |
| WebSocketManager | `socket-io-manager` | HIGH | Gestion connections temps réel |
| EventBus | `event-bus` | HIGH | Pub/Sub cross-niveaux |
| SyncEngine | `data-sync` | HIGH | Synchronisation temps réel |
| NotificationHub | `notification-dispatcher` | MEDIUM | Distribution multi-canaux |
| RealtimeState | `shared-state` | HIGH | État partagé temps réel |
| PresenceTracker | `user-presence` | MEDIUM | Suivi utilisateurs en ligne |
| **Level 3: Substation** | | | |
| CanvasProcessor | `json-parser` + `canvas-processor` | CRITICAL | Parsing/validation Canvas JSON |
| InteractionMapper | `interaction-mapper` | CRITICAL | Mapping triggers → bindings |
| PaymentService | `stripe-integration` | HIGH | Paiements et abonnements |
| AudioTranscriber | `audio-transcriber` | MEDIUM | Transcription via API |
| WidgetSDKService | `widget-generator` | MEDIUM | Génération SDK embarquable |
| CronJobScheduler | `cron-scheduler` | LOW | Tâches périodiques |
| FileUploadService | `file-uploader` | HIGH | Upload vers R2/S3 |
| NotificationService | `telegram-bot` + `discord-webhook` | MEDIUM | Notifications externes |
| **Level 4: Microgrid** | | | |
| DatabaseClient | `drizzle-orm` | HIGH | Connection PostgreSQL |
| RedisCache | `redis-client` | HIGH | Cache pour performances |
| R2Storage | `cloudflare-r2` | MEDIUM | Stockage objet |
| SQLiteLocal | `sqlite-local` | LOW | Base locale offline-first |
| DataReplicator | `data-replicator` | MEDIUM | Réplication multi-sources |
| BackupManager | `backup-manager` | LOW | Sauvegarde automatique |
| **Level 5: EndUser** | | | |
| CanvasRenderer | `canvas-renderer` + `hero-ui` | CRITICAL | Rendu Canvas → HeroUI |
| StyleMapper | `css-to-tailwind` | CRITICAL | Mapping styles CSS → Tailwind |
| InteractionEngine | `interaction-engine` | CRITICAL | Exécution bindings |
| BindingRegistry | `binding-registry` | HIGH | Registre des bindings |
| AnimationController | `framer-motion` | MEDIUM | Animations fluides |
| StateManager | `zustand-store` | HIGH | État global |
| useCanvas | `canvas-hook` | HIGH | Hook chargement Canvas |
| useInteraction | `interaction-hook` | HIGH | Hook exécution interactions |
| useRealtime | `realtime-hook` | MEDIUM | Hook données temps réel |

## Integration Guide

### Level 1: CentralController
```
src/Level1_CentralController/
├── SystemGateway.ts          → e:/Qodstaks/skills/system-initializer.ts
├── AuthGateway.ts           → e:/Qodstaks/skills/jwt-auth.ts + multi-tenant.ts
├── APIGateway.ts           → e:/Qodstaks/skills/api-router.ts
├── RateLimiter.ts          → e:/Qodstaks/skills/rate-limiter.ts
├── RequestValidator.ts     → e:/Qodstaks/skills/zod-validator.ts
└── ErrorHandler.ts         → e:/Qodstaks/skills/error-handler.ts
```

### Level 2: TransmissionNetwork
```
src/Level2_TransmissionNetwork/
├── WebSocketManager.ts     → e:/Qodstaks/skills/socket-io-manager.ts
├── EventBus.ts            → e:/Qodstaks/skills/event-bus.ts
├── SyncEngine.ts          → e:/Qodstaks/skills/data-sync.ts
├── NotificationHub.ts     → e:/Qodstaks/skills/notification-dispatcher.ts
├── RealtimeState.ts       → e:/Qodstaks/skills/shared-state.ts
└── PresenceTracker.ts     → e:/Qodstaks/skills/user-presence.ts
```

### Level 3: Substation
```
src/Level3_Substation/
├── CanvasProcessor.ts     → e:/Qodstaks/skills/canvas-processor.ts + json-parser.ts
├── InteractionMapper.ts   → e:/Qodstaks/skills/interaction-mapper.ts
├── PaymentService.ts      → e:/Qodstaks/skills/stripe-integration.ts
├── AudioTranscriber.ts    → e:/Qodstaks/skills/audio-transcriber.ts
├── WidgetSDKService.ts    → e:/Qodstaks/skills/widget-generator.ts
├── CronJobScheduler.ts    → e:/Qodstaks/skills/cron-scheduler.ts
├── FileUploadService.ts   → e:/Qodstaks/skills/file-uploader.ts
└── NotificationService.ts → e:/Qodstaks/skills/telegram-bot.ts + discord-webhook.ts
```

### Level 4: Microgrid
```
src/Level4_Microgrid/
├── DatabaseClient.ts      → e:/Qodstaks/skills/drizzle-orm.ts
├── RedisCache.ts         → e:/Qodstaks/skills/redis-client.ts
├── R2Storage.ts          → e:/Qodstaks/skills/cloudflare-r2.ts
├── SQLiteLocal.ts        → e:/Qodstaks/skills/sqlite-local.ts
├── DataReplicator.ts     → e:/Qodstaks/skills/data-replicator.ts
└── BackupManager.ts      → e:/Qodstaks/skills/backup-manager.ts
```

### Level 5: EndUser
```
src/Level5_EndUser/
├── canvas/
│   ├── CanvasRenderer.tsx → e:/Qodstaks/skills/canvas-renderer.tsx + hero-ui.tsx
│   └── StyleMapper.ts    → e:/Qodstaks/skills/css-to-tailwind.ts
├── engine/
│   ├── InteractionEngine.ts → e:/Qodstaks/skills/interaction-engine.ts
│   └── BindingRegistry.ts  → e:/Qodstaks/skills/binding-registry.ts
├── AnimationController.ts → e:/Qodstaks/skills/framer-motion.ts
├── StateManager.ts       → e:/Qodstaks/skills/zustand-store.ts
└── hooks/
    ├── useCanvas.ts      → e:/Qodstaks/skills/canvas-hook.ts
    ├── useInteraction.ts → e:/Qodstaks/skills/interaction-hook.ts
    └── useRealtime.ts    → e:/Qodstaks/skills/realtime-hook.ts
```

## Implementation Priority Order

### Phase 1: Core Rendering (Week 1-2)
1. **CanvasRenderer** + **StyleMapper** - Rendu pixel-perfect
2. **CanvasProcessor** - Parsing Canvas JSON
3. **InteractionEngine** - Bindings de base

### Phase 2: State & Communication (Week 3-4)
4. **StateManager** - État global
5. **WebSocketManager** + **EventBus** - Communication temps réel
6. **AuthGateway** - Authentification multi-tenant

### Phase 3: Enterprise Services (Week 5-6)
7. **PaymentService** - Intégration Stripe
8. **FileUploadService** - Stockage cloud
9. **NotificationService** - Notifications multi-canaux

### Phase 4: Optimization & Scale (Week 7-8)
10. **RedisCache** - Optimisation performances
11. **RateLimiter** - Protection API
12. **DataReplicator** - Scalabilité données

## Critical Dependencies
- **CanvasRenderer** dépend de **CanvasProcessor** et **StyleMapper**
- **InteractionEngine** dépend de **BindingRegistry** et **EventBus**
- **PaymentService** dépend de **AuthGateway** (multi-tenant)
- **WebSocketManager** dépend de **AuthGateway** (JWT validation)

## Skill Gaps Identified
1. **CSS-to-Tailwind Mapper** - Besoin d'un convertisseur CSS-in-JS → Tailwind
2. **Canvas JSON Validator** - Validation schéma Canvas spécifique
3. **Multi-tenant JWT** - Extension du JWT standard pour organisations/équipes
4. **Interaction Binding Registry** - Système extensible de bindings

## Quality Gates
- **Performance**: <100ms pour CanvasRenderer
- **Fidelity**: 100% matching CSS properties
- **Security**: Zero-trust entre niveaux Pentagon
- **Scalability**: Support 10K+ composants simultanés