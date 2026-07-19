# BLUEPRINT - LUXE Store E-commerce Platform (Standard Nuclear 2.0)

## 1. VISION & STRATEGIC POSITIONING

**Mission**: Créer une plateforme e-commerce premium "LUXE Store" qui transforme une maquette Canvas statique en une application web complète, interactive et prête pour la production. Le système doit être extensible, scalable et offrir une expérience utilisateur d'élite avec des animations fluides et des interactions sophistiquées.

**Valeur Unique**:
- **Canvas-to-Code Fidélité Absolue**: Conversion pixel-perfect du design Canvas en composants React fonctionnels
- **Architecture Pentagon 2.0**: Séparation stricte des préoccupations avec 5 niveaux d'abstraction
- **Écosystème Complet**: Intégration native de paiements, authentification, notifications et administration
- **Performance Premium**: <100ms de latence sur les interactions critiques, PWA-ready

**Marché Cible**: E-commerce de luxe nécessitant une UI/UX premium avec backend robuste

## 2. CORE TECHNICAL OBJECTIVES

### Fonctionnels (Critiques):
1. **Rendu Fidèle Canvas**: Conversion exacte du JSON Canvas en UI React/NextUI
2. **Système d'Authentification**: Inscription/Connexion avec rôles (client/admin)
3. **Paiements Stripe**: Checkout complet avec gestion des commandes
4. **Notifications Multi-canaux**: Push (Expo), Telegram, Discord
5. **Administration Complète**: Dashboard admin avec CRUD produits/commandes
6. **Upload Media**: Stockage cloud via Cloudflare R2
7. **Tâches Planifiées**: Cron jobs pour rappels, nettoyage, rapports
8. **Multi-tenant**: Support pour plusieurs marques/boutiques

### Non-Fonctionnels:
- **Latence**: <100ms pour les interactions UI, <500ms pour les requêtes API
- **Scalabilité**: Support 10k utilisateurs simultanés, auto-scaling horizontal
- **Disponibilité**: 99.9% uptime, failover automatique
- **Sécurité**: OWASP Top 10 compliance, chiffrement end-to-end
- **Maintenabilité**: Code modulaire, tests automatisés >80% coverage
- **Cross-platform**: Web responsive + PWA pour mobile

## 3. TECH STACK SELECTION & JUSTIFICATION

**Stack Sélectionnée**: `react-vite` (React Vite + HeroUI + Canvas Engine)

**Matrice de Décision**:

| Critère | Next.js | React Vite | ExpoStack | Score |
|---------|---------|------------|-----------|-------|
| **Canvas Engine** | ✅ | ✅✅ (Native) | ✅ | 2 |
| **Performance Dev** | ⚡ | ⚡⚡⚡ (Vite) | ⚡⚡ | 3 |
| **UI Premium** | ✅ (HeroUI) | ✅✅ (HeroUI+Canvas) | ✅ | 2 |
| **Complexité Backend** | ✅✅ (Fullstack) | ✅ (API séparée) | ✅✅✅ (Monorepo) | 1 |
| **PWA Support** | ✅ | ✅✅ (Vite PWA) | ⚠️ | 2 |
| **Time-to-Market** | ⚡⚡ | ⚡⚡⚡ (Rapide) | ⚡ | 3 |
| **Total** | 8 | **13** | 8 | |

**Justification**:
- **Vite** offre HMR ultra-rapide pour le développement Canvas
- **HeroUI** fournit les composants premium requis (cards, buttons avec ripple)
- **Architecture Pentagon** possible avec séparation claire frontend/backend
- **PWA native** via `vite-plugin-pwa` pour notifications push
- **Meilleur fit** pour un frontend complexe avec backend API séparé

**Stack Technique Finale**:
```yaml
Frontend:
  Framework: React 18 + TypeScript
  Bundler: Vite 5
  UI Library: @heroui/react (NextUI v2)
  Animations: framer-motion
  Styling: Tailwind CSS + CSS Modules
  Icons: lucide-react
  State Management: Zustand + React Query
  Routing: React Router DOM v6
  Form Handling: React Hook Form + Zod

Backend (API):
  Runtime: Node.js 20 + Hono.js
  ORM: Drizzle ORM
  Database: PostgreSQL (primary) + Redis (cache)
  File Storage: Cloudflare R2 (S3-compatible)
  Payments: Stripe API
  Notifications: Expo Push + Telegram Bot + Discord Webhook
  Auth: JWT + bcrypt
  Real-time: Socket.IO

Infrastructure:
  Container: Docker + Docker Compose
  CI/CD: GitHub Actions
  Monitoring: Sentry + LogRocket
  Hosting: Vercel (Frontend) + Railway (Backend)
```

## 4. PENTAGON ARCHITECTURE 2.0

### Niveau 1: Central Controller (Gateway)
**Responsabilité**: Point d'entrée unique, sécurité, rate limiting, routing

```
src/Level1_CentralController/
├── System.ts              # Initialisation système
├── AuthGateway.ts         # JWT validation, permissions
├── APIGateway.ts          # Routing API requests
├── RateLimiter.ts         # Rate limiting (Redis)
├── RequestLogger.ts       # Audit logging
└── ErrorHandler.ts        # Centralized error handling
```

**Modules Concrets**:
- **AuthGateway**: Validation JWT, vérification rôles (user/admin)
- **RateLimiter**: 100 req/min par IP, 1000 req/min par utilisateur
- **APIGateway**: Routing vers les services Level3
- **CORS Manager**: Configuration cross-origin sécurisée

### Niveau 2: Transmission Network (Events)
**Responsabilité**: Communication temps-réel, événements, notifications

```
src/Level2_TransmissionNetwork/
├── WebSocketManager.ts    # Socket.IO server
├── EventBus.ts            # Pub/Sub system (Redis)
├── SyncEngine.ts          # Real-time data sync
├── NotificationHub.ts     # Multi-channel notifications
├── WebhookDispatcher.ts   # External webhooks
└── MessageQueue.ts        # BullMQ for background jobs
```

**Modules Concrets**:
- **WebSocketManager**: Connexions temps-réel pour notifications commandes
- **NotificationHub**:
  - Push: Expo Notifications (mobile)
  - Telegram: Bot API pour updates commandes
  - Discord: Webhook pour logs admin
  - Email: Resend pour transactional emails
- **EventBus**: Événements produits (created/updated/deleted)

### Niveau 3: Substation (Business Logic)
**Responsabilité**: Logique métier, services, workflows

```
src/Level3_Substation/
├── features/
│   ├── auth/              # Authentication service
│   │   ├── AuthService.ts
│   │   ├── UserService.ts
│   │   └── SessionService.ts
│   ├── products/          # Product management
│   │   ├── ProductService.ts
│   │   ├── CatalogService.ts
│   │   └── InventoryService.ts
│   ├── orders/            # Order processing
│   │   ├── OrderService.ts
│   │   ├── CheckoutService.ts
│   │   └── ShippingService.ts
│   ├── payments/          # Stripe integration
│   │   ├── PaymentService.ts
│   │   ├── StripeWebhook.ts
│   │   └── InvoiceService.ts
│   ├── media/             # File uploads
│   │   ├── UploadService.ts
│   │   ├── R2Storage.ts
│   │   └── ImageProcessor.ts
│   └── admin/             # Admin operations
│       ├── AdminService.ts
│       ├── AnalyticsService.ts
│       └── ReportService.ts
├── CanvasProcessor.ts     # Canvas JSON parsing/rendering
├── InteractionMapper.ts   # Canvas interactions → code
├── AudioTranscriber.ts    # Audio processing (future)
└── CronScheduler.ts       # Scheduled tasks
```

**Services Critiques**:
- **PaymentService**: Intégration Stripe complète (checkout, subscriptions, refunds)
- **UploadService**: Upload vers Cloudflare R2 avec optimisation images
- **CronScheduler**: Tâches quotidiennes (nettoyage paniers, rapports)
- **CanvasProcessor**: Conversion Canvas JSON → composants React

### Niveau 4: Microgrid (Data/Persistence)
**Responsabilité**: Persistance données, cache, stockage

```
src/Level4_Microgrid/
├── DatabaseClient.ts      # Drizzle ORM wrapper
├── RedisCache.ts          # Redis client (cache/sessions)
├── R2Storage.ts           # Cloudflare R2 client
├── SQLiteLocal.ts         # Local DB (offline mode)
├── MigrationRunner.ts     # DB migrations
└── BackupService.ts       # Automated backups
```

**Stores**:
- **PostgreSQL**: Données principales (users, products, orders)
- **Redis**: Cache, sessions, rate limiting
- **Cloudflare R2**: Images produits, avatars
- **SQLite**: Données locales pour mode hors-ligne

### Niveau 5: EndUser (Frontend)
**Responsabilité**: Interface utilisateur, état local, interactions

```
src/Level5_EndUser/
├── app/
│   ├── router.tsx         # React Router configuration
│   └── store/             # Zustand stores
│       ├── auth.store.ts
│       ├── cart.store.ts
│       ├── ui.store.ts
│       └── notification.store.ts
├── components/
│   ├── shared/            # Shared components
│   │   ├── Layout/
│   │   ├── Forms/
│   │   ├── Modals/
│   │   └── Loading/
│   ├── canvas/            # Canvas rendering
│   │   ├── CanvasRenderer.tsx    # Main renderer
│   │   ├── CanvasParser.ts       # JSON parsing
│   │   ├── NavbarRenderer.tsx    # Navbar from Canvas
│   │   ├── CardRenderer.tsx      # Card from Canvas
│   │   └── ProductCardRenderer.tsx # ProductCard from Canvas
│   ├── features/          # Feature components
│   │   ├── ProductGrid/
│   │   ├── Checkout/
│   │   ├── UserProfile/
│   │   └── AdminDashboard/
│   └── ui/                # Base UI components
│       ├── buttons/
│       ├── cards/
│       ├── inputs/
│       └── navigation/
├── engine/
│   └── bindings/
│       └── InteractionEngine.ts  # Canvas interactions handler
├── hooks/                 # Custom React hooks
│   ├── useAuth.ts
│   ├── useCart.ts
│   ├── useNotifications.ts
│   └── useCanvasInteractions.ts
├── pages/                 # Page components
│   ├── Home/
│   ├── Product/
│   ├── Cart/
│   ├── Checkout/
│   ├── Admin/
│   └── Auth/
├── services/              # Frontend services
│   ├── api/
│   ├── websocket/
│   └── notification/
├── styles/                # Global styles
│   ├── index.css
│   ├── tailwind.css
│   └── animations.css
├── utils/                 # Utilities
│   ├── formatters.ts
│   ├── validators.ts
│   └── constants.ts
├── App.tsx                # Root component
├── main.tsx               # Entry point
└── index.css              # Global CSS
```

**Composants Canvas Spécifiques**:
- **CanvasRenderer**: Composant principal qui parse le JSON Canvas
- **InteractionEngine**: Gère les bindings (navigate, showNotification, etc.)
- **ProductCardRenderer**: Affiche les ProductCards avec images Unsplash

## 5. DATA MODELS (Schémas Détaillés)

### User Schema (Multi-tenant)
```typescript
// src/Level4_Microgrid/schemas/user.ts
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').references(() => tenants.id), // Multi-tenant
  email: varchar('email', { length: 255 }).unique().notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: enum('role', ['customer', 'admin', 'super_admin']).default('customer'),
  stripeCustomerId: varchar('stripe_customer_id', { length: 255 }),
  
  // Profile
  firstName: varchar('first_name', { length: 100 }),
  lastName: varchar('last_name', { length: 100 }),
  avatarUrl: text('avatar_url'),
  phone: varchar('phone', { length: 20 }),
  
  // Preferences
  notificationPreferences: jsonb('notification_preferences').$type<{
    push: boolean;
    email: boolean;
    telegram: boolean;
    discord: boolean;
  }>().default({ push: true, email: true, telegram: false, discord: false }),
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  lastLoginAt: timestamp('last_login_at'),
  
  // Soft delete
  deletedAt: timestamp('deleted_at'),
});

// Relations
export const userRelations = relations(users, ({ one, many }) => ({
  tenant: one(tenants, { fields: [users.tenantId], references: [tenants.id] }),
  orders: many(orders),
  sessions: many(sessions),
  notifications: many(notifications),
}));
```

### Product Schema
```typescript
// src/Level4_Microgrid/schemas/product.ts
export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').references(() => tenants.id),
  
  // Product details
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).unique().notNull(),
  description: text('description'),
  price: decimal('price', { precision: 10, scale: 2 }).notNull(),
  compareAtPrice: decimal('compare_at_price', { precision: 10, scale: 2 }),
  costPerItem: decimal('cost_per_item', { precision: 10, scale: 2 }),
  
  // Inventory
  sku: varchar('sku', { length: 100 }).unique(),
  barcode: varchar('barcode', { length: 100 }),
  inventoryQuantity: integer('inventory_quantity').default(0),
  allowBackorder: boolean('allow_backorder').default(false),
  trackInventory: boolean('track_inventory').default(true),
  
  // Media
  imageUrls: jsonb('image_urls').$type<string[]>().default([]),
  primaryImageUrl: text('primary_image_url'),
  
  // Variants
  hasVariants: boolean('has_variants').default(false),
  variantOptions: jsonb('variant_options').$type<Array<{
    name: string;
    values: string[];
  }>>().default([]),
  
  // SEO
  seoTitle: varchar('seo_title', { length: 255 }),
  seoDescription: text('seo_description'),
  
  // Status
  status: enum('status', ['draft', 'active', 'archived']).default('draft'),
  publishedAt: timestamp('published_at'),
  
  // Canvas metadata
  canvasData: jsonb('canvas_data').$type<CanvasComponent[]>(), // Original Canvas JSON
  
  // Timestamps
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
```

### Order Schema (avec Stripe)
```typescript
// src/Level4_Microgrid/schemas/order.ts
export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderNumber: varchar('order_number', { length: 50 }).unique().notNull(),
  tenantId: uuid('tenant_id').references(() => tenants.id),
  userId: uuid('user_id').references(() => users.id),
  
  // Customer info
  customerEmail: varchar('customer_email', { length: 255 }).notNull(),
  customerName: varchar('customer_name', { length: 255 }),
  shippingAddress: jsonb('shipping_address').$type<ShippingAddress>(),
  billingAddress: jsonb('billing_address').$type<BillingAddress>(),
  
  // Financials
  subtotal: decimal('subtotal', { precision: 10, scale: 2 }).notNull(),
  taxAmount: decimal('tax_amount', { precision: 10, scale: 2 }).default('0.00'),
  shippingAmount: decimal('shipping_amount', { precision: 10, scale: 2 }).default('0.00'),
  discountAmount: decimal('discount_amount', { precision: 10, scale: 2 }).default('0.00'),
  total: decimal('total', { precision: 10, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 3 }).default('USD'),
  
  // Stripe integration
  stripePaymentIntentId: varchar('stripe_payment_intent_id', { length: 255 }),
  stripeSessionId: varchar('stripe_session_id', { length: 255 }),
  stripeChargeId: varchar('stripe_charge_id', { length: 255 }),
  paymentStatus: enum('payment_status', [
    'pending', 'processing', 'requires_action', 
    'requires_capture', 'succeeded', 'canceled', 'failed'
  ]).default('pending'),
  
  // Fulfillment
  fulfillmentStatus: enum('fulfillment_status', [
    'unfulfilled', 'partially_fulfilled', 'fulfilled',