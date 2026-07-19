# BLUEPRINT - LUXE Store E-Commerce Platform (Standard Nuclear 2.0)

## 1. VISION & STRATEGIC POSITIONING

**Mission:** Créer une plateforme e-commerce premium "Canvas-to-Code" qui transforme des spécifications de design visuel en une application de production complète avec fidélité pixel-perfect.

**Value Proposition Unique:**
- **Design Fidélité Absolue:** Conversion 1:1 du Canvas JSON en interface React fonctionnelle
- **Stack Enterprise Premium:** NextUI + Framer Motion pour une expérience luxueuse
- **Architecture Pentagon:** Système distribué scalable avec séparation stricte des responsabilités
- **Interactions Intelligentes:** Moteur d'interactions qui rend les maquettes statiques pleinement interactives

**Market Positioning:** Solution B2B/B2C pour agences digitales et équipes produit cherchant à accélérer le développement frontend tout en maintenant une qualité premium.

## 2. CORE TECHNICAL OBJECTIVES

### Functional Requirements:
1. **Rendu Canvas Fidèle:** Conversion exacte du JSON Canvas en composants NextUI
2. **Système d'Interactions:** Implémentation complète des triggers/bindings (onClick, navigate, updateStore, etc.)
3. **E-commerce Core:** Produits, panier, checkout, paiements Stripe
4. **Authentification:** Multi-tenant avec rôles (admin, customer)
5. **Notifications:** Push (Expo), Telegram, Discord, Email
6. **Média:** Uploads R2/S3, transcription audio
7. **Administration:** Dashboard complet avec analytics
8. **Widget SDK:** Système d'embeddable components

### Non-Functional Requirements:
- **Latence:** <100ms pour les opérations critiques (navigation, rendu canvas)
- **Scalabilité:** Support 10k+ utilisateurs concurrents
- **Memory Hygiene:** Garbage collection optimisé, pas de memory leaks
- **Cross-Platform:** Web (React) + Mobile (React Native via Expo)
- **SEO:** SSR optimisé pour les pages produits
- **Accessibilité:** WCAG 2.1 AA compliance

## 3. TECH STACK SELECTION & JUSTIFICATION

**Stack Choisi:** `react-vite` (Complex Architecture)

**Decision Matrix:**

| Critère | React Vite | Next.js | ExpoStack | Score |
|---------|------------|---------|-----------|-------|
| Canvas Rendering | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | 5 |
| Development Speed | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | 5 |
| Enterprise Features | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | 4 |
| Mobile Support | ⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ | 2 |
| **Total** | **16** | **15** | **15** | |

**Justification:** React Vite offre le meilleur compromis pour:
1. **Hot Reload Instantané** - Critique pour l'itération rapide sur le rendu Canvas
2. **Bundle Optimization** - Vite 5 + Rollup pour performances optimales
3. **Flexibilité Architecture** - Pentagon 5-levels facile à implémenter
4. **Ecosystem Mature** - Toutes les librairies nécessaires disponibles

**Stack Technique Complet:**
```yaml
Framework: React 18 + Vite 5
Language: TypeScript 5.3
UI Library: @heroui/react (NextUI v2)
Animations: framer-motion 11
Styling: Tailwind CSS 3.4 + PostCSS
Icons: lucide-react 0.309
State Management: Zustand 4.5
Routing: React Router DOM 6.22
HTTP Client: Axios 1.6
Forms: React Hook Form 7.49 + Zod
Notifications: Notistack 3.0
Payments: Stripe.js + @stripe/react-stripe-js
Real-time: Socket.IO Client 4.7
File Upload: Uppy 3.6
Charts: Recharts 2.10
Tables: TanStack Table 8.11
```

## 4. PENTAGON ARCHITECTURE 2.0

### Level 1: Central Controller (Gateway)
**Responsabilité:** Orchestration globale, rate limiting, authentication gateway

**Modules:**
```
src/Level1_CentralController/
├── SystemGateway.ts          # Main orchestration
├── AuthGateway.ts           # JWT validation, multi-tenant routing
├── APIGateway.ts           # API routing & versioning
├── RateLimiter.ts          # Distributed rate limiting
├── FeatureFlags.ts         # A/B testing, gradual rollout
└── AuditLogger.ts          # Centralized audit trail
```

### Level 2: Transmission Network (Events/Sockets)
**Responsabilité:** Communication temps-réel, notifications, event bus

**Modules:**
```
src/Level2_TransmissionNetwork/
├── WebSocketManager.ts     # Socket.IO server/client bridge
├── EventBus.ts            # Pub/Sub system (Redis-based)
├── NotificationHub.ts     # Unified notifications (Push/Telegram/Discord/Email)
├── SyncEngine.ts          # Real-time data synchronization
├── WebhookDispatcher.ts   # External service integrations
└── CronScheduler.ts       # Distributed cron jobs
```

### Level 3: Substation (Business Logic)
**Responsabilité:** Logique métier, services de domaine

**Modules:**
```
src/Level3_Substation/
├── features/
│   ├── auth/              # Authentication flows
│   │   ├── AuthService.ts
│   │   ├── UserService.ts
│   │   └── SessionManager.ts
│   ├── dashboard/         # Admin dashboard logic
│   │   ├── AnalyticsService.ts
│   │   ├── ReportGenerator.ts
│   │   └── AdminGuard.ts
│   ├── products/          # Product catalog
│   │   ├── ProductService.ts
│   │   ├── InventoryManager.ts
│   │   └── SearchEngine.ts
│   ├── payments/          # Stripe integration
│   │   ├── PaymentService.ts
│   │   ├── SubscriptionManager.ts
│   │   └── InvoiceService.ts
│   ├── media/             # File handling
│   │   ├── UploadService.ts
│   │   ├── AudioTranscriber.ts
│   │   └── CDNManager.ts
│   └── canvas/            # Canvas processing
│       ├── CanvasParser.ts
│       ├── LayoutEngine.ts
│       └── StyleCompiler.ts
├── CanvasProcessor.ts     # Main canvas transformation
├── InteractionMapper.ts   # Bindings to React logic
└── WidgetSDK.ts          # Embeddable components system
```

### Level 4: Microgrid (Data/Persistence)
**Responsabilité:** Persistence, cache, stockage

**Modules:**
```
src/Level4_Microgrid/
├── DatabaseClient.ts      # PostgreSQL connection pool
├── RedisCache.ts         # Redis client with serialization
├── R2Storage.ts          # Cloudflare R2/S3 uploads
├── SQLiteLocal.ts        # Offline-first local DB
├── SearchIndex.ts        # ElasticSearch/MeiliSearch client
└── MigrationRunner.ts    # Database migrations
```

### Level 5: EndUser (Frontend State)
**Responsabilité:** Interface utilisateur, state management client

**Modules:**
```
src/Level5_EndUser/
├── app/
│   ├── router.tsx        # React Router configuration
│   └── store/            # Zustand stores
│       ├── useCartStore.ts
│       ├── useUserStore.ts
│       ├── useUIStore.ts
│       └── useCanvasStore.ts
├── components/
│   ├── shared/           # Reusable components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   └── Loading.tsx
│   ├── canvas/           # Canvas rendering
│   │   ├── CanvasRenderer.tsx
│   │   ├── NavbarRenderer.tsx
│   │   ├── CardRenderer.tsx
│   │   └── ProductCardRenderer.tsx
│   ├── layout/           # Layout components
│   │   ├── MainLayout.tsx
│   │   ├── AdminLayout.tsx
│   │   └── DashboardLayout.tsx
│   └── features/         # Feature-specific components
│       ├── auth/
│       ├── products/
│       ├── checkout/
│       └── admin/
├── engine/
│   └── bindings/
│       └── InteractionProvider.tsx  # Interaction engine
├── hooks/                # Custom React hooks
│   ├── useCanvas.ts
│   ├── useStripe.ts
│   ├── useNotifications.ts
│   └── useWebSocket.ts
├── services/             # Frontend services
│   ├── api.ts
│   ├── stripe.ts
│   └── notification.ts
├── utils/                # Utilities
│   ├── canvasUtils.ts
│   ├── validation.ts
│   └── formatters.ts
├── App.tsx               # Root component
├── main.tsx              # Entry point
└── index.css             # Global styles
```

## 5. DATA MODELS

### Core Entities:

```typescript
// User & Authentication
interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'admin' | 'customer' | 'viewer';
  tenantId: string;
  stripeCustomerId?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface Session {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  deviceInfo: Record<string, any>;
}

// Products
interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  comparePrice?: number;
  images: string[];
  category: string;
  tags: string[];
  inventory: number;
  isActive: boolean;
  metadata: Record<string, any>;
  tenantId: string;
}

interface ProductVariant {
  id: string;
  productId: string;
  name: string;
  price: number;
  sku: string;
  inventory: number;
  attributes: Record<string, string>;
}

// Orders & Payments
interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  total: number;
  subtotal: number;
  tax: number;
  shipping: number;
  currency: string;
  shippingAddress: Address;
  billingAddress: Address;
  items: OrderItem[];
  stripePaymentIntentId?: string;
  stripeSessionId?: string;
  createdAt: Date;
}

interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  variantId?: string;
  quantity: number;
  price: number;
  total: number;
}

// Canvas & Design
interface CanvasDefinition {
  id: string;
  name: string;
  description?: string;
  data: CanvasComponent[];  // Original JSON structure
  version: number;
  tenantId: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

interface CanvasComponent {
  type: string;
  props: Record<string, any>;
  styles: Record<string, any>;
  interactions?: CanvasInteraction[];
  children?: CanvasComponent[];
}

interface CanvasInteraction {
  trigger: 'onClick' | 'onMount' | 'onHover' | 'onSubmit';
  binding: 'navigate' | 'updateStore' | 'showNotification' | 'openModal' | 'callApi';
  target: string;
  payload?: Record<string, any>;
}

// Notifications
interface Notification {
  id: string;
  userId: string;
  type: 'push' | 'email' | 'telegram' | 'discord' | 'in_app';
  title: string;
  message: string;
  data?: Record<string, any>;
  read: boolean;
  createdAt: Date;
}

// Media
interface MediaFile {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  metadata: {
    width?: number;
    height?: number;
    duration?: number;
    transcription?: string;
  };
  tenantId: string;
  uploadedBy: string;
  createdAt: Date;
}
```

### Database Schema:
```sql
-- PostgreSQL Schema
CREATE TYPE user_role AS ENUM ('admin', 'customer', 'viewer');
CREATE TYPE order_status AS ENUM ('pending', 'paid', 'shipped', 'delivered', 'cancelled');
CREATE TYPE notification_type AS ENUM ('push', 'email', 'telegram', 'discord', 'in_app');

CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  settings JSONB DEFAULT '{}',
  stripe_account_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  avatar_url TEXT,
  role user_role NOT NULL DEFAULT 'customer',
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  stripe_customer_id VARCHAR(255),
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_tenant ON users(tenant_id);
CREATE INDEX idx_users_email ON users(email);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  compare_price DECIMAL(10,2),
  images TEXT[] DEFAULT '{}',
  category VARCHAR(100),
  tags VARCHAR(100)[] DEFAULT '{}',
  inventory INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  metadata JSONB DEFAULT '{}',
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_products_tenant ON products(tenant_id);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_tags ON products USING gin(tags);
```

## 6. FEATURE IMPLEMENTATION DETAILS

### A. Canvas Rendering Engine
**File:** `src/Level5_EndUser/components/canvas/CanvasRenderer.tsx`

```typescript
import React from 'react';
import { Card, Button, Navbar, NavbarContent, NavbarItem } from '@heroui/react';
import { motion } from 'framer-motion';
import { ShoppingBag, User, Search } from 'lucide-react';
import { useCanvasStore } from '../../app/store/useCanvasStore';
import { InteractionProvider } from '../../engine/bindings/InteractionProvider';

interface CanvasRendererProps {
  canvasData: CanvasComponent[];
}

export const CanvasRenderer: React.FC<CanvasRendererProps> = ({ canvasData }) => {
  const { executeInteraction } = useCanvasStore();

  const renderComponent = (component: CanvasComponent, index: number) => {
    const style = {
      ...component.styles,
      position: component.styles.position === 'absolute' ? 'absolute' : 'relative'
    };

    switch (component.type) {
      case 'Navbar':
        return (
          <Navbar key={index} style={style} isBlurred>
            <NavbarContent>
              <NavbarItem>
                <div className="font-bold text-xl">{component.props.logo}</div>
              </NavbarItem>
            </NavbarContent>
            <NavbarContent justify="center">
              {component.props.items?.map((item: any, i: number) => (
                <NavbarItem key={i}>
                  <Button
                    variant="light"
                    onPress={() => executeInteraction(component.interactions?.[0])}
                  >
                    {item.label}
                  </Button>
                </NavbarItem>
              ))}
            </NavbarContent>
            <NavbarContent justify="end">
              <NavbarItem>
                <Button isIconOnly variant="light">
                  <Search size={20} />
                </Button>
              </NavbarItem>
              <NavbarItem>
                <Button isIconOnly variant="light">
                  <User size={20} />
                </Button>
              </NavbarItem>
              <NavbarItem>
                <Button isIconOnly variant="shadow" color="primary">
                  <ShoppingBag size={20} />
                </Button>
              </NavbarItem>
            </NavbarContent>
          </Navbar>
        );

      case 'Card':
        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card
              style={style}
              isBlurred
              className="border-none bg-gradient-to-br from-primary-500 to-secondary-500"
            >
              <div className="p-8">
                <h1 className="text-4xl font-bold text-white">
                  {component.props.children}
                </h1>
              </div>
            </Card>
          </motion.div>
        );

      case 'ProductCard':
        return (
          <motion.div
            key={index}
            style={style}
            whileHover={{ y: -10 }}
            whileTap={{ scale: 0.95 }}
          >
            <Card isPressable className="w-full">
              <div className="relative h-64 overflow-hidden">
                <img
                  src={component.props.image}
                  alt={component.props.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <Card.Body>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg">{component.props.name}</h3>
                    <p