# BLUEPRINT - LUXE Store E-Commerce Platform (Standard Nuclear 2.0)

## 1. VISION & STRATEGIC POSITIONING

### 1.1 Market Position
LUXE Store is a premium e-commerce platform specializing in high-end athletic footwear and accessories. The platform differentiates itself through:
- **Canvas-First Design Philosophy**: Every UI element is programmatically defined via Canvas JSON specifications, enabling real-time design updates without code deploys
- **Enterprise-Grade Interactivity**: Full implementation of interaction bindings (navigate, updateStore, showNotification, openModal) transforms static designs into fully functional applications
- **Pentagon Architecture**: Five-tier distributed system enabling independent scaling of UI, business logic, and data layers

### 1.2 Competitive Edge
- **Design-to-Code Fidelity**: 100% visual fidelity between Canvas specifications and rendered UI
- **Real-time Personalization**: Live product recommendations based on user interaction patterns
- **Multi-Channel Commerce**: Unified inventory across web, mobile, and physical POS systems
- **Enterprise Resilience**: Each Pentagon level can fail independently without cascading system collapse

## 2. CORE TECHNICAL OBJECTIVES

### 2.1 Functional Requirements (Validated)
1. **Canvas Rendering Engine**: Parse and render Canvas JSON specifications with pixel-perfect accuracy
2. **Interaction Binding System**: Implement all triggers (onClick, onMount, onSubmit) and bindings (navigate, updateStore, showNotification, openModal)
3. **E-Commerce Core**: Product catalog, shopping cart, checkout, order management
4. **User Authentication**: Multi-tenant auth with role-based access control (customer, admin, vendor)
5. **Payment Processing**: Stripe integration with support for subscriptions and one-time payments
6. **Real-time Features**: Live inventory updates, chat support, collaborative shopping
7. **Media Processing**: Audio transcription for product videos, image optimization
8. **Notifications**: Push notifications (web), Telegram, Discord, email
9. **Storage**: Cloudflare R2 for media, S3-compatible uploads
10. **Admin Dashboard**: Complete CRUD operations, analytics, user management
11. **Widget SDK**: Embeddable product widgets for third-party sites
12. **Cron Jobs**: Automated inventory sync, email campaigns, analytics aggregation
13. **Monitoring & Observability**: Performance metrics, error tracking, user analytics

### 2.2 Non-Functional Requirements
- **Latency**: <100ms for UI interactions, <500ms for API responses
- **Scalability**: Support 10,000 concurrent users, 1M products
- **Availability**: 99.95% uptime with multi-region failover
- **Security**: GDPR/CCPA compliant, PCI DSS Level 1 for payments
- **Memory**: <50MB initial bundle, <200MB runtime memory
- **Cross-platform**: Web (React), Mobile (React Native via shared components)

## 3. PENTAGON ARCHITECTURE 2.0

### 3.1 Level 1: Central Controller (Gateway)
**Purpose**: API Gateway, Authentication, Rate Limiting, Load Balancing

**Modules:**
```
src/Level1_CentralController/
├── System.ts              # System health monitoring
├── AuthGateway.ts         # JWT validation, multi-tenant auth
├── APIGateway.ts          # Request routing, versioning
├── RateLimiter.ts         # Token bucket rate limiting
└── SecurityMiddleware.ts  # CORS, CSRF, XSS protection
```

**Tech Justification**: 
- **Hono** for edge-ready API routing with TypeScript-first approach
- **Redis** for distributed rate limiting and session storage
- **Cloudflare Workers** for global edge deployment

### 3.2 Level 2: Transmission Network (Events)
**Purpose**: Real-time communication, WebSocket management, Event distribution

**Modules:**
```
src/Level2_TransmissionNetwork/
├── WebSocketManager.ts    # Socket.IO server with Redis adapter
├── EventBus.ts           # Pub/Sub system for cross-service events
├── SyncEngine.ts         # Real-time data synchronization
├── NotificationHub.ts    # Unified notification dispatcher
└── MessageQueue.ts       # RabbitMQ integration for async jobs
```

**Tech Justification**:
- **Socket.IO** with Redis adapter for horizontal scaling
- **RabbitMQ** for guaranteed message delivery
- **Server-Sent Events** for fallback real-time communication

### 3.3 Level 3: Substation (Business Logic)
**Purpose**: Core business rules, Payment processing, Media transformation

**Modules:**
```
src/Level3_Substation/
├── features/
│   ├── auth/             # User authentication flows
│   ├── dashboard/        # Admin dashboard logic
│   ├── products/         # Product catalog management
│   ├── cart/            # Shopping cart operations
│   ├── orders/          # Order processing pipeline
│   └── payments/        # Stripe integration
├── CanvasProcessor.ts    # Canvas JSON parsing and validation
├── InteractionMapper.ts  # Maps Canvas interactions to code
├── PaymentService.ts    # Stripe + PayPal + local payments
├── AudioTranscriber.ts  # Whisper.js for video transcription
├── ImageOptimizer.ts    # Sharp.js for image processing
└── WidgetSDK.ts         # Third-party widget generation
```

**Tech Justification**:
- **Stripe** for global payment processing with 3D Secure
- **Whisper.js** for client-side audio transcription (privacy-first)
- **Sharp.js** for serverless image optimization

### 3.4 Level 4: Microgrid (Data/Persistence)
**Purpose**: Data storage, Caching, File uploads, Offline sync

**Modules:**
```
src/Level4_IndustrialSupply/
├── shared/
│   ├── DatabaseClient.ts # Drizzle ORM with connection pooling
│   ├── RedisCache.ts    # Redis for session and product cache
│   ├── R2Storage.ts     # Cloudflare R2 for media storage
│   ├── SQLiteLocal.ts   # Local DB for offline PWA
│   └── SearchEngine.ts  # MeiliSearch for product search
└── models/              # Shared TypeScript interfaces
```

**Tech Justification**:
- **PostgreSQL** with **Drizzle ORM** for type-safe queries
- **Cloudflare R2** for cost-effective media storage ($0.015/GB)
- **SQLite** via **expo-sqlite** for mobile offline support
- **MeiliSearch** for sub-50ms product search

### 3.5 Level 5: EndUser (Frontend)
**Purpose**: UI rendering, State management, User interactions

**Modules:**
```
src/Level5_EndUser/
├── app/
│   ├── router.tsx       # React Router with code splitting
│   └── store/           # Zustand stores for global state
├── components/
│   ├── shared/          # Reusable UI components
│   ├── canvas/
│   │   └── CanvasRenderer.tsx  # Renders Canvas JSON to HeroUI
│   └── features/        # Feature-specific components
├── engine/
│   └── bindings/
│       └── InteractionEngine.ts # Handles all Canvas interactions
├── hooks/               # Custom React hooks
├── utils/               # Helper functions
├── App.tsx              # Root component with providers
├── main.tsx             # Entry point with Vite
└── index.css            # Global Tailwind styles
```

**Tech Justification**:
- **React 18** with concurrent features for smooth UI
- **HeroUI** (@heroui/react) for premium design system
- **framer-motion** for 60fps animations
- **Zustand** for lightweight, scalable state management
- **Vite 5** for sub-second HMR and optimized builds

## 4. NUCLEAR DOCUMENTATION PILLARS

### 4.1 `.tiger/LLMDOC/INTERFACE_CONTRACTS.md`
```typescript
// Canvas JSON Specification
interface CanvasComponent {
  type: 'Navbar' | 'Card' | 'ProductCard' | 'Button' | 'Input';
  props: Record<string, any>;
  styles: CSSProperties;
  interactions?: Array<{
    trigger: 'onClick' | 'onMount' | 'onSubmit' | 'onChange';
    binding: 'navigate' | 'updateStore' | 'showNotification' | 'openModal';
    target: string;
    payload?: any;
  }>;
}

// API Response Contract
interface APIResponse<T> {
  data: T;
  meta: {
    timestamp: string;
    requestId: string;
    version: string;
  };
  errors?: APIError[];
}

// WebSocket Event Contract
interface WSEvent {
  type: 'PRODUCT_UPDATE' | 'ORDER_CREATED' | 'CHAT_MESSAGE';
  channel: string;
  payload: any;
  userId?: string;
  tenantId: string;
}
```

### 4.2 `.tiger/LLMDOC/DATA_SCHEMA.md`
```sql
-- PostgreSQL Schema (Drizzle)
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  config JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id),
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(50) DEFAULT 'customer',
  auth_provider VARCHAR(50),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id),
  sku VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  images JSONB DEFAULT '[]',
  inventory INTEGER DEFAULT 0,
  canvas_spec JSONB, -- Stores Canvas JSON for product display
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id),
  user_id UUID REFERENCES users(id),
  status VARCHAR(50) DEFAULT 'pending',
  total DECIMAL(10,2) NOT NULL,
  stripe_payment_id VARCHAR(255),
  items JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_products_tenant ON products(tenant_id);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_users_email ON users(email);
```

### 4.3 `.tiger/LLMDOC/UI_ATOMIC_CATALOG.md`
```typescript
// Design Tokens
const designTokens = {
  colors: {
    primary: {
      50: '#f0f4ff',
      100: '#dbe4ff',
      // ... HeroUI dark theme palette
      900: '#1a1f2e'
    }
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem'
  },
  typography: {
    fontFamily: "'Inter', -apple-system, sans-serif",
    fontSize: {
      xs: '0.75rem',
      sm: '0.875rem',
      base: '1rem',
      lg: '1.125rem',
      xl: '1.25rem',
      '2xl': '1.5rem',
      '3xl': '1.875rem',
      '4xl': '2.25rem'
    }
  }
};

// Component Mapping
const componentMap = {
  Navbar: ({ props, styles }) => (
    <Navbar isBordered variant="sticky" style={styles}>
      <NavbarBrand>{props.logo}</NavbarBrand>
      <NavbarContent>
        {props.items.map(item => (
          <NavbarItem key={item.label}>
            <Link href={item.href}>{item.label}</Link>
          </NavbarItem>
        ))}
      </NavbarContent>
    </Navbar>
  ),
  
  ProductCard: ({ props, styles, interactions }) => (
    <Card 
      isBlurred 
      className="border-none bg-background/60"
      style={styles}
    >
      <CardBody>
        <Image
          src={props.image}
          alt={props.name}
          className="object-cover rounded-xl"
        />
      </CardBody>
      <CardFooter className="justify-between">
        <div>
          <p className="text-lg font-semibold">{props.name}</p>
          <p className="text-primary">${props.price}</p>
        </div>
        <Button 
          color="primary" 
          variant="shadow"
          onPress={() => InteractionEngine.handle(interactions)}
        >
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  )
};
```

### 4.4 `.tiger/LLMDOC/DECISION_LOG.md`
| Decision | Alternatives Considered | Rationale | Trade-offs |
|----------|------------------------|-----------|------------|
| **HeroUI over Shadcn/ui** | Shadcn/ui, Mantine, Chakra | HeroUI provides built-in glassmorphism, dark theme, and premium animations out-of-the-box | Larger bundle size (45kb vs 25kb) |
| **Zustand over Redux** | Redux Toolkit, Jotai, Recoil | Simpler API, less boilerplate, better TypeScript support | Smaller ecosystem than Redux |
| **Drizzle over Prisma** | Prisma, TypeORM, Kysely | Edge-compatible, faster cold starts, simpler migrations | Less mature, smaller community |
| **Cloudflare R2 over S3** | AWS S3, Google Cloud Storage | Zero egress fees, global edge network | Limited to Cloudflare ecosystem |
| **Vite over Next.js** | Next.js, Remix, Astro | Faster dev server, simpler configuration, better for SPA | No SSR out-of-the-box |

### 4.5 `.tiger/LLMDOC/VALIDATION_CHECKLIST.md`
```markdown
# Post-Generation Verification

## Level 1: Central Controller
- [ ] API Gateway routes all requests correctly
- [ ] Rate limiting blocks >1000 requests/min
- [ ] JWT validation rejects expired tokens
- [ ] CORS headers set for all origins

## Level 2: Transmission Network
- [ ] WebSocket connections establish <100ms
- [ ] Redis pub/sub delivers messages <50ms
- [ ] Event bus handles 10k events/sec
- [ ] Notification hub dispatches to all channels

## Level 3: Substation
- [ ] Canvas JSON parses without errors
- [ ] Stripe payments complete successfully
- [ ] Audio transcription accuracy >95%
- [ ] Image optimization reduces size >60%

## Level 4: Microgrid
- [ ] PostgreSQL queries execute <10ms
- [ ] Redis cache hit rate >90%
- [ ] R2 uploads complete <2s for 10MB files
- [ ] Search returns results <50ms

## Level 5: EndUser
- [ ] Canvas renders with pixel-perfect accuracy
- [ ] All interaction bindings work
- [ ] Page loads <1.5s on 3G
- [ ] Animations run at 60fps
- [ ] Bundle size <150kb gzipped
```

## 5. DATA MODELS (Extended)

### 5.1 Core Entities

```typescript
// Tenant (Multi-tenancy)
interface Tenant {
  id: string;
  name: string;
  slug: string;
  config: {
    theme: 'dark' | 'light' | 'auto';
    currency: string;
    timezone: string;
    features: {
      audioTranscription: boolean;
      realTimeChat: boolean;
      widgetSDK: boolean;
    };
  };
  stripeCustomerId?: string;
  createdAt: Date;
}

// User with RBAC
interface User {
  id: string;
  tenantId: string;
  email: string;
  role: 'super_admin' | 'admin' | 'vendor' | 'customer';
  profile: {
    name: string;
    avatar?: string;
    preferences: Record<string, any>;
  };
  auth: {
    provider: 'email' | 'google' | 'github';
    lastLogin: Date;
    mfaEnabled: boolean;
  };
  createdAt: Date;
}

// Product with Canvas spec
interface Product {
  id: string;
  tenantId: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  cost: number;
  inventory: {
    quantity: number;
    lowStockThreshold: number;
    trackInventory: boolean;
  };
  media: {
    images: string[];
    videos?: Array<{
      url: string;
      transcription?: string; // From AudioTranscriber
    }>;
  };
  canvasSpec: CanvasComponent[]; // How to display this product
  variants?: ProductVariant[];
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

// Order with payment tracking
interface Order {
  id: string;
  tenantId: string;
  userId: string;
  status: 'pending' | 'paid' | 'fulfilled' | 'cancelled' | 'refunded';
  total: number;
  subtotal: number;
  tax: number;
  shipping: number;
  currency: string;
  items: Array<{
    productId: string;
    variantId?: string;
    quantity: number;
    price: number;
    canvasSnapshot: CanvasComponent[]; // Preserve display at time of purchase
  }>;
  payment: {
    provider: 'stripe' | 'paypal' | 'manual';
    transactionId?: string;
    status: 'pending' | 'succeeded' | 'failed';
    receiptUrl?: string;
  };
  shippingAddress: Address;
  billingAddress: Address;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### 5.2 Supporting Entities

```typescript
// Cart (ephemeral, Redis-backed)
interface Cart {
  id: string;
  userId?: string;
  sessionId: string;
  tenantId: string;
  items: CartItem[];
  coupon?: {
    code: string;
    discount: number;
    type: 'percentage' | 'fixed';
  };
