# BLUEPRINT - Anti-Aveugle Frontend System (Standard Nuclear 2.0)

## 1. VISION & STRATEGIC POSITIONING

**Mission**: Créer un système frontend d'élite qui transforme des spécifications Canvas JSON en interfaces React/TypeScript fonctionnelles avec fidélité pixel-parfaite, tout en intégrant des capacités enterprise complètes.

**Différenciation Compétitive**:
1. **Canvas-to-Code Zero-Loss**: Conversion 100% fidèle des designs Canvas en composants React avec préservation exacte des styles CSS-in-JS
2. **Architecture Pentagon 2.0**: Séparation stricte des préoccupations sur 5 niveaux pour une scalabilité infinie
3. **Engine-First Design**: Toute l'UI est pilotée par un moteur d'interaction centralisé permettant des mises à jour dynamiques sans recompilation
4. **Enterprise Ready**: Intégration native de paiements, notifications multi-canaux, stockage cloud et systèmes multi-tenant

**Positionnement**: Plateforme de développement frontend autonome pour équipes d'agences digitales et studios de design.

## 2. CORE TECHNICAL OBJECTIVES

### Fonctionnels (Critiques):
1. **Rendu Canvas Fidèle**: Conversion exacte des objets Canvas JSON en composants HeroUI avec styles CSS-in-JS préservés
2. **Moteur d'Interaction Complet**: Implémentation de tous les bindings (openUrl, navigate, updateStore, showNotification, openModal)
3. **Système d'Authentification Multi-Tenant**: Support pour organisations, équipes et rôles granulaires
4. **Intégrations Enterprise**:
   - Paiements Stripe avec abonnements et facturation
   - Notifications push (Expo) + Telegram + Discord
   - Stockage fichiers Cloudflare R2 / AWS S3
   - Transcription audio en temps réel
   - Widget SDK embarquable
   - Tâches cron pour maintenance

### Non-Fonctionnels:
- **Latence**: <100ms pour les interactions utilisateur
- **Scalabilité**: Support de 10K+ composants Canvas simultanés
- **Memory Hygiene**: Garbage collection automatique des composants non-visibles
- **Cross-Platform**: Web (React) + Mobile (React Native via NativeWind)
- **Zero Bundle Bloat**: Code-splitting automatique par niveau Pentagon

## 3. PENTAGON ARCHITECTURE 2.0

### Niveau 1: CentralController (Gateway)
**Responsabilité**: Point d'entrée unique, sécurité, rate limiting, routing
```
src/Level1_CentralController/
├── SystemGateway.ts          # Initialisation système
├── AuthGateway.ts           # JWT validation, multi-tenant
├── APIGateway.ts           # Routing API vers niveaux inférieurs
├── RateLimiter.ts          # Limite par IP/organisation
├── RequestValidator.ts     # Validation Zod des payloads
└── ErrorHandler.ts         # Formatage erreurs standardisé
```

### Niveau 2: TransmissionNetwork (Events/Sockets)
**Responsabilité**: Communication temps réel, bus d'événements, sync
```
src/Level2_TransmissionNetwork/
├── WebSocketManager.ts     # Gestion connections Socket.IO
├── EventBus.ts            # Pub/Sub cross-niveaux
├── SyncEngine.ts          # Sync données en temps réel
├── NotificationHub.ts     # Distribution notifications multi-canaux
├── RealtimeState.ts       # État partagé temps réel
└── PresenceTracker.ts     # Suivi utilisateurs en ligne
```

### Niveau 3: Substation (Business Logic)
**Responsabilité**: Logique métier, services externes, transformations
```
src/Level3_Substation/
├── CanvasProcessor.ts     # Parsing/validation Canvas JSON
├── InteractionMapper.ts   # Mapping triggers → bindings
├── PaymentService.ts      # Intégration Stripe complète
├── AudioTranscriber.ts    # Transcription via Whisper/Deepgram
├── WidgetSDKService.ts    # Génération SDK embarquable
├── CronJobScheduler.ts    # Gestion tâches périodiques
├── FileUploadService.ts   # Upload vers R2/S3
└── NotificationService.ts # Envoi Telegram/Discord/Email
```

### Niveau 4: Microgrid (Data/Persistence)
**Responsabilité**: Persistance, cache, stockage local
```
src/Level4_Microgrid/
├── DatabaseClient.ts      # Connection PostgreSQL (Drizzle)
├── RedisCache.ts         # Cache Redis pour performances
├── R2Storage.ts          # Client Cloudflare R2
├── SQLiteLocal.ts        # Base locale pour offline-first
├── DataReplicator.ts     # Réplication multi-sources
└── BackupManager.ts      # Sauvegarde automatique
```

### Niveau 5: EndUser (Frontend State)
**Responsabilité**: UI, état client, rendu, interactions
```
src/Level5_EndUser/
├── Dashboard.tsx         # Interface principale
├── ComponentLibrary.tsx  # Bibliothèque composants
├── canvas/
│   ├── CanvasRenderer.tsx # Rendu Canvas → HeroUI
│   └── StyleMapper.ts    # Mapping styles CSS → Tailwind
├── engine/
│   ├── InteractionEngine.ts # Exécution bindings
│   └── BindingRegistry.ts  # Registre des bindings disponibles
├── AnimationController.ts # Gestion animations Framer Motion
├── StateManager.ts       # Zustand pour état global
└── hooks/
    ├── useCanvas.ts      # Hook chargement Canvas
    ├── useInteraction.ts # Hook exécution interactions
    └── useRealtime.ts    # Hook données temps réel
```

## 4. TECH STACK SELECTION

**Stack Choisie**: `vite-heroui-canvas` (React Vite + HeroUI + Canvas Engine)

**Matrice de Décision**:

| Critère | Next.js | ExpoStack | **Vite+HeroUI** | T3 Stack |
|---------|---------|-----------|-----------------|----------|
| Canvas Fidélité | ⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| Performance Build | ⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| Glassmorphism | ⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| Enterprise Features | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| Dev Experience | ⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| Mobile Ready | ❌ | ✅ | ⭐ (via NativeWind) | ❌ |

**Justification**:
1. **Vite 5**: Build ultra-rapide (<1s HMR) essentiel pour développement Canvas itératif
2. **HeroUI**: Design system premium avec glassmorphism natif et composants avancés
3. **TypeScript Strict**: Sécurité type pour systèmes complexes
4. **Framer Motion**: Animations professionnelles pour interactions Canvas
5. **Tailwind CSS**: Utilitaires CSS pour réplication exacte des styles Canvas

## 5. DATA MODELS (Drizzle ORM)

### Organisation (Multi-Tenant)
```typescript
// src/Level4_Microgrid/schemas/organization.ts
export const organizations = pgTable('organizations', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: varchar('slug', { length: 50 }).unique().notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  plan: varchar('plan', { 
    enum: ['free', 'pro', 'enterprise'] 
  }).default('free'),
  stripeCustomerId: varchar('stripe_customer_id', { length: 100 }),
  settings: jsonb('settings').$type<OrganizationSettings>(),
  createdAt: timestamp('created_at').defaultNow(),
});

export type Organization = typeof organizations.$inferSelect;
```

### Canvas Definition
```typescript
// src/Level4_Microgrid/schemas/canvas.ts
export const canvases = pgTable('canvases', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 100 }).notNull(),
  definition: jsonb('definition').$type<CanvasComponent[]>().notNull(),
  version: integer('version').default(1),
  interactions: jsonb('interactions').$type<CanvasInteraction[]>(),
  styles: jsonb('styles').$type<CanvasStyles>(),
  publishedAt: timestamp('published_at'),
  createdAt: timestamp('created_at').defaultNow(),
});
```

### User & Authentication
```typescript
// src/Level4_Microgrid/schemas/auth.ts
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  name: varchar('name', { length: 100 }),
  avatarUrl: text('avatar_url'),
  organizationId: uuid('organization_id')
    .references(() => organizations.id),
  role: varchar('role', { 
    enum: ['owner', 'admin', 'editor', 'viewer'] 
  }).default('viewer'),
  notificationPreferences: jsonb('notification_preferences')
    .$type<NotificationPreferences>(),
});

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id),
  expiresAt: timestamp('expires_at').notNull(),
});
```

### Payment & Subscriptions
```typescript
// src/Level4_Microgrid/schemas/payments.ts
export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id')
    .references(() => organizations.id),
  stripeSubscriptionId: varchar('stripe_subscription_id'),
  status: varchar('status', {
    enum: ['active', 'canceled', 'past_due', 'unpaid']
  }),
  currentPeriodStart: timestamp('current_period_start'),
  currentPeriodEnd: timestamp('current_period_end'),
  cancelAtPeriodEnd: boolean('cancel_at_period_end').default(false),
});
```

## 6. IMPLÉMENTATION CANVAS SPECIFIC

### CanvasRenderer.tsx (Niveau 5)
```typescript
// src/Level5_EndUser/canvas/CanvasRenderer.tsx
import React from 'react';
import { Button, Card } from '@heroui/react';
import { motion } from 'framer-motion';
import { useInteractionEngine } from '../engine/InteractionEngine';
import { StyleMapper } from './StyleMapper';

interface CanvasComponent {
  type: 'Button' | 'Card' | 'Input' | 'Text';
  props: Record<string, any>;
  styles: Record<string, string | number>;
  interactions?: Array<{
    trigger: 'onClick' | 'onMount' | 'onHover';
    binding: 'openUrl' | 'navigate' | 'updateStore' | 'showNotification';
    target: string;
  }>;
}

interface CanvasRendererProps {
  components: CanvasComponent[];
  canvasId: string;
}

export const CanvasRenderer: React.FC<CanvasRendererProps> = ({ 
  components, 
  canvasId 
}) => {
  const interactionEngine = useInteractionEngine();

  const renderComponent = (component: CanvasComponent, index: number) => {
    const mappedStyles = StyleMapper.mapCanvasToTailwind(component.styles);
    const interactionHandlers = interactionEngine.createHandlers(
      component.interactions || [],
      canvasId
    );

    switch (component.type) {
      case 'Button':
        return (
          <motion.div
            key={index}
            style={{ position: 'absolute', ...mappedStyles.position }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              {...component.props}
              className={mappedStyles.className}
              style={mappedStyles.inlineStyles}
              variant="shadow"
              onPress={interactionHandlers.onClick}
              isIconOnly={!component.props.children}
            >
              {component.props.children}
            </Button>
          </motion.div>
        );

      case 'Card':
        return (
          <motion.div
            key={index}
            style={{ position: 'absolute', ...mappedStyles.position }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card
              isBlurred
              className={`bg-background/80 ${mappedStyles.className}`}
              style={mappedStyles.inlineStyles}
            >
              {component.props.children}
            </Card>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="relative w-full h-screen bg-background">
      {components.map(renderComponent)}
    </div>
  );
};
```

### InteractionEngine.ts (Niveau 5)
```typescript
// src/Level5_EndUser/engine/InteractionEngine.ts
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@heroui/react';
import { Level3_Substation } from '../../Level3_Substation';

export type InteractionBinding = 
  | 'openUrl'
  | 'navigate'
  | 'updateStore'
  | 'showNotification'
  | 'openModal'
  | 'triggerPayment'
  | 'startAudioTranscription'
  | 'uploadFile';

export interface Interaction {
  trigger: string;
  binding: InteractionBinding;
  target: string;
  payload?: Record<string, any>;
}

export class InteractionEngine {
  private navigate: ReturnType<typeof useNavigate>;
  private toast: ReturnType<typeof useToast>;
  private substation: Level3_Substation;

  constructor(
    navigate: ReturnType<typeof useNavigate>,
    toast: ReturnType<typeof useToast>
  ) {
    this.navigate = navigate;
    this.toast = toast;
    this.substation = new Level3_Substation();
  }

  async execute(binding: InteractionBinding, target: string, payload?: any) {
    switch (binding) {
      case 'openUrl':
        window.open(target, '_blank', 'noopener,noreferrer');
        break;

      case 'navigate':
        this.navigate(target);
        break;

      case 'updateStore':
        // Utilise Zustand store
        await this.substation.updateCanvasStore(target, payload);
        break;

      case 'showNotification':
        this.toast({
          title: payload?.title || 'Notification',
          description: target,
          color: payload?.color || 'default',
        });
        // Envoi également vers Telegram/Discord si configuré
        await this.substation.sendNotification({
          channel: 'all',
          message: target,
          type: 'user_action',
        });
        break;

      case 'triggerPayment':
        const session = await this.substation.createStripeCheckout({
          priceId: target,
          successUrl: `${window.location.origin}/payment/success`,
          cancelUrl: `${window.location.origin}/payment/cancel`,
        });
        window.location.href = session.url;
        break;

      case 'startAudioTranscription':
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const transcription = await this.substation.transcribeAudio(stream);
        await this.substation.updateCanvasStore('transcription', transcription);
        break;

      case 'uploadFile':
        const input = document.createElement('input');
        input.type = 'file';
        input.onchange = async (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (file) {
            const url = await this.substation.uploadToR2(file, target);
            await this.substation.updateCanvasStore('uploadedFile', url);
          }
        };
        input.click();
        break;

      default:
        console.warn(`Binding non implémenté: ${binding}`);
    }
  }

  createHandlers(interactions: Interaction[], canvasId: string) {
    const handlers: Record<string, () => void> = {};

    interactions.forEach((interaction) => {
      handlers[interaction.trigger] = () => {
        this.execute(
          interaction.binding,
          interaction.target,
          interaction.payload
        ).catch(console.error);
      };
    });

    return handlers;
  }
}

// Hook React
export const useInteractionEngine = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  return useCallback(
    () => new InteractionEngine(navigate, toast),
    [navigate, toast]
  );
};
```

## 7. INTÉGRATIONS ENTERPRISE

### PaymentService.ts (Niveau 3)
```typescript
// src/Level3_Substation/PaymentService.ts
import Stripe from 'stripe';
import { db } from '../../Level4_Microgrid/DatabaseClient';

export class PaymentService {
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2024-12-18-preview',
    });
  }

  async createCheckoutSession(params: {
    organizationId: string;
    priceId: string;
    successUrl: string;
    cancelUrl: string;
  }) {
    const organization = await db.query.organizations.findFirst({
      where: (org, { eq }) => eq(org.id, params.organizationId),
    });

    let customerId = organization?.stripeCustomerId;

    if (!customerId) {
      const customer = await this.stripe.customers.create({
        email: organization?.billingEmail,
        metadata: { organizationId: params.organizationId },
      });
      customerId = customer.id;
      
      await db.update(organizations)
        .set({ stripeCustomerId: customerId })
        .where(eq(organizations.id, params.organizationId));
    }

    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      line_items: [{ price: params.priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: params.successUrl,
     