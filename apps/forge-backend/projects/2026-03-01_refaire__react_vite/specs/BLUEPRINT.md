# BLUEPRINT - LUXE Store E-commerce Platform (Standard Nuclear 2.0)

## 1. VISION & STRATEGIC POSITIONING

**Why This Exists:** LUXE Store is not just another e-commerce platform. It's a **high-performance, real-time, multi-tenant commerce engine** that transforms static Canvas designs into fully interactive, production-grade web applications. The competitive edge lies in its **zero-latency canvas-to-code pipeline**, enterprise-grade Pentagon architecture, and seamless integration of premium features (payments, notifications, AI) while maintaining pixel-perfect fidelity to the designer's vision.

**Core Value Proposition:**
- **Canvas-First Development:** Designers define UI/UX in JSON; engineers implement business logic. No interpretation gaps.
- **Enterprise Scalability:** Pentagon architecture ensures clean separation of concerns, enabling independent scaling of UI, business logic, and data layers.
- **Real-Time Commerce:** Live inventory updates, collaborative shopping sessions, and instant notifications create an immersive buying experience.
- **Multi-Tenant Ready:** Built from the ground up to support multiple brands/stores within a single deployment.

## 2. CORE TECHNICAL OBJECTIVES

### Functional Requirements:
1. **Canvas Rendering Engine:** Parse JSON Canvas spec → Render HeroUI components with exact positioning
2. **Interaction Binding System:** Map `onClick`, `onMount` triggers to concrete actions (navigation, API calls, modals)
3. **E-commerce Core:** Product catalog, shopping cart, checkout flow with Stripe integration
4. **Real-time Features:** Live inventory, chat support, collaborative wishlists
5. **Audio Intelligence:** Voice search, product descriptions via transcription
6. **Multi-channel Notifications:** Email, Telegram, Discord, push notifications
7. **Admin Dashboard:** Full CRUD for products, orders, users; analytics
8. **Media Management:** R2/S3 uploads for product images
9. **Scheduled Operations:** Cron jobs for inventory sync, analytics aggregation
10. **Widget SDK:** Embeddable product widgets for third-party sites

### Non-Functional Requirements:
- **Latency:** <100ms for UI interactions, <200ms for API responses
- **Scalability:** Support 10,000 concurrent users, 1M products
- **Memory Hygiene:** <50MB baseline memory usage, efficient canvas diffing
- **Cross-platform:** Web-first (React), with mobile-responsive design
- **Uptime:** 99.9% SLA with graceful degradation

## 3. PENTAGON ARCHITECTURE 2.0

### **Level 1: Central Controller (Gateway)**
**Purpose:** Entry point, authentication, rate limiting, API gateway
```
src/Level1_CentralController/
├── System.ts              # Core initialization & health checks
├── AuthGateway.ts         # JWT validation, session management
├── APIGateway.ts          # Request routing & API versioning
├── RateLimiter.ts         # Token bucket rate limiting
└── types/
    └── gateway.types.ts   # Gateway-level type definitions
```

### **Level 2: Transmission Network (Events/WebSockets)**
**Purpose:** Real-time communication, event broadcasting, sync engine
```
src/Level2_TransmissionNetwork/
├── WebSocketManager.ts    # Socket.IO server/client management
├── EventBus.ts            # Redis-backed pub/sub for cross-service events
├── SyncEngine.ts          # CRDT-based real-time collaboration
├── NotificationHub.ts     # Unified notification dispatcher
└── api/
    ├── websocket.ts       # WebSocket server setup
    ├── notifications.ts   # REST endpoints for notification preferences
    └── realtime.ts        # Real-time API routes
```

### **Level 3: Substation (Business Logic)**
**Purpose:** Core business rules, payment processing, AI services
```
src/Level3_Substation/
├── features/
│   ├── auth/              # Authentication flows
│   │   ├── AuthService.ts
│   │   ├── hooks/
│   │   │   └── useAuth.ts
│   │   └── components/
│   │       └── LoginForm.tsx
│   ├── dashboard/         # Admin dashboard
│   │   ├── DashboardService.ts
│   │   ├── components/
│   │   │   ├── AnalyticsChart.tsx
│   │   │   └── UserManagement.tsx
│   │   └── hooks/
│   │       └── useDashboard.ts
│   ├── products/          # Product management
│   ├── orders/            # Order processing
│   └── payments/          # Stripe integration
├── CanvasProcessor.ts     # Canvas JSON parsing & validation
├── InteractionMapper.ts   # Maps interaction bindings to functions
├── PaymentService.ts      # Stripe charges, subscriptions, webhooks
├── AudioTranscriber.ts    # Whisper/Deepgram integration for voice
└── WidgetSDK.ts          # Embeddable widget generator
```

### **Level 4: Microgrid (Data/Persistence)**
**Purpose:** Data access, caching, file storage, offline support
```
src/Level4_IndustrialSupply/
├── DatabaseClient.ts      # PostgreSQL connection pool
├── RedisCache.ts          # Redis client for caching
├── R2Storage.ts           # Cloudflare R2 file uploads
├── SQLiteLocal.ts         # Local SQLite for offline PWA
├── shared/
│   ├── db/
│   │   └── schema.ts      # Drizzle ORM schema definitions
│   ├── cache/
│   │   └── keys.ts        # Redis key patterns
│   └── storage/
│       └── upload.ts      # File upload utilities
└── cron/
    ├── inventory-sync.ts  # Daily inventory updates
    ├── analytics-aggregate.ts # Hourly analytics processing
    └── notification-cleanup.ts # Weekly cleanup
```

### **Level 5: EndUser (Frontend State & UI)**
**Purpose:** User interface, client state, canvas rendering
```
src/Level5_EndUser/
├── app/
│   ├── router.tsx         # React Router configuration
│   └── store/             # Zustand/Redux stores
│       ├── cart.store.ts
│       ├── user.store.ts
│       └── ui.store.ts
├── components/
│   ├── shared/
│   │   ├── Navbar.tsx     # Canvas Navbar implementation
│   │   ├── Card.tsx       # Canvas Card implementation
│   │   └── ProductCard.tsx # Canvas ProductCard implementation
│   └── canvas/
│       └── CanvasRenderer.tsx # Main canvas renderer
├── engine/
│   └── bindings/
│       └── InteractionEngine.ts # Interaction binding system
├── AnimationController.ts # Framer-motion orchestration
├── StateManager.ts        # Client-side state management
├── App.tsx                # Root component
├── main.tsx               # Entry point with HeroUIProvider
└── index.css              # Global styles
```

## 4. NUCLEAR DOCUMENTATION PILLARS

### **.tiger/LLMDOC/INTERFACE_CONTRACTS.md**
```typescript
// Canvas JSON Schema
interface CanvasComponent {
  type: 'Navbar' | 'Card' | 'ProductCard' | 'Button' | 'Input';
  props: Record<string, any>;
  styles: CSSProperties;
  interactions: Array<{
    trigger: 'onClick' | 'onMount' | 'onHover' | 'onSubmit';
    binding: 'navigate' | 'updateStore' | 'showNotification' | 'openModal' | 'callAPI';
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

// WebSocket Events
type WebSocketEvent = 
  | { type: 'INVENTORY_UPDATE'; productId: string; stock: number }
  | { type: 'ORDER_STATUS'; orderId: string; status: OrderStatus }
  | { type: 'CHAT_MESSAGE'; userId: string; message: string };
```

### **.tiger/LLMDOC/DATA_SCHEMA.md**
```sql
-- PostgreSQL Schema (Drizzle ORM)
-- Multi-tenant architecture
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  config JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Products with tenant isolation
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  sku VARCHAR(100),
  stock INTEGER DEFAULT 0,
  images JSONB DEFAULT '[]',
  canvas_spec JSONB, -- Original canvas definition
  created_at TIMESTAMP DEFAULT NOW(),
  INDEX idx_tenant_product (tenant_id, created_at)
);

-- Orders with Stripe integration
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id),
  stripe_payment_intent_id VARCHAR(255) UNIQUE,
  status VARCHAR(50) DEFAULT 'pending',
  total DECIMAL(10,2) NOT NULL,
  user_data JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Notifications multi-channel
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  type VARCHAR(50) NOT NULL, -- 'email', 'telegram', 'discord', 'push'
  channel_id VARCHAR(255), -- Telegram chat ID, Discord webhook, etc.
  title VARCHAR(255),
  body TEXT,
  sent_at TIMESTAMP,
  read_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### **.tiger/LLMDOC/UI_ATOMIC_CATALOG.md**
```
Canvas Component → HeroUI Implementation Mapping:
1. Navbar → <Navbar> with <NavbarBrand>, <NavbarContent>, <NavbarItem>
   - Logo: "LUXE Store" with custom typography
   - Items: Men, Women, Accessories with hover effects
   - Interaction: onClick → navigate to "/"

2. Card → <Card isBlurred className="bg-gradient-to-br from-primary-600 to-gray-800">
   - Content: "New Collection 2024" with gradient background
   - Position: absolute positioning as per canvas

3. ProductCard → <Card shadow="lg" isPressable>
   - Image: <CardImage src={image} alt={name} />
   - Content: <CardBody> with <h3>{name}</h3> and <p>${price}</p>
   - Interaction: onClick → navigate to `/product/${id}`

Design Tokens (tailwind.config.ts):
- Primary: #4f6ef7 → primary-600
- Secondary: #2d3748 → gray-800
- Background: #0f172a → background
- Foreground: #f8fafc → foreground
```

### **.tiger/LLMDOC/DECISION_LOG.md**
| Decision | Alternatives Considered | Rationale | Trade-offs |
|----------|------------------------|-----------|------------|
| **HeroUI over other UI libs** | Chakra UI, MUI, Ant Design | Native dark theme, glassmorphism support, better canvas alignment | Larger bundle size, newer library |
| **Socket.IO for real-time** | WebSockets native, SSE, Pusher | Rooms support, fallback to HTTP, Redis adapter | Additional dependency |
| **Drizzle ORM** | Prisma, TypeORM, Knex | Type-safe, lightweight, SQL-like syntax | Less mature than Prisma |
| **Cloudflare R2** | AWS S3, Google Cloud Storage | Zero egress fees, S3-compatible API | Vendor lock-in to Cloudflare |
| **Zustand for state** | Redux Toolkit, Jotai, Valtio | Minimal boilerplate, TypeScript friendly | Smaller ecosystem than Redux |

### **.tiger/LLMDOC/VALIDATION_CHECKLIST.md**
- [ ] All Canvas components render with pixel-perfect positioning
- [ ] Interaction bindings work: onClick navigates, onMount triggers
- [ ] Stripe checkout completes successfully
- [ ] WebSocket connections maintain <100ms latency
- [ ] Notifications deliver to all channels (Email, Telegram, Discord, Push)
- [ ] Admin dashboard loads with real data
- [ ] R2 file uploads work with progress indicators
- [ ] Cron jobs execute on schedule
- [ ] Multi-tenant isolation prevents data leakage
- [ ] Widget SDK generates embeddable code

## 5. DATA MODELS (Detailed)

### **User Model**
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  tenant_id?: string; // Null for platform admins
  preferences: {
    notifications: {
      email: boolean;
      telegram: boolean;
      discord: boolean;
      push: boolean;
    };
    theme: 'dark' | 'light' | 'system';
  };
  telegram_chat_id?: string;
  discord_webhook?: string;
  created_at: Date;
  updated_at: Date;
}
```

### **Product Model (Multi-tenant)**
```typescript
interface Product {
  id: string;
  tenant_id: string;
  name: string;
  description: string;
  price: number;
  compare_at_price?: number;
  sku: string;
  barcode?: string;
  stock: number;
  low_stock_threshold: number;
  images: Array<{
    id: string;
    url: string;
    alt: string;
    is_primary: boolean;
  }>;
  canvas_spec: CanvasComponent; // Original design
  variants?: ProductVariant[];
  tags: string[];
  metadata: Record<string, any>;
  created_at: Date;
  updated_at: Date;
}
```

### **Order Model with Stripe**
```typescript
interface Order {
  id: string;
  tenant_id: string;
  user_id: string;
  stripe_payment_intent_id: string;
  stripe_customer_id?: string;
  status: 'pending' | 'processing' | 'completed' | 'cancelled' | 'refunded';
  total: number;
  subtotal: number;
  tax: number;
  shipping: number;
  currency: string;
  shipping_address: Address;
  billing_address: Address;
  items: OrderItem[];
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

interface OrderItem {
  id: string;
  product_id: string;
  variant_id?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}
```

## 6. TECH STACK SELECTION

### **Decision Matrix: React (Vite) vs Alternatives**

| Criteria | React (Vite) | Next.js | ExpoStack | Score |
|----------|--------------|---------|-----------|-------|
| **Canvas Rendering** | Excellent (direct DOM control) | Good (SSR complications) | Fair (React Native constraints) | 9/10 |
| **Development Speed** | 10/10 (HMR instant) | 8/10 | 7/10 | 10/10 |
| **Real-time Performance** | 9/10 (WebSocket native) | 8/10 | 6/10 | 9/10 |
| **Admin UI Complexity** | 9/10 (SPA advantages) | 10/10 (SSR for SEO) | 7/10 | 9/10 |
| **Multi-tenant Support** | 8/10 | 9/10 | 6/10 | 8/10 |
| **Bundle Optimization** | 10/10 (Vite + Rollup) | 9/10 | 7/10 | 10/10 |
| **Total** | **56/60** | **52/60** | **43/60** | **WINNER** |

### **Selected Stack Justification:**
**React (Vite) + HeroUI + Canvas Engine** is chosen because:
1. **Vite's HMR** enables instant canvas preview updates during design iterations
2. **SPA architecture** simplifies real-time WebSocket management and state synchronization
3. **HeroUI's glassmorphism** and dark theme align perfectly with the premium LUXE brand
4. **Direct DOM access** allows pixel-perfect canvas positioning without SSR hydration issues
5. **Rich ecosystem** for Stripe, audio transcription, and notification libraries

### **Complete Package Dependencies:**
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@heroui/react": "^2.0.0",
    "framer-motion": "^10.16.0",
    "lucide-react": "^0.309.0",
    "socket.io-client": "^4.7.0",
    "@stripe/stripe-js": "^2.1.0",
    "@stripe/react-stripe-js": "^2.3.0",
    "zustand": "^4.4.0",
    "react-hook-form": "^7.45.0",
    "date-fns": "^2.30.0",
    "axios": "^1.6.0",
    "jwt-decode": "^3.1.2",
    "react-router-dom": "^6.20.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.0.0",
    "typescript": "^5.2.0",
    "tailwindcss": "^3.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0"
  }
}
```

## 7. CRITICAL IMPLEMENTATION FILES

### **src/Level5_EndUser/engine/bindings/InteractionEngine.ts**
```typescript
import { useNavigate } from 'react-router-dom';
import { useCartStore, useNotificationStore } from '../../app/store';
import { showNotification } from '@heroui/react';

export class InteractionEngine {
  private navigate: ReturnType<