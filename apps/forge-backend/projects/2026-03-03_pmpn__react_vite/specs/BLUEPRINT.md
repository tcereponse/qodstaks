# BLUEPRINT - LUXE Store E-Commerce Platform (Standard Nuclear 2.0)

## 1. VISION & STRATEGIC POSITIONING

**Mission**: Create a premium, real-time e-commerce platform that transforms static Canvas designs into fully interactive, production-grade applications with enterprise-grade capabilities.

**Competitive Edge**:
- **Canvas-to-Code Precision**: Pixel-perfect implementation of designer specifications with zero visual drift
- **Real-time Commerce**: Live inventory updates, collaborative shopping sessions, and instant notifications
- **Enterprise Scalability**: Pentagon architecture supporting 10K+ concurrent users with sub-100ms latency
- **Multi-Channel Engagement**: Unified customer experience across web, mobile, Telegram, and Discord

**Market Position**: Premium fashion e-commerce platform targeting luxury brands requiring real-time inventory management, collaborative shopping features, and multi-channel customer engagement.

## 2. CORE TECHNICAL OBJECTIVES

### Functional Requirements
1. **Canvas-Driven UI**: Render exact Canvas specifications with 100% visual fidelity
2. **Interactive Commerce**: Full shopping cart, checkout, and product interaction flows
3. **Real-time Features**: Live inventory, collaborative sessions, instant notifications
4. **Multi-Channel Notifications**: Telegram/Discord integration for order updates
5. **Payment Processing**: Stripe integration with subscription and one-time payments
6. **Media Management**: R2/S3 uploads for product images and videos
7. **Audio Transcription**: Product description audio-to-text conversion
8. **Admin Dashboard**: Multi-tenant management with analytics
9. **Widget SDK**: Embeddable product widgets for third-party sites
10. **Cron Jobs**: Automated inventory sync, email campaigns, analytics aggregation

### Non-Functional Requirements
- **Latency**: <100ms API response time, <200ms page load (LCP)
- **Scalability**: Support 10K concurrent users, auto-scaling to 100K
- **Availability**: 99.95% uptime with multi-region failover
- **Memory**: <50MB heap usage per user session
- **Cross-Platform**: Responsive design (mobile/tablet/desktop), PWA capabilities
- **Security**: SOC2 compliance, GDPR-ready, encrypted data at rest and in transit

## 3. PENTAGON ARCHITECTURE 2.0

### Level 1: Central Controller (Gateway)
**Purpose**: API gateway, authentication, rate limiting, and request routing

**Modules**:
- `APIGateway.ts`: Request validation, routing, and load balancing
- `AuthGateway.ts`: JWT validation, OAuth2 flows, session management
- `RateLimiter.ts`: Distributed rate limiting using Redis
- `System.ts`: Health checks, metrics collection, and service discovery

**Tech Justification**: Hono.js for lightweight, high-performance API routing with built-in TypeScript support and middleware ecosystem.

### Level 2: Transmission Network (Events)
**Purpose**: Real-time communication, event broadcasting, and WebSocket management

**Modules**:
- `WebSocketManager.ts`: Socket.IO server with Redis adapter for horizontal scaling
- `EventBus.ts`: Pub/Sub system for cross-service communication
- `SyncEngine.ts`: CRDT-based collaborative state synchronization
- `NotificationHub.ts`: Unified notification system (Telegram, Discord, Email, Push)

**Tech Justification**: Socket.IO with Redis adapter enables real-time features across multiple instances while maintaining session state.

### Level 3: Substation (Business Logic)
**Purpose**: Core business logic, payment processing, and media transformation

**Modules**:
- `CanvasProcessor.ts`: Canvas JSON parsing and validation
- `InteractionMapper.ts`: Maps Canvas interactions to application logic
- `PaymentService.ts`: Stripe integration with webhook handling
- `AudioTranscriber.ts`: Whisper/OpenAI integration for audio processing
- `WidgetSDKService.ts`: Generates and manages embeddable widgets

**Tech Justification**: TypeScript with dependency injection for maintainable, testable business logic that can scale independently.

### Level 4: Microgrid (Data/Persistence)
**Purpose**: Data storage, caching, and file management

**Modules**:
- `DatabaseClient.ts`: PostgreSQL connection pool with connection management
- `RedisCache.ts`: Redis client for session storage and caching
- `R2Storage.ts`: Cloudflare R2 integration for media storage
- `SQLiteLocal.ts`: Offline-first local database for mobile apps
- `CronScheduler.ts`: BullMQ-based job scheduling and execution

**Tech Justification**: Multi-database strategy ensures optimal performance for different data types while maintaining offline capabilities.

### Level 5: EndUser (Frontend)
**Purpose**: User interface, state management, and Canvas rendering

**Modules**:
- `Dashboard.tsx`: Main application layout and routing
- `ComponentLibrary.tsx`: Reusable HeroUI components
- `CanvasRenderer.tsx`: Canvas JSON to React component mapping
- `InteractionProvider.tsx`: Handles all Canvas interaction bindings
- `AnimationController.ts`: Framer-motion animation orchestration
- `StateManager.ts`: Zustand-based global state management

**Tech Justification**: React 18 with Vite 5 provides optimal developer experience and production performance with HMR and tree-shaking.

## 4. NUCLEAR DOCUMENTATION PILLARS

### `.tiger/LLMDOC/INTERFACE_CONTRACTS.md`
```typescript
// API Contracts
interface CanvasSpec {
  type: 'Navbar' | 'Card' | 'ProductCard' | 'Button' | 'Input';
  props: Record<string, any>;
  styles: CSSProperties;
  interactions: Array<{
    trigger: 'onClick' | 'onMount' | 'onHover' | 'onSubmit';
    binding: 'navigate' | 'updateStore' | 'showNotification' | 'openModal' | 'openUrl';
    target: string;
    payload?: any;
  }>;
}

// WebSocket Events
interface WebSocketEvent {
  type: 'INVENTORY_UPDATE' | 'ORDER_CREATED' | 'USER_JOINED' | 'COLLABORATION_SYNC';
  channel: string;
  data: any;
  timestamp: number;
}

// Notification Payload
interface NotificationPayload {
  type: 'TELEGRAM' | 'DISCORD' | 'EMAIL' | 'PUSH';
  recipient: string;
  template: string;
  variables: Record<string, string>;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
}
```

### `.tiger/LLMDOC/DATA_SCHEMA.md`
```sql
-- PostgreSQL Schema
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  subdomain VARCHAR(63) UNIQUE NOT NULL,
  stripe_customer_id VARCHAR(255),
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  sku VARCHAR(100) UNIQUE,
  price DECIMAL(10,2) NOT NULL,
  inventory_count INTEGER DEFAULT 0,
  canvas_spec JSONB NOT NULL,
  media_urls TEXT[],
  audio_transcript TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  stripe_payment_intent_id VARCHAR(255),
  status VARCHAR(50) DEFAULT 'pending',
  total_amount DECIMAL(10,2) NOT NULL,
  items JSONB NOT NULL,
  shipping_address JSONB,
  billing_address JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Redis Schema
SESSION:{sessionId} -> {
  userId: string,
  tenantId: string,
  cart: CartItem[],
  lastActivity: number,
  wsConnections: string[]
}

INVENTORY:{productId}:{tenantId} -> {
  available: number,
  reserved: number,
  lastUpdated: number
}
```

### `.tiger/LLMDOC/UI_ATOMIC_CATALOG.md`
```typescript
// Design Tokens
const designTokens = {
  colors: {
    primary: {
      50: '#f0f4ff',
      100: '#dbe4ff',
      // ... HeroUI dark theme palette
    },
    background: '#0f172a',
    foreground: '#f8fafc'
  },
  spacing: {
    unit: 4,
    navbar: { height: 64, padding: 24 },
    card: { padding: 24, borderRadius: 12 }
  },
  animations: {
    duration: {
      fast: 150,
      normal: 300,
      slow: 500
    },
    easing: {
      easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
      spring: 'spring(1, 100, 10, 0)'
    }
  }
};

// Component Mapping
const componentMap = {
  Navbar: ({ props, styles, interactions }) => (
    <Navbar isBordered variant="sticky" style={styles}>
      <NavbarContent>
        <NavbarBrand>
          <p className="font-bold text-inherit">{props.logo}</p>
        </NavbarBrand>
        <NavbarContent className="hidden sm:flex gap-4" justify="center">
          {props.items.map((item, index) => (
            <NavbarItem key={index}>
              <Link color="foreground" href={item.href}>
                {item.label}
              </Link>
            </NavbarItem>
          ))}
        </NavbarContent>
      </NavbarContent>
    </Navbar>
  ),
  
  ProductCard: ({ props, styles, interactions }) => (
    <Card 
      isBlurred 
      className="border-none bg-background/60 dark:bg-default-100/50"
      style={styles}
    >
      <CardBody>
        <div className="grid grid-cols-6 md:grid-cols-12 gap-6 md:gap-4 items-center justify-center">
          <div className="relative col-span-6 md:col-span-4">
            <Image
              alt={props.name}
              className="object-cover"
              height={200}
              shadow="md"
              src={props.image}
              width="100%"
            />
          </div>
          <div className="flex flex-col col-span-6 md:col-span-8">
            <div className="flex justify-between items-start">
              <div className="flex flex-col gap-0">
                <h3 className="font-semibold text-foreground/90">{props.name}</h3>
                <p className="text-small text-foreground/80">Available now</p>
              </div>
              <Chip color="primary" variant="flat">
                ${props.price}
              </Chip>
            </div>
            <div className="flex gap-2 mt-4">
              <Button 
                color="primary" 
                variant="shadow"
                onPress={() => handleInteraction(interactions[0])}
              >
                View Details
              </Button>
              <Button color="default" variant="ghost">
                <Heart className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  )
};
```

### `.tiger/LLMDOC/DECISION_LOG.md`
| Decision | Alternatives Considered | Rationale | Trade-offs |
|----------|------------------------|-----------|------------|
| **HeroUI over other UI libraries** | Chakra UI, MUI, Ant Design | Superior glassmorphism effects, better dark theme support, built-in animations | Larger bundle size, less community adoption |
| **Vite over Create React App** | Next.js, Remix | Faster HMR, better tree-shaking, modern tooling | Less SSR capabilities out of the box |
| **Socket.IO over raw WebSockets** | ws, uWebSockets.js | Built-in fallback, rooms, namespaces, Redis adapter | Additional dependency, slightly larger payload |
| **Zustand over Redux** | Context API, Jotai, Recoil | Minimal boilerplate, TypeScript friendly, fast updates | Less middleware ecosystem |
| **Cloudflare R2 over AWS S3** | Backblaze B2, Google Cloud Storage | Zero egress fees, S3-compatible API | Less mature, smaller ecosystem |
| **BullMQ over Agenda** | Bree, node-cron | Redis-backed, retry logic, job prioritization | Redis dependency required |

### `.tiger/LLMDOC/VALIDATION_CHECKLIST.md`
```yaml
Pre-Launch Validation:
  - [ ] All Canvas components render with pixel-perfect accuracy (±2px tolerance)
  - [ ] All interactions (onClick, onMount) trigger correct bindings
  - [ ] WebSocket connections establish within 500ms
  - [ ] Stripe payments process successfully in test mode
  - [ ] Telegram/Discord notifications deliver within 5 seconds
  - [ ] R2 uploads complete < 30s for 100MB files
  - [ ] Audio transcription accuracy > 95% for clear speech
  - [ ] Cron jobs execute on schedule with error handling
  - [ ] Admin dashboard loads < 2s with 10K products
  - [ ] Mobile responsive on iOS/Android latest 2 versions
  
Performance Benchmarks:
  - [ ] API latency: p95 < 100ms
  - [ ] Page load: LCP < 200ms
  - [ ] Memory: < 50MB/user session
  - [ ] Concurrent users: 10K without degradation
  - [ ] Database: Query latency < 20ms p99
  
Security Audit:
  - [ ] JWT tokens expire correctly (15min access, 7d refresh)
  - [ ] Rate limiting: 100 req/min per IP
  - [ ] SQL injection prevention: parameterized queries
  - [ ] XSS protection: Content Security Policy headers
  - [ ] File upload validation: type, size, malware scan
```

## 5. DATA MODELS

### Core Entities

```typescript
// User Management
interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  tenantId: string;
  roles: ('customer' | 'admin' | 'support')[];
  preferences: {
    theme: 'light' | 'dark' | 'system';
    notifications: {
      email: boolean;
      push: boolean;
      telegram: boolean;
      discord: boolean;
    };
  };
  stripeCustomerId?: string;
  telegramChatId?: string;
  discordUserId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Product Catalog
interface Product {
  id: string;
  tenantId: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  costPrice: number;
  inventory: {
    total: number;
    available: number;
    reserved: number;
    lowStockThreshold: number;
  };
  variants: ProductVariant[];
  media: {
    images: string[];
    videos: string[];
    thumbnail: string;
  };
  canvasSpec: CanvasSpec; // Original Canvas definition
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
  tags: string[];
  collections: string[];
  metadata: Record<string, any>;
  audioDescription?: {
    url: string;
    transcript: string;
    duration: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Order Management
interface Order {
  id: string;
  tenantId: string;
  userId: string;
  number: string; // Human-readable: ORD-2024-00123
  status: 'draft' | 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  items: OrderItem[];
  totals: {
    subtotal: number;
    tax: number;
    shipping: number;
    discount: number;
    total: number;
  };
  payment: {
    method: 'stripe' | 'paypal' | 'manual';
    status: 'pending' | 'processing' | 'succeeded' | 'failed' | 'refunded';
    stripePaymentIntentId?: string;
    transactionId?: string;
  };
  shipping: {
    address: Address;
    method: string;
    trackingNumber?: string;
    estimatedDelivery?: Date;
  };
  billing: {
    address: Address;
    sameAsShipping: boolean;
  };
  notes?: string;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

// Multi-tenant Configuration
interface Tenant {
  id: string;
  name: string;
  slug: string;
  domain: string;
  subdomain: string;
  plan: 'starter' | 'pro' | 'enterprise';
  settings: {
    currency: string;
    timezone: string;
    language: string;
    tax: {
      enabled: boolean;
      rate: number;
      inclusive: boolean;
    };
    shipping: ShippingMethod[];
    notifications: {
      orderConfirmation: boolean;
      shippingUpdate: boolean;
      lowStock: boolean;
    };
  };
  stripe: {
    customerId?: string;
    subscriptionId?: string;
    paymentMethodId?: string;
  };
  integrations: {
    telegram: {
      botToken?: string;
      chatId?: string;
      enabled: boolean;
    };
    discord: {
      webhookUrl?: string;
      enabled: boolean;
    };
  };
  limits: {
    products: number;
    storage: number; // MB
    users: number;
    apiCalls: number;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

## 6. TECH STACK SELECTION

### Decision Matrix

| Requirement | React (Vite) | Next.js | ExpoStack | Score |
|------------|--------------|---------|-----------|-------|
| **Canvas Rendering** | Excellent (Client-side) | Good (Client component) | Good (Shared) | 9/10 |
| **Real-time Features** | Excellent (Socket.IO) | Good (API Routes) | Excellent (Native) | 9/10 |
| **Mobile Support** | Good (PWA) | Good (Responsive) | Excellent (Native) | 8/10 |
| **Development Speed** | Excellent (Vite HMR) |