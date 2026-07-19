# SKILLS MAP - v3canvas

## Priority Matrix
| Component | Skill | Priority | Usage |
|-----------|-------|----------|-------|
| Canvas Parser | JSON Schema Validation | HIGH | Validate Canvas JSON structure before parsing |
| Canvas Parser | AST Transformation | HIGH | Convert Canvas JSON to React component AST |
| Interaction Engine | Event-Driven Architecture | HIGH | Handle component triggers and bindings |
| State Management | Zustand/State Machines | HIGH | Global and local state for Canvas instances |
| Component Generation | React Component Factory | HIGH | Generate React components from AST |
| Styling Engine | Tailwind CSS Integration | HIGH | Convert Canvas styles to Tailwind classes |
| Real-time Updates | WebSocket Management | MEDIUM | Live Canvas updates and collaboration |
| Payment Integration | Stripe SDK | MEDIUM | Payment processing for premium features |
| Notifications | Push Notification Service | MEDIUM | User notifications and alerts |
| Performance | Memoization & Optimization | HIGH | Ensure <100ms render times |
| Error Handling | Graceful Error Boundaries | MEDIUM | Handle parsing and runtime errors |
| Testing | Component Testing | HIGH | Ensure pixel-perfect rendering |
| Documentation | TypeScript Interfaces | HIGH | Strict typing for all Canvas contracts |
| Security | Input Sanitization | HIGH | Prevent XSS in Canvas JSON parsing |
| Caching | Memory Optimization | MEDIUM | Keep <5MB footprint per instance |

## Integration Guide

### Level 1: Gateway
```
src/gateway/canvas-parser/
├── CanvasValidator.ts          # JSON Schema Validation skill
├── ASTTransformer.ts          # AST Transformation skill
├── ComponentGenerator.ts      # React Component Factory skill
└── SchemaTypes.ts            # TypeScript Interfaces skill

src/gateway/api-client/
├── StripeClient.ts           # Stripe SDK skill
├── NotificationClient.ts     # Push Notification Service skill
└── WebSocketClient.ts       # WebSocket Management skill

src/gateway/router/
├── NavigationHandler.ts      # Event-Driven Architecture skill
└── RouteValidator.ts        # Input Sanitization skill
```

### Level 2: Transmission
```
src/transmission/event-bus/
├── EventEmitter.ts           # Event-Driven Architecture skill
├── PubSubManager.ts         # Event-Driven Architecture skill
└── InteractionDispatcher.ts # Event-Driven Architecture skill

src/transmission/websocket-manager/
├── SocketService.ts         # WebSocket Management skill
├── RealTimeSync.ts         # WebSocket Management skill
└── ConnectionManager.ts    # Graceful Error Boundaries skill

src/transmission/notification-service/
├── PushHandler.ts          # Push Notification Service skill
├── ToastManager.ts        # Push Notification Service skill
└── NotificationQueue.ts   # Memory Optimization skill
```

### Level 3: Substation
```
src/substation/interaction-engine/
├── TriggerHandler.ts       # Event-Driven Architecture skill
├── BindingExecutor.ts     # Event-Driven Architecture skill
└── InteractionValidator.ts # Input Sanitization skill

src/substation/state-manager/
├── CanvasStore.ts         # Zustand/State Machines skill
├── GlobalState.ts        # Zustand/State Machines skill
└── StateOptimizer.ts     # Memoization & Optimization skill

src/substation/validation-service/
├── CanvasSchemaValidator.ts # JSON Schema Validation skill
└── StyleValidator.ts      # Tailwind CSS Integration skill
```

### Level 4: Microgrid
```
src/microgrid/canvas-store/
├── CanvasRepository.ts    # Memory Optimization skill
├── CacheManager.ts       # Memory Optimization skill
└── PersistenceLayer.ts   # Graceful Error Boundaries skill

src/microgrid/session-manager/
├── SessionService.ts     # Zustand/State Machines skill
├── AuthHandler.ts       # Input Sanitization skill
└── UserContext.ts      # TypeScript Interfaces skill
```

### Level 5: EndUser
```
src/enduser/components/
├── GeneratedComponent.tsx # React Component Factory skill
├── CanvasRenderer.tsx    # AST Transformation skill
└── InteractiveElement.tsx # Event-Driven Architecture skill

src/enduser/hooks/
├── useCanvasParser.ts    # JSON Schema Validation skill
├── useInteraction.ts     # Event-Driven Architecture skill
├── useOptimizedRender.ts # Memoization & Optimization skill
└── useStripePayment.ts  # Stripe SDK skill

src/enduser/contexts/
├── CanvasContext.tsx     # Zustand/State Machines skill
├── ThemeContext.tsx     # Tailwind CSS Integration skill
└── NotificationContext.tsx # Push Notification Service skill
```

## Skill Implementation Details

### HIGH PRIORITY SKILLS

**JSON Schema Validation**
- Location: `src/gateway/canvas-parser/CanvasValidator.ts`
- Purpose: Validate incoming Canvas JSON against strict schema
- Implementation: Use `ajv` or `zod` for runtime validation
- Integration: First step in Canvas parsing pipeline

**AST Transformation**
- Location: `src/gateway/canvas-parser/ASTTransformer.ts`
- Purpose: Convert validated JSON to React component AST
- Implementation: Recursive tree traversal with type guards
- Integration: Second step after validation

**React Component Factory**
- Location: `src/gateway/canvas-parser/ComponentGenerator.ts`
- Purpose: Generate React components from AST
- Implementation: Factory pattern with component registry
- Integration: Final step in parsing pipeline

**Event-Driven Architecture**
- Location: `src/transmission/event-bus/`
- Purpose: Handle all component interactions
- Implementation: Pub/Sub pattern with typed events
- Integration: Connects all interaction triggers to bindings

**Zustand/State Machines**
- Location: `src/substation/state-manager/`
- Purpose: Manage application state predictably
- Implementation: Zustand stores with XState for complex flows
- Integration: Central state management for all Canvas instances

**Tailwind CSS Integration**
- Location: `src/enduser/contexts/ThemeContext.tsx`
- Purpose: Ensure pixel-perfect styling
- Implementation: CSS-in-JS with Tailwind class mapping
- Integration: Style transformation in component generation

### MEDIUM PRIORITY SKILLS

**WebSocket Management**
- Location: `src/transmission/websocket-manager/`
- Purpose: Real-time Canvas updates
- Implementation: Socket.io with reconnection logic
- Integration: Optional feature for collaborative editing

**Stripe SDK**
- Location: `src/gateway/api-client/StripeClient.ts`
- Purpose: Payment processing
- Implementation: Stripe Elements with React hooks
- Integration: User-confirmed premium feature

**Push Notification Service**
- Location: `src/transmission/notification-service/`
- Purpose: User alerts and updates
- Implementation: Web Push API with service worker
- Integration: User-confirmed feature

**Memory Optimization**
- Location: `src/microgrid/canvas-store/CacheManager.ts`
- Purpose: Keep memory footprint <5MB
- Implementation: LRU cache with memory monitoring
- Integration: Critical for scalability to 10,000+ instances

## Skill Dependencies

```
JSON Schema Validation → AST Transformation → React Component Factory
Event-Driven Architecture ←→ Zustand/State Machines
Tailwind CSS Integration → React Component Factory
WebSocket Management → Event-Driven Architecture
Stripe SDK → Event-Driven Architecture
Push Notification Service → Event-Driven Architecture
Memory Optimization → All storage components
```

## Testing Strategy

1. **Unit Tests**: Each skill module independently tested
2. **Integration Tests**: Skill combinations tested together
3. **Performance Tests**: Ensure <100ms render times
4. **Memory Tests**: Verify <5MB footprint per instance
5. **Security Tests**: Input validation and sanitization

## Development Priority Order

1. **Week 1-2**: Core parsing pipeline (HIGH priority skills)
2. **Week 3-4**: Interaction engine and state management
3. **Week 5-6**: Styling and component rendering
4. **Week 7-8**: Real-time and notification features
5. **Week 9-10**: Performance optimization and testing

This skills map ensures that v3canvas achieves its vision of transforming JSON Canvas definitions into production-ready React applications with enterprise-grade architecture and pixel-perfect fidelity.