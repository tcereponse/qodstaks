# BLUEPRINT - v4canvas (Standard Nuclear 2.0)

## 1. VISION & STRATEGIC POSITIONING

**Why v4canvas?**  
v4canvas transforms static UI design specifications (from tools like Obsidian Canvas) into fully functional, production-ready web applications with zero manual translation. It bridges the gap between visual design and implementation by automatically generating React components with complete interactivity, state management, and backend integration.

**Competitive Edge:**
- **Zero-Translation Design**: Pixel-perfect implementation from canvas specifications
- **Auto-Interactive Components**: Canvas interaction definitions become functional React logic
- **Enterprise Scalability**: Pentagon architecture ensures system grows with complexity
- **Production-Ready Output**: Generates deployable code, not prototypes

## 2. CORE TECHNICAL OBJECTIVES

### Functional Requirements:
1. **Canvas-to-Component Engine**: Parse JSON Canvas specifications into React components
2. **Interaction Runtime**: Execute canvas-defined interactions (navigation, modals, API calls)
3. **Visual Fidelity**: 100% CSS property matching from canvas styles
4. **Component Library Integration**: Seamless shadcn/ui + Tailwind CSS implementation
5. **User-Confirmed Features**: Stripe, push notifications, realtime, admin UI

### Non-Functional Requirements:
- **Latency**: <100ms for component rendering and interaction execution
- **Scalability**: Support 10,000+ canvas nodes with efficient rendering
- **Memory Hygiene**: Implement React.memo, useCallback, and virtualization
- **Cross-Platform**: Web-first with responsive design principles

## 3. PENTAGON ARCHITECTURE 2.0

### Level 1: Gateway (UI/API Layer)
```
src/gateway/
├── api/                    # External API integrations
│   ├── stripe/
│   ├── push-notifications/
│   └── realtime/
├── router/                # React Router configuration
│   ├── routes.tsx
│   └── navigation.ts
└── middleware/            # Request/response interceptors
    ├── auth.ts
    └── error-handler.ts
```

### Level 2: Transmission (Events/Sockets)
```
src/transmission/
├── events/                # Event bus system
│   ├── EventEmitter.ts
│   └── eventTypes.ts
├── websocket/            # Real-time communication
│   ├── WebSocketManager.ts
│   └── channels.ts
└── pubsub/               # Publish-subscribe pattern
    └── PubSubService.ts
```

### Level 3: Substation (Business Logic)
```
src/substation/
├── canvas-engine/        # Canvas parsing and component generation
│   ├── CanvasParser.ts
│   ├── ComponentGenerator.ts
│   └── StyleTransformer.ts
├── interaction-engine/   # Interaction execution
│   ├── InteractionExecutor.ts
│   ├── bindings/         # navigate, updateStore, etc.
│   └── triggers/         # onClick, onMount, etc.
└── business/
    ├── payment/          # Stripe logic
    ├── notification/     # Push notification logic
    └── admin/            # Admin business rules
```

### Level 4: Microgrid (Data/Persistence)
```
src/microgrid/
├── store/                # State management
│   ├── canvasStore.ts    # Canvas state
│   ├── userStore.ts      # User state
│   └── notificationStore.ts
├── database/             # Data models and access
│   ├── models/
│   ├── repositories/
│   └── migrations/
└── cache/               # Caching layer
    └── RedisClient.ts
```

### Level 5: EndUser (Frontend State)
```
src/enduser/
├── components/           # Generated and custom components
│   ├── ui/              # shadcn/ui components
│   ├── canvas/          # Canvas-specific components
│   └── layouts/         # Page layouts
├── hooks/               # Custom React hooks
│   ├── useCanvas.ts
│   ├── useInteraction.ts
│   └── useRealtime.ts
└── pages/               # Application pages
    ├── Home.tsx
    ├── Admin.tsx
    └── CanvasView.tsx
```

## 4. NUCLEAR DOCUMENTATION PILLARS

### .tiger/LLMDOC/INTERFACE_CONTRACTS.md
```typescript
// Canvas Component Interface
interface CanvasComponent {
  type: string;
  props: Record<string, any>;
  styles: CSSProperties;
  interactions?: CanvasInteraction[];
}

// Canvas Interaction Interface
interface CanvasInteraction {
  trigger: 'onClick' | 'onMount' | 'onHover' | 'onSubmit';
  binding: 'navigate' | 'updateStore' | 'showNotification' | 'openModal' | 'openUrl';
  target: string;
  payload?: Record<string, any>;
}

// API Response Contracts
interface ApiResponse<T> {
  data: T;
  error: string | null;
  timestamp: string;
}
```

### .tiger/LLMDOC/DATA_SCHEMA.md
```sql
-- Canvas Schema
CREATE TABLE canvases (
  id UUID PRIMARY KEY,
  name VARCHAR(255),
  json_data JSONB NOT NULL,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

-- User Schema
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE,
  stripe_customer_id VARCHAR(255),
  notification_token VARCHAR(512),
  created_at TIMESTAMP
);

-- Interaction Log Schema
CREATE TABLE interaction_logs (
  id UUID PRIMARY KEY,
  canvas_id UUID REFERENCES canvases(id),
  component_id VARCHAR(255),
  interaction_type VARCHAR(50),
  executed_at TIMESTAMP
);
```

### .tiger/LLMDOC/UI_ATOMIC_CATALOG.md
```yaml
Design Tokens:
  colors:
    primary: "#0f172a"
    secondary: "rgba(255, 255, 255, 0.1)"
    text: "#e2e8f0"
  
  spacing:
    unit: 4px
    padding: "128px 18px"
    margin: "18px"
  
  effects:
    backdropFilter: "blur(10px)"
    gradients:
      button: "linear-gradient(221deg, rgba(255, 255, 255, 0.1), #0f172a)"

Component Mapping:
  Button:
    base: "shadcn/ui Button"
    variants: "ghost, outline, secondary"
    canvas_props: ["children", "onClick", "position", "background"]
```

### .tiger/LLMDOC/DECISION_LOG.md
| Decision | Alternatives Considered | Rationale | Trade-offs |
|----------|------------------------|-----------|------------|
| shadcn/ui over MUI | MUI, Chakra UI, Radix Primitives | Better Tailwind integration, unstyled components for canvas override | Less built-in styling, more configuration |
| Vite over Next.js | Next.js, Create React App | Faster dev server, simpler canvas-focused SPA | Less SSR capabilities |
| Pentagon Architecture | MVC, Clean Architecture, Hexagonal | Better separation for canvas parsing vs rendering | More boilerplate, steeper learning curve |
| Zustand over Redux | Redux Toolkit, Jotai, Recoil | Simpler API, less boilerplate for canvas state | Smaller ecosystem |

### .tiger/LLMDOC/VALIDATION_CHECKLIST.md
- [ ] All canvas styles map to Tailwind classes or inline styles
- [ ] Every interaction binding has corresponding implementation
- [ ] No TODO comments in production code
- [ ] All TypeScript strict mode checks pass
- [ ] Canvas parsing handles edge cases (null styles, missing props)
- [ ] Real-time updates propagate correctly
- [ ] Push notifications work in supported browsers
- [ ] Stripe integration handles all payment states
- [ ] Admin UI has proper access controls

## 5. DATA MODELS

### Canvas Model
```typescript
interface CanvasModel {
  id: string;
  name: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    version: number;
  };
}

interface CanvasNode {
  id: string;
  type: 'button' | 'text' | 'input' | 'container';
  position: { x: number; y: number };
  styles: Record<string, string | number>;
  props: Record<string, any>;
  interactions: CanvasInteraction[];
  children?: CanvasNode[];
}
```

### User Model
```typescript
interface UserModel {
  id: string;
  email: string;
  preferences: {
    theme: 'light' | 'dark';
    notifications: boolean;
  };
  subscription: {
    plan: 'free' | 'pro' | 'enterprise';
    stripeCustomerId: string;
    currentPeriodEnd: Date;
  };
  notificationToken?: string;
}
```

### Interaction Log Model
```typescript
interface InteractionLogModel {
  id: string;
  userId: string;
  canvasId: string;
  componentId: string;
  interactionType: string;
  payload: Record<string, any>;
  timestamp: Date;
  result: 'success' | 'error';
  errorMessage?: string;
}
```

## 6. TECH STACK SELECTION

### Selected Stack: React (Vite)
**Decision Matrix:**

| Criteria | React (Vite) | Next.js | ExpoStack |
|----------|--------------|---------|-----------|
| Canvas Focus | ✅ Excellent | ⚠️ Overkill | ❌ Mobile-focused |
| Development Speed | ✅ Instant HMR | ✅ Good | ⚠️ Slower |
| Bundle Size | ✅ Optimal | ⚠️ Larger | ❌ Much larger |
| Canvas Rendering | ✅ Direct DOM | ✅ Good | ⚠️ Native bridge |
| Real-time Support | ✅ WebSocket | ✅ Same | ✅ Same |
| Admin UI Complexity | ✅ Suitable | ✅ Better | ⚠️ Complex |

**Justification:**  
Vite provides the fastest development experience for a canvas-focused SPA. React's component model perfectly matches canvas node hierarchy. The simple architecture aligns with canvas parsing requirements while maintaining scalability through Pentagon layers.

### Stack Implementation Details:

#### Frontend (React + Vite)
```
src/
├── App.tsx                    # Root component with router
├── main.tsx                   # Entry point
├── components/
│   ├── ui/                    # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   └── dialog.tsx
│   ├── canvas/
│   │   ├── CanvasRenderer.tsx
│   │   ├── CanvasNode.tsx
│   │   └── CanvasInteractions.tsx
│   └── layouts/
│       ├── MainLayout.tsx
│       └── AdminLayout.tsx
├── pages/
│   ├── Home.tsx
│   ├── CanvasEditor.tsx
│   ├── AdminDashboard.tsx
│   └── Settings.tsx
├── hooks/
│   ├── useCanvasEngine.ts
│   ├── useStripePayment.ts
│   ├── usePushNotifications.ts
│   └── useRealtimeUpdates.ts
├── lib/
│   ├── utils/
│   │   ├── canvasParser.ts
│   │   ├── styleTransformer.ts
│   │   └── interactionExecutor.ts
│   ├── api/
│   │   ├── stripeClient.ts
│   │   ├── notificationClient.ts
│   │   └── realtimeClient.ts
│   └── stores/
│       ├── canvasStore.ts
│       ├── userStore.ts
│       └── notificationStore.ts
└── styles/
    ├── globals.css           # Tailwind imports
    └── canvas-styles.css     # Canvas-specific styles
```

#### Backend (Node.js + Express)
```
server/
├── src/
│   ├── index.ts              # Server entry
│   ├── config/
│   │   ├── env.ts
│   │   └── constants.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   ├── validation.ts
│   │   └── errorHandler.ts
│   ├── routes/
│   │   ├── canvas/
│   │   │   ├── parse.ts
│   │   │   ├── save.ts
│   │   │   └── render.ts
│   │   ├── stripe/
│   │   │   ├── webhook.ts
│   │   │   ├── checkout.ts
│   │   │   └── subscriptions.ts
│   │   ├── notifications/
│   │   │   ├── register.ts
│   │   │   ├── send.ts
│   │   │   └── webpush.ts
│   │   ├── realtime/
│   │   │   ├── websocket.ts
│   │   │   └── presence.ts
│   │   └── admin/
│   │       ├── users.ts
│   │       ├── analytics.ts
│   │       └── system.ts
│   ├── services/
│   │   ├── CanvasService.ts
│   │   ├── StripeService.ts
│   │   ├── NotificationService.ts
│   │   └── RealtimeService.ts
│   ├── models/
│   │   ├── Canvas.ts
│   │   ├── User.ts
│   │   └── InteractionLog.ts
│   └── utils/
│       ├── validators.ts
│       ├── logger.ts
│       └── encryption.ts
├── package.json
└── tsconfig.json
```

## 7. USER-CONFIRMED FEATURE IMPLEMENTATION

### Stripe Integration
**Tech Stack:** Stripe.js, @stripe/stripe-js, stripe Node SDK  
**Data Model Impact:** User model adds stripe_customer_id, subscription fields  
**API Endpoints:**
- `POST /api/stripe/create-checkout` - Create payment session
- `POST /api/stripe/webhook` - Handle Stripe events
- `GET /api/stripe/subscription` - Get user subscription status

**File Structure:**
```
src/lib/api/stripeClient.ts
server/src/services/StripeService.ts
server/src/routes/stripe/
```

### Push Notifications
**Tech Stack:** Web Push API, web-push library, Service Worker  
**Data Model Impact:** User model adds notification_token field  
**API Endpoints:**
- `POST /api/notifications/register` - Register device for push
- `POST /api/notifications/send` - Send notification (admin)
- `GET /api/notifications/public-key` - Get VAPID public key

**File Structure:**
```
public/sw.js (Service Worker)
src/hooks/usePushNotifications.ts
server/src/services/NotificationService.ts
```

### Real-time Features
**Tech Stack:** Socket.IO, Redis for pub/sub  
**Data Model Impact:** Canvas model adds realtime collaboration fields  
**API Endpoints:**
- WebSocket connection at `/socket.io/`
- `POST /api/realtime/join-canvas` - Join canvas collaboration room
- `POST /api/realtime/broadcast` - Broadcast canvas updates

**File Structure:**
```
src/hooks/useRealtimeUpdates.ts
server/src/services/RealtimeService.ts
server/src/utils/WebSocketManager.ts
```

### Admin UI
**Tech Stack:** React Admin, custom dashboard components  
**Data Model Impact:** User model adds role field, admin-specific tables  
**API Endpoints:**
- `GET /api/admin/users` - List all users
- `GET /api/admin/analytics` - System analytics
- `POST /api/admin/broadcast` - Send admin notifications

**File Structure:**
```
src/pages/AdminDashboard.tsx
src/components/admin/
server/src/routes/admin/
```

## 8. IMPLEMENTATION ROADMAP

### Phase 1: Core Canvas Engine (Week 1-2)
1. Set up Vite + React + TypeScript + Tailwind
2. Install shadcn/ui and configure components
3. Implement CanvasParser for JSON Canvas format
4. Create CanvasRenderer component
5. Basic interaction bindings (navigate, openUrl)

### Phase 2: State & Real-time (Week 3-4)
1. Implement Zustand stores for canvas state
2. Set up Socket.IO for real-time collaboration
3. Add presence tracking (who's editing)
4. Implement undo/redo with canvas state

### Phase 3: User Features (Week 5-6)
1. User authentication system
2. Canvas saving/loading from backend
3. Stripe integration for payments
4. Push notification registration

### Phase 4: Admin & Polish (Week 7-8)
1. Admin dashboard with analytics
2. User management interface
3. Performance optimizations (virtualization)
4. Comprehensive testing and deployment

## 9. DEPLOYMENT ARCHITECTURE

```
Cloud Provider: Vercel (Frontend) + Railway/Render (Backend)
Database: PostgreSQL (Primary) + Redis (Cache/WebSocket)
File Storage: Cloudflare R2 (Canvas assets)
CDN: Cloudflare for static assets
Monitoring: Sentry + Logtail
```

## 10. SECURITY CONSIDERATIONS

1. **Canvas Input Sanitization**: All canvas JSON validated and sanitized
2. **Interaction Security**: Rate limiting on interaction execution
3. **Payment Security**: Stripe Elements for PCI compliance
4. **WebSocket Security**: Authentication on connection, message validation
5. **Admin Access**: Role-based access control (RBAC)

---

**NUCLEAR VALIDATION COMPLETE**  
*All directives implemented. Zero TODO. Architecture ready for implementation.*