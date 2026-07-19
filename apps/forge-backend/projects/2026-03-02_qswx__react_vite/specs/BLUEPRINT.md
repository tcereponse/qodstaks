# BLUEPRINT - Staks SaaS Dashboard (Standard Nuclear 2.0)

## 1. VISION & STRATEGIC POSITIONING

**Mission:** Créer un dashboard SaaS d'élite qui transforme les données brutes en insights actionnables avec une expérience utilisateur premium. Le système combine la fidélité visuelle absolue du Canvas fourni avec les capacités d'entreprise d'une architecture Pentagon.

**Différenciation Compétitive:**
- **Canvas-to-Code Fidélité:** Interface générée automatiquement depuis les spécifications JSON du Canvas, garantissant une correspondance pixel-perfect
- **Architecture Pentagon 2.0:** Séparation stricte des préoccupations sur 5 niveaux pour une scalabilité infinie
- **Interactions Intelligentes:** Système de binding d'événements qui transforme les maquettes statiques en interfaces fonctionnelles
- **Multi-tenancy Native:** Isolation complète des données et configuration par client dès la conception

## 2. CORE TECHNICAL OBJECTIVES

### Fonctionnels (Critiques):
1. **Dashboard Canvas Fidèle:** Rendu exact des 6 composants spécifiés avec leurs positions absolues
2. **Système d'Interactions:** Implémentation complète des triggers (onClick, onMount) et bindings (navigate, updateStore, showNotification)
3. **Multi-tenancy:** Isolation des données par organisation avec rôles utilisateurs
4. **Paiements Stripe:** Abonnements, facturation, portail client
5. **Notifications Multi-canaux:** Push (Expo), Telegram, Discord, email
6. **Uploads Media:** Stockage sur Cloudflare R2 avec traitement
7. **Widget SDK:** Système d'embeddable pour intégration tierce
8. **Admin UI:** Interface de gestion complète avec analytics

### Non-Fonctionnels:
- **Latence:** <100ms pour les opérations CRUD, <200ms pour les rendus initiaux
- **Scalabilité:** Support de 10K organisations, 1M utilisateurs
- **Memory Hygiene:** Garbage collection optimisé, streaming des données volumineuses
- **Cross-platform:** Web (React) + Mobile (React Native via Expo)
- **Disponibilité:** 99.9% uptime avec fallbacks régionaux

## 3. PENTAGON ARCHITECTURE 2.0

### Level 1: Central Controller (Gateway)
**Rôle:** Point d'entrée unique, sécurité, routage
```
src/Level1_CentralController/
├── System.ts              # Initialisation système
├── AuthGateway.ts         # JWT validation, multi-tenancy header
├── APIGateway.ts          # Routing intelligent, load balancing
├── RateLimiter.ts         # Rate limiting par organisation
└── ValidationMiddleware.ts # Zod validation pipeline
```

### Level 2: Transmission Network (Events/Sockets)
**Rôle:** Communication temps-réel, bus d'événements
```
src/Level2_TransmissionNetwork/
├── WebSocketManager.ts    # Socket.IO avec rooms par tenant
├── EventBus.ts           # Pub/Sub distribué (Redis)
├── SyncEngine.ts         # Synchronisation données temps-réel
├── NotificationHub.ts    # Distribution notifications multi-canaux
└── WebhookDispatcher.ts  # Webhooks vers services externes
```

### Level 3: Substation (Business Logic)
**Rôle:** Logique métier, services complexes
```
src/Level3_Substation/
├── features/
│   ├── auth/             # Authentification, autorisation
│   ├── dashboard/        # Logique dashboard (Canvas processing)
│   ├── billing/          # Stripe integration, subscriptions
│   ├── notifications/    # Service de notifications
│   └── media/           # Uploads, transformations
├── CanvasProcessor.ts    # Parsing JSON Canvas → composants
├── InteractionMapper.ts  # Mapping triggers → bindings
├── PaymentService.ts    # Abstraction Stripe
├── AudioTranscriber.ts  # Whisper/Deepgram integration
└── WidgetSDKService.ts  # Génération widgets embeddable
```

### Level 4: Microgrid (Data/Persistence)
**Rôle:** Persistence, cache, stockage
```
src/Level4_Microgrid/
├── DatabaseClient.ts     # PostgreSQL (Drizzle ORM)
├── RedisCache.ts        # Cache Redis cluster
├── R2Storage.ts         # Cloudflare R2 pour médias
├── SQLiteLocal.ts       # SQLite pour données offline mobile
└── SearchEngine.ts      # ElasticSearch/Meilisearch
```

### Level 5: EndUser (Frontend State)
**Rôle:** Interface utilisateur, état local
```
src/Level5_EndUser/
├── app/
│   ├── router.tsx       # React Router avec lazy loading
│   └── store/           # Zustand stores par feature
├── components/
│   ├── shared/          # Composants réutilisables
│   └── canvas/
│       └── CanvasRenderer.tsx # Rendu Canvas → HeroUI
├── engine/
│   └── bindings/
│       └── InteractionEngine.ts # Exécution des bindings
├── hooks/               # Custom hooks
├── utils/               # Helpers
├── App.tsx              # Point d'entrée React
├── main.tsx             # Initialisation
└── index.css            # Styles globaux
```

## 4. NUCLEAR DOCUMENTATION PILLARS (.tiger/LLMDOC/)

### INTERFACE_CONTRACTS
```typescript
// API Contracts (OpenAPI 3.1)
export interface CanvasSpec {
  type: 'Navbar' | 'Card' | 'StatsCard' | 'DataTable';
  props: Record<string, any>;
  styles: CSSProperties;
  interactions?: Array<{
    trigger: 'onClick' | 'onMount' | 'onHover';
    binding: 'navigate' | 'updateStore' | 'showNotification' | 'openModal';
    target: string;
    payload?: any;
  }>;
}

// WebSocket Events
export type WSEvent = 
  | { type: 'CANVAS_UPDATE'; payload: CanvasSpec[] }
  | { type: 'NOTIFICATION'; payload: Notification }
  | { type: 'DATA_SYNC'; payload: SyncData };

// Service Interfaces
export interface IPaymentService {
  createSubscription(tenantId: string, plan: Plan): Promise<Subscription>;
  createPortalSession(tenantId: string): Promise<string>;
}
```

### DATA_SCHEMA
```sql
-- PostgreSQL Schema (Drizzle)
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  stripe_customer_id VARCHAR(255),
  subscription_status VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'member',
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(tenant_id, email)
);

CREATE TABLE canvas_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  spec JSONB NOT NULL, -- Canvas JSON
  version INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  channel VARCHAR(50), -- 'push' | 'telegram' | 'discord' | 'email'
  type VARCHAR(100),
  title VARCHAR(255),
  body TEXT,
  metadata JSONB DEFAULT '{}',
  sent_at TIMESTAMP,
  read_at TIMESTAMP
);
```

### UI_ATOMIC_CATALOG
```typescript
// Design Tokens
export const designTokens = {
  colors: {
    background: '#0f172a',
    foreground: '#f8fafc',
    primary: '#3b82f6',
    card: '#1e293b'
  },
  spacing: {
    navbarHeight: '60px',
    sidebarWidth: '200px',
    cardPadding: '24px'
  }
};

// Component Mapping (Canvas Type → HeroUI Component)
export const componentMap = {
  Navbar: ({ props, styles }) => (
    <Navbar style={styles}>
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
  StatsCard: ({ props, styles }) => (
    <Card isBlurred style={styles}>
      <CardBody>
        <p className="text-sm text-default-500">{props.title}</p>
        <p className="text-2xl font-bold">{props.value}</p>
      </CardBody>
    </Card>
  ),
  DataTable: ({ props, styles }) => (
    <Table aria-label={props.title} style={styles}>
      <TableHeader>
        {props.columns.map(col => (
          <TableColumn key={col.key}>{col.header}</TableColumn>
        ))}
      </TableHeader>
      <TableBody>
        {props.data.map(row => (
          <TableRow key={row.user}>
            <TableCell>{row.user}</TableCell>
            <TableCell>
              <Chip color={row.status === 'Completed' ? 'success' : 'warning'}>
                {row.status}
              </Chip>
            </TableCell>
            <TableCell>{row.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
};
```

### DECISION_LOG
| Date | Décision | Alternatives | Justification |
|------|----------|--------------|---------------|
| 2026-03-02 | Stack: React Vite + HeroUI | Next.js, ExpoStack | Vite offre meilleur DX pour dashboard complexe, HeroUI fournit composants premium |
| 2026-03-02 | State: Zustand | Redux, Context API | Simplicité, performance, intégration TypeScript native |
| 2026-03-02 | ORM: Drizzle | Prisma, TypeORM | Type-safety maximal, migrations simples, meilleures perfs |
| 2026-03-02 | Realtime: Socket.IO | WebSockets natifs, SSE | Rooms intégrés, fallback HTTP, écosystème mature |
| 2026-03-02 | Storage: Cloudflare R2 | AWS S3, Backblaze | Coût zéro egress, intégration Workers native |

### VALIDATION_CHECKLIST
- [ ] Canvas JSON parsé correctement → composants HeroUI
- [ ] Tous les triggers (onClick, onMount) exécutent les bindings correspondants
- [ ] Multi-tenancy: données isolées par `tenant_id`
- [ ] Stripe: webhooks configurés, subscriptions fonctionnelles
- [ ] Notifications: push (Expo), Telegram, Discord opérationnels
- [ ] Uploads: fichiers vers R2, URLs signées
- [ ] Widget SDK: iframe embed fonctionnel avec auth
- [ ] Admin UI: toutes les fonctionnalités de gestion accessibles
- [ ] Performance: LCP < 2.5s, FID < 100ms

## 5. DATA MODELS DÉTAILLÉS

### Tenant Model
```typescript
export interface Tenant {
  id: string;
  name: string;
  slug: string;
  config: {
    theme: 'dark' | 'light';
    branding: {
      logoUrl?: string;
      primaryColor: string;
    };
    features: {
      canUpload: boolean;
      maxUsers: number;
      allowedDomains: string[];
    };
  };
  billing: {
    stripeCustomerId?: string;
    subscriptionId?: string;
    plan: 'free' | 'pro' | 'enterprise';
    status: 'active' | 'past_due' | 'canceled';
    currentPeriodEnd: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

### User Model
```typescript
export interface User {
  id: string;
  tenantId: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  preferences: {
    notifications: {
      email: boolean;
      push: boolean;
      telegram: boolean;
    };
    ui: {
      sidebarCollapsed: boolean;
      density: 'compact' | 'comfortable';
    };
  };
  lastLoginAt?: Date;
  createdAt: Date;
}
```

### Canvas Config Model
```typescript
export interface CanvasConfig {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  spec: CanvasSpec[]; // Array from user input
  interactions: InteractionMap[];
  version: number;
  isActive: boolean;
  publishedAt?: Date;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}
```

## 6. TECH STACK SELECTION

### Matrice de Décision
| Critère | React Vite | Next.js | ExpoStack | Score |
|---------|------------|---------|-----------|-------|
| Performance Dashboard | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | 5 |
| DX (Developer Exp) | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | 5 |
| Composants Premium | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | 5 |
| Multi-tenancy | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | 4 |
| Realtime Features | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | 4 |
| Mobile Ready | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | 2 |
| **TOTAL** | **25** | **24** | **23** | |

**Stack Sélectionnée:** `react-vite` (React Vite + HeroUI + Canvas Engine)

**Justification:**
1. **Performance:** Vite offre le meilleur HMR et build times pour un dashboard complexe
2. **HeroUI:** Composants premium avec glassmorphism natif, parfait pour l'esthétique demandée
3. **Canvas Engine:** Architecture déjà prévue pour le parsing JSON → composants
4. **Écosystème:** Meilleure intégration avec les libs d'animations (framer-motion) et de charting
5. **Flexibilité:** Plus facile d'intégrer des Web Workers pour le processing lourd

### Packages Core
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@heroui/react": "^2.2.0",
    "framer-motion": "^10.16.0",
    "lucide-react": "^0.309.0",
    "zustand": "^4.4.0",
    "react-router-dom": "^6.20.0",
    "socket.io-client": "^4.7.0",
    "@stripe/stripe-js": "^2.0.0",
    "@stripe/react-stripe-js": "^2.0.0",
    "date-fns": "^3.0.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "typescript": "^5.3.0",
    "tailwindcss": "^3.3.0",
    "@types/react": "^18.2.0",
    "@vitejs/plugin-react": "^4.0.0"
  }
}
```

## 7. IMPLÉMENTATION DES FEATURES REQUISES

### Stripe Integration
```typescript
// src/Level3_Substation/features/billing/StripeService.ts
export class StripeService {
  async createCheckoutSession(tenantId: string, priceId: string) {
    const session = await stripe.checkout.sessions.create({
      customer: await this.getOrCreateCustomer(tenantId),
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `${config.frontendUrl}/billing/success`,
      cancel_url: `${config.frontendUrl}/billing/cancel`,
      metadata: { tenantId }
    });
    return session.url;
  }

  async handleWebhook(event: Stripe.Event) {
    switch (event.type) {
      case 'customer.subscription.updated':
        await this.updateSubscription(event.data.object);
        break;
      case 'invoice.payment_failed':
        await this.handlePaymentFailure(event.data.object);
        break;
    }
  }
}
```

### Push Notifications (Expo)
```typescript
// src/Level2_TransmissionNetwork/NotificationHub.ts
export class NotificationHub {
  async sendPush(userId: string, notification: Notification) {
    const tokens = await this.getUserPushTokens(userId);
    
    const messages = tokens.map(token => ({
      to: token,
      sound: 'default',
      title: notification.title,
      body: notification.body,
      data: notification.metadata
    }));

    await expo.sendPushNotificationsAsync(messages);
  }

  async sendToTelegram(chatId: string, notification: Notification) {
    await telegramBot.sendMessage(chatId, 
      `*${notification.title}*\n${notification.body}`,
      { parse_mode: 'Markdown' }
    );
  }
}
```

### Multi-tenancy Implementation
```typescript
// src/Level1_CentralController/AuthGateway.ts
export class AuthGateway {
  async authenticate(req: Request) {
    const token = this.extractToken(req);
    const payload = await this.verifyJWT(token);
    
    // Vérifier que l'utilisateur appartient au tenant
    const user = await db.users.findFirst({
      where: {
        id: payload.userId,
        tenantId: payload.tenantId
      }
    });

    if (!user) throw new Error('