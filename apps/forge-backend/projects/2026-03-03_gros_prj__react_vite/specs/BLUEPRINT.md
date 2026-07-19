# BLUEPRINT - LUXE Store E-commerce Platform (Standard Nuclear 2.0)

## 1. VISION & STRATEGIC POSITIONING

**Why This Project Exists:** LUXE Store is a premium e-commerce platform that transforms static Canvas designs into fully interactive, production-grade applications. The system bridges the gap between visual design tools and functional web applications through a sophisticated Canvas-to-Code engine.

**Competitive Edge:**
- **Design Fidelity:** Pixel-perfect translation from Canvas JSON to HeroUI components
- **Enterprise-Grade Interactions:** Full implementation of Bubble-style interactions (navigate, updateStore, showNotification, openModal)
- **Pentagon Architecture:** 5-layer separation ensures scalability to millions of users
- **Real-time Commerce:** Live inventory updates, collaborative shopping sessions
- **Multi-Channel Notifications:** Telegram, Discord, and push notifications

## 2. CORE TECHNICAL OBJECTIVES

### Functional Requirements:
1. **Canvas Rendering Engine:** Parse Canvas JSON and render HeroUI components with exact positioning
2. **Interaction System:** Implement all triggers (onClick, onMount) and bindings (navigate, updateStore, etc.)
3. **E-commerce Core:** Product catalog, shopping cart, checkout with Stripe
4. **Real-time Features:** Live inventory, collaborative product views
5. **Multi-tenant Admin:** Store management, analytics dashboard
6. **Audio Transcription:** Product review voice-to-text conversion
7. **Media Management:** R2/S3 uploads for product images
8. **Notification System:** Push, Telegram, Discord integrations
9. **Widget SDK:** Embeddable product widgets for external sites
10. **Cron Jobs:** Daily sales reports, inventory sync

### Non-Functional Requirements:
- **Latency:** <100ms for UI interactions, <500ms for API responses
- **Scalability:** Support 10,000 concurrent users, 1M products
- **Memory Hygiene:** <50MB heap usage per user session
- **Cross-platform:** Responsive design (mobile, tablet, desktop)
- **Uptime:** 99.9% SLA with multi-region failover

## 3. PENTAGON ARCHITECTURE 2.0

### Stack Selection: React (Vite) + Enterprise Extensions
**Decision Matrix:**
| Requirement | React (Vite) | Next.js | ExpoStack | Score |
|-------------|--------------|---------|-----------|-------|
| Canvas Engine | ✅ Excellent | ✅ Good | ⚠️ Complex | 9 |
| Real-time | ✅ WebSocket | ✅ Good | ✅ Excellent | 8 |
| Development Speed | ✅ Fastest | ✅ Fast | ⚠️ Medium | 9 |
| Mobile Support | ⚠️ Responsive | ⚠️ Responsive | ✅ Native | 7 |
| Enterprise Features | ✅ Extensible | ✅ Good | ✅ Excellent | 8 |
| **TOTAL** | **41** | **38** | **39** | |

**Winner:** React (Vite) - Best balance of development speed, Canvas rendering capability, and enterprise extensibility.

### Level 1: Central Controller (Gateway)
```
src/Level1_CentralController/
├── System.ts              # Core initialization & health checks
├── AuthGateway.ts         # JWT validation, rate limiting
├── APIGateway.ts          # Request routing & API versioning
├── RateLimiter.ts         # Token bucket implementation
└── SecurityMiddleware.ts  # CORS, XSS protection
```

### Level 2: Transmission Network (Events)
```
src/Level2_TransmissionNetwork/
├── WebSocketManager.ts    # Socket.IO server/client management
├── EventBus.ts            # Redis-based pub/sub for cross-service events
├── SyncEngine.ts          # Real-time data synchronization
├── NotificationHub.ts     # Unified notification dispatcher
└── WebhookDispatcher.ts   # External service integrations
```

### Level 3: Substation (Business Logic)
```
src/Level3_Substation/
├── features/
│   ├── auth/              # Authentication flows
│   ├── dashboard/         # Admin analytics
│   ├── products/          # Catalog management
│   ├── cart/             # Shopping cart logic
│   ├── checkout/         # Stripe integration
│   ├── audio/            # Transcription service
│   └── notifications/    # Multi-channel notifications
├── CanvasProcessor.ts     # JSON parsing & validation
├── InteractionMapper.ts   # Trigger→binding execution
├── PaymentService.ts      # Stripe payment processing
└── AudioTranscriber.ts   # Whisper/Web Speech API
```

### Level 4: Microgrid (Persistence)
```
src/Level4_IndustrialSupply/
├── shared/
│   ├── DatabaseClient.ts  # PostgreSQL connection pool
│   ├── RedisCache.ts      # Redis client with TTL management
│   ├── R2Storage.ts       # Cloudflare R2 file operations
│   └── SQLiteLocal.ts     # Offline-first local storage
├── models/               # Drizzle ORM schemas
└── migrations/           # Database versioning
```

### Level 5: EndUser (Frontend)
```
src/Level5_EndUser/
├── app/
│   ├── router.tsx        # React Router configuration
│   └── store/            # Zustand global state
├── components/
│   ├── shared/           # Reusable UI components
│   ├── canvas/
│   │   └── CanvasRenderer.tsx  # Core Canvas→HeroUI renderer
│   ├── products/         # Product cards, grids
│   ├── cart/            # Cart UI components
│   └── checkout/        # Checkout flow components
├── engine/
│   └── bindings/
│       └── InteractionProvider.tsx  # Interaction execution
├── hooks/               # Custom React hooks
├── services/            # API clients
├── App.tsx              # Root component
├── main.tsx             # Application entry point
└── index.css            # Global styles
```

## 4. NUCLEAR DOCUMENTATION PILLARS

### .tiger/LLMDOC/INTERFACE_CONTRACTS.md
```typescript
// Canvas JSON Schema
interface CanvasComponent {
  type: 'Navbar' | 'Card' | 'ProductCard' | 'Button' | 'Input';
  props: Record<string, any>;
  styles: CSSProperties;
  interactions?: {
    trigger: 'onClick' | 'onMount' | 'onHover' | 'onSubmit';
    binding: 'navigate' | 'updateStore' | 'showNotification' | 'openModal' | 'openUrl';
    target: string;
    payload?: any;
  }[];
}

// API Response Contracts
interface APIResponse<T> {
  data: T;
  meta: {
    timestamp: string;
    requestId: string;
    version: string;
  };
  errors?: APIError[];
}

// WebSocket Events
type WebSocketEvent = 
  | { type: 'INVENTORY_UPDATE'; productId: string; stock: number }
  | { type: 'CART_UPDATE'; userId: string; cart: Cart }
  | { type: 'NOTIFICATION'; channel: 'push' | 'telegram' | 'discord'; message: string };
```

### .tiger/LLMDOC/DATA_SCHEMA.md
```sql
-- PostgreSQL Schema (Drizzle ORM)
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  stock INTEGER DEFAULT 0,
  images JSONB, -- Array of R2 URLs
  canvas_spec JSONB, -- Original Canvas JSON
  tenant_id UUID REFERENCES tenants(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  telegram_chat_id VARCHAR(100),
  discord_webhook_url TEXT,
  push_subscription JSONB,
  tenant_id UUID REFERENCES tenants(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE interactions_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  component_type VARCHAR(50),
  trigger_type VARCHAR(50),
  binding_type VARCHAR(50),
  payload JSONB,
  timestamp TIMESTAMP DEFAULT NOW()
);
```

### .tiger/LLMDOC/UI_ATOMIC_CATALOG.md
```typescript
// Design Tokens
const designTokens = {
  colors: {
    primary: {
      50: '#f0f4ff',
      500: '#4f6ef7',
      900: '#1e2b8c'
    },
    background: '#0f172a',
    foreground: '#f8fafc'
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px'
  },
  glassmorphism: {
    backdrop: 'blur(12px) saturate(180%)',
    background: 'rgba(255, 255, 255, 0.05)'
  }
};

// Component Mapping
const componentMap = {
  Navbar: ({ logo, items }) => (
    <Navbar isBordered variant="sticky">
      <NavbarBrand>{logo}</NavbarBrand>
      <NavbarContent>
        {items.map(item => (
          <NavbarItem key={item.label}>
            <Link href={item.href}>{item.label}</Link>
          </NavbarItem>
        ))}
      </NavbarContent>
    </Navbar>
  ),
  ProductCard: ({ name, price, image }) => (
    <Card isBlurred className="border-none">
      <CardBody>
        <Image src={image} alt={name} className="rounded-lg" />
        <div className="mt-4">
          <h4 className="font-bold text-large">{name}</h4>
          <p className="text-primary-500 text-xl">${price}</p>
        </div>
      </CardBody>
      <CardFooter>
        <Button variant="shadow" color="primary" fullWidth>
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  )
};
```

### .tiger/LLMDOC/DECISION_LOG.md
| Decision | Alternatives Considered | Rationale | Trade-offs |
|----------|------------------------|-----------|------------|
| HeroUI over NextUI | NextUI, Chakra, MUI | HeroUI has better glassmorphism, dark theme defaults, and Canvas compatibility | Larger bundle size |
| Vite over Next.js | Next.js, Create React App | Faster HMR, better Canvas rendering performance, simpler WebSocket integration | Loses SSR benefits |
| Drizzle over Prisma | Prisma, TypeORM | Better TypeScript support, lighter runtime, easier migrations | Less mature ecosystem |
| Zustand over Redux | Redux Toolkit, Jotai | Simpler API, less boilerplate, better performance for frequent updates | Less devtools integration |
| Cloudflare R2 over AWS S3 | AWS S3, Google Cloud Storage | Zero egress fees, better CDN integration, simpler pricing | Less regional coverage |

### .tiger/LLMDOC/VALIDATION_CHECKLIST.md
- [ ] All Canvas components render pixel-perfect
- [ ] Every interaction trigger executes correct binding
- [ ] Stripe checkout completes successfully
- [ ] Real-time updates work across 10+ concurrent users
- [ ] Audio transcription accuracy >95%
- [ ] Notifications deliver to all channels within 5s
- [ ] R2 uploads handle files up to 100MB
- [ ] Cron jobs execute on schedule
- [ ] Admin UI loads in <2s with 10k products
- [ ] Mobile responsive down to 320px width

## 5. DATA MODELS (Extended)

### Product Model
```typescript
interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  stock: number;
  sku: string;
  images: {
    url: string;
    alt: string;
    width: number;
    height: number;
    storageKey: string; // R2 key
  }[];
  variants?: ProductVariant[];
  canvasSpec: CanvasComponent[]; // Original design
  tenantId: string;
  metadata: {
    createdAt: Date;
    updatedAt: Date;
    published: boolean;
    seo: {
      title: string;
      description: string;
      keywords: string[];
    };
  };
}

interface ProductVariant {
  id: string;
  name: string;
  priceAdjustment: number;
  sku: string;
  attributes: Record<string, string>; // { color: 'red', size: 'M' }
  stock: number;
}
```

### User & Tenant Model
```typescript
interface Tenant {
  id: string;
  name: string;
  slug: string;
  plan: 'starter' | 'pro' | 'enterprise';
  settings: {
    currency: string;
    timezone: string;
    language: string;
    notifications: {
      telegram: boolean;
      discord: boolean;
      push: boolean;
      email: boolean;
    };
  };
  billing: {
    stripeCustomerId: string;
    subscriptionId?: string;
    currentPeriodEnd: Date;
  };
}

interface User {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
  tenantId: string;
  role: 'admin' | 'editor' | 'viewer';
  preferences: {
    theme: 'dark' | 'light' | 'auto';
    notifications: UserNotificationSettings;
  };
  integrations: {
    telegram?: {
      chatId: string;
      username?: string;
    };
    discord?: {
      webhookUrl: string;
      userId?: string;
    };
    push?: PushSubscription;
  };
}
```

### Interaction Logging Model
```typescript
interface InteractionEvent {
  id: string;
  sessionId: string;
  userId?: string;
  tenantId: string;
  timestamp: Date;
  
  // Canvas Context
  canvasId: string;
  componentType: string;
  componentId: string;
  
  // Interaction Details
  trigger: 'onClick' | 'onMount' | 'onHover' | 'onSubmit' | 'onChange';
  binding: 'navigate' | 'updateStore' | 'showNotification' | 'openModal' | 'openUrl' | 'apiCall';
  target: string;
  payload: any;
  
  // Execution Context
  duration: number; // ms
  success: boolean;
  error?: string;
  
  // Analytics
  userAgent: string;
  screenSize: { width: number; height: number };
  location?: { x: number; y: number }; // Click coordinates
}
```

## 6. TECH STACK SELECTION (Detailed Justification)

### Frontend Layer
```json
{
  "framework": "React 18",
  "bundler": "Vite 5",
  "language": "TypeScript 5.3",
  "ui": "@heroui/react",
  "animation": "framer-motion",
  "styling": "Tailwind CSS",
  "icons": "lucide-react",
  "state": "zustand",
  "routing": "react-router-dom",
  "forms": "react-hook-form + zod"
}
```

**Justification:**
- **React 18:** Concurrent features essential for real-time updates
- **Vite 5:** Lightning-fast HMR crucial for Canvas design iteration
- **HeroUI:** Native glassmorphism, perfect dark theme, Canvas-compatible components
- **Framer Motion:** Professional animations for interactions
- **Zustand:** Simple yet powerful state management for frequent updates

### Backend Layer
```json
{
  "runtime": "Node.js 20",
  "framework": "Hono",
  "websockets": "Socket.IO",
  "database": "PostgreSQL 16 + Drizzle ORM",
  "cache": "Redis 7",
  "storage": "Cloudflare R2",
  "payments": "Stripe",
  "audio": "Whisper API + Web Speech API",
  "cron": "node-cron",
  "email": "Resend"
}
```

**Justification:**
- **Hono:** Ultra-fast HTTP server, perfect for API gateway
- **Socket.IO:** Battle-tested real-time communication
- **Drizzle ORM:** Type-safe database operations, automatic migrations
- **Cloudflare R2:** Zero egress fees for media storage
- **Whisper API:** Best-in-class audio transcription accuracy

### DevOps & Infrastructure
```json
{
  "hosting": "Cloudflare Workers + Pages",
  "ci/cd": "GitHub Actions",
  "monitoring": "Sentry + Logflare",
  "notifications": "Telegram Bot API + Discord Webhooks + Web Push API",
  "analytics": "PostHog",
  "testing": "Vitest + Playwright",
  "container": "Docker"
}
```

## 7. IMPLEMENTATION ROADMAP

### Phase 1: Foundation (Week 1-2)
1. Set up Vite + React + TypeScript base
2. Implement CanvasRenderer with HeroUI mapping
3. Create InteractionProvider with basic bindings
4. Set up PostgreSQL + Drizzle schemas

### Phase 2: Core Commerce (Week 3-4)
1. Product catalog with R2 image uploads
2. Shopping cart with real-time sync
3. Stripe checkout integration
4. Basic admin dashboard

### Phase 3: Advanced Features (Week 5-6)
1. Audio transcription for product reviews
2. Multi-channel notification system
3. Widget SDK for external embedding
4. Cron jobs for automated reports

### Phase 4: Polish & Scale (Week 7-8)
1. Performance optimization (code splitting, lazy loading)
2. Comprehensive testing suite
3. Monitoring & alerting setup
4. Documentation finalization

## 8. SECURITY IMPLEMENTATION

### Authentication & Authorization
```typescript
// JWT-based auth with multi-tenant isolation
interface AuthPayload {
  userId: string;
  tenantId: string;
  role: string;
  permissions: string[];
  exp: number;
}

// Rate limiting per tenant
const rateLimiter = new TokenBucket({
  capacity: 100, // requests
  refillRate: 10 // per second
});
```

### Data Protection
- **Encryption:** AES-256 for sensitive data at rest
- **TLS 1.3:** All