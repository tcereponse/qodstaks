# BLUEPRINT - audit_nuclear_test

## 1. VISION & STRATEGIC POSITIONING

**Mission**: Créer une plateforme SaaS multi-tenant de surveillance et d'audit nucléaire en temps réel, combinant IA avancée, analyse de données massives et interfaces collaboratives.

**Positionnement Unique**:
- **Intelligence Contextuelle**: Agent IA avec RAG spécifique au domaine nucléaire (réglementations, protocoles, données historiques)
- **Surveillance Temps Réel**: Websockets pour monitoring continu avec alertes instantanées
- **Multi-tenancy Granulaire**: Isolation stricte des données entre clients avec gouvernance fine
- **Écosystème Intégré**: Widget SDK pour intégration dans les systèmes existants des clients

**Avantage Compétitif**:
1. **Précision Réglementaire**: Base de connaissances RAG constamment mise à jour avec les normes internationales (AIEA, ASN, etc.)
2. **Réactivité Opérationnelle**: Alertes multi-canaux (Telegram, Discord, Email) pour incidents critiques
3. **Extensibilité**: Architecture Pentagon permettant l'ajout de modules spécialisés (radiologie, sécurité, maintenance)

## 2. CORE TECHNICAL OBJECTIVES

### Fonctionnels (Critiques):
1. **Multi-tenancy**: Isolation complète des données, configuration par client, quotas personnalisés
2. **Authentification OAuth2**: Support Google, GitHub, Microsoft avec RBAC hiérarchique
3. **Paiements Stripe**: Abonnements, facturation usage, portail client, webhooks
4. **Agent IA RAG**: Indexation vectorielle, recherche sémantique, génération de rapports
5. **Websockets Temps Réel**: Monitoring live, notifications push, collaboration
6. **Dashboard Admin**: Analytics, gestion clients, audit système
7. **Widget SDK**: API React/JS pour intégration externe
8. **Audio/Transcription**: Analyse d'appels, détection d'anomalies
9. **Notifications**: Telegram, Discord, Email, SMS
10. **Stockage R2/S3**: Uploads sécurisés, versioning
11. **Cron Jobs**: Maintenance automatique, rapports périodiques

### Non-Fonctionnels:
- **Latence**: <100ms pour les opérations critiques, <2s pour les requêtes IA
- **Scalabilité**: Support 10k+ clients, 100k+ utilisateurs simultanés
- **Disponibilité**: 99.9% SLA avec redondance multi-région
- **Sécurité**: Encryption AES-256, audit trail complet, conformité RGPD/NIS2
- **Performance Mémoire**: Garbage collection optimisé, monitoring continu

## 3. PENTAGON ARCHITECTURE

### Level 1: Central (Gateway)
**Rôle**: Point d'entrée unique, routing intelligent, sécurité périmétrique

**Composants**:
```
apps/web/                          # Next.js 14 (App Router)
├── src/app/
│   ├── (auth)/                    # Pages d'authentification
│   ├── (dashboard)/               # Dashboard utilisateur
│   ├── admin/                     # Interface administrateur
│   ├── api/webhooks/              # Webhooks externes
│   └── layout.tsx                 # Layout racine avec providers
├── src/components/
│   ├── ui/                        # Composants Shadcn/ui
│   ├── dashboard/                 # Widgets dashboard
│   ├── admin/                     # Composants admin
│   └── realtime/                  # Composants websocket
└── src/lib/
    ├── auth.ts                    # Client auth
    ├── stripe.ts                  # Client Stripe
    └── websocket.ts               # Client WebSocket
```

**Tech Stack**:
- **Next.js 14**: App Router, Server Components, Streaming
- **Tailwind CSS**: Styling utility-first
- **Shadcn/ui**: Composants accessibles
- **TanStack Query**: Gestion état serveur
- **Zustand**: État client global

### Level 2: Transmission (Events)
**Rôle**: Bus d'événements, notifications, communication inter-services

**Composants**:
```
apps/api/src/modules/events/
├── websocket.gateway.ts           # Gateway Socket.io
├── notification.service.ts        # Service notifications
├── telegram.bot.ts               # Intégration Telegram
├── discord.webhook.ts            # Intégration Discord
└── email.service.ts              # Service email (Resend)
```

**Tech Stack**:
- **Socket.io**: Websockets bidirectionnels
- **BullMQ**: Queue pour notifications asynchrones
- **Telegraf**: Bot Telegram
- **Discord.js**: Webhooks Discord
- **Resend**: Email transactionnel

### Level 3: Substation (Logic)
**Rôle**: Logique métier, orchestration, règles d'affaires

**Composants**:
```
apps/api/src/modules/
├── auth/                          # Authentification
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── strategies/
│       ├── google.strategy.ts
│       ├── github.strategy.ts
│       └── microsoft.strategy.ts
├── billing/                       # Facturation Stripe
│   ├── billing.controller.ts
│   ├── billing.service.ts
│   ├── webhooks/
│   │   └── stripe.webhook.ts
│   └── subscriptions/
│       └── subscription.service.ts
├── ai-agent/                      # Agent IA RAG
│   ├── agent.controller.ts
│   ├── rag.service.ts
│   ├── vector.store.ts
│   └── prompts/
│       └── nuclear.prompts.ts
├── audio/                         # Traitement audio
│   ├── audio.controller.ts
│   ├── transcription.service.ts
│   └── whisper.service.ts
├── storage/                       # Stockage R2/S3
│   ├── storage.controller.ts
│   ├── r2.service.ts
│   └── upload.validator.ts
└── cron/                          # Tâches planifiées
    ├── report.generator.ts
    ├── data.cleaner.ts
    └── backup.service.ts
```

**Tech Stack**:
- **NestJS**: Framework backend modulaire
- **Passport.js**: Stratégies OAuth2
- **Stripe SDK**: Paiements et abonnements
- **LangChain**: Orchestration IA
- **OpenAI/Whisper**: Transcription audio
- **AWS SDK v3**: Intégration R2/S3

### Level 4: Microgrid (Data)
**Rôle**: Persistance, cache, recherche vectorielle

**Composants**:
```
packages/database/
├── src/
│   ├── schema/                    # Schémas Prisma
│   │   ├── tenant.schema.ts
│   │   ├── user.schema.ts
│   │   ├── subscription.schema.ts
│   │   ├── audit.schema.ts
│   │   └── ai-context.schema.ts
│   ├── migrations/                # Migrations
│   ├── seeds/                     # Données de test
│   └── index.ts                   # Client DB exporté
└── package.json

packages/vector-db/
├── src/
│   ├── pinecone.client.ts        # Client Pinecone
│   ├── embeddings.service.ts     # Service embeddings
│   └── rag-indexer.ts           # Indexation RAG
└── package.json
```

**Tech Stack**:
- **PostgreSQL**: Base relationnelle principale
- **Prisma**: ORM type-safe
- **Redis**: Cache et sessions
- **Pinecone**: Base vectorielle pour RAG
- **OpenAI Embeddings**: Embeddings textuels

### Level 5: EndUser (State)
**Rôle**: État utilisateur, préférences, sessions

**Composants**:
```
packages/shared/
├── src/
│   ├── types/                     # Types TypeScript
│   │   ├── tenant.types.ts
│   │   ├── user.types.ts
│   │   ├── billing.types.ts
│   │   └── ai.types.ts
│   ├── schemas/                   # Zod schemas
│   │   ├── auth.schemas.ts
│   │   ├── billing.schemas.ts
│   │   └── ai.schemas.ts
│   ├── config/                    # Configuration
│   │   ├── env.schema.ts
│   │   └── feature-flags.ts
│   └── utils/                     # Utilitaires
│       ├── logger.ts
│       ├── error-handler.ts
│       └── validation.ts
└── package.json

packages/widget-sdk/
├── src/
│   ├── components/               # Composants React
│   │   ├── AuditWidget.tsx
│   │   ├── RealTimeMonitor.tsx
│   │   └── AIAssistant.tsx
│   ├── hooks/                    # Hooks personnalisés
│   │   ├── useTenant.ts
│   │   ├── useWebSocket.ts
│   │   └── useAIQuery.ts
│   └── index.ts                  # Point d'entrée SDK
└── package.json
```

**Tech Stack**:
- **TypeScript**: Typage strict
- **Zod**: Validation runtime
- **React**: SDK widget
- **Vite**: Build SDK

## 4. DATA MODELS

### Tenant (Client)
```typescript
model Tenant {
  id          String    @id @default(cuid())
  name        String    @unique
  slug        String    @unique
  plan        PlanType  @default(FREE)
  settings    Json      // Configuration spécifique
  users       User[]
  subscriptions Subscription[]
  audits      Audit[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  @@map("tenants")
}

enum PlanType {
  FREE
  STARTER
  PROFESSIONAL
  ENTERPRISE
}
```

### User
```typescript
model User {
  id          String    @id @default(cuid())
  email       String    @unique
  name        String?
  avatar      String?
  tenantId    String
  tenant      Tenant    @relation(fields: [tenantId], references: [id])
  role        UserRole  @default(MEMBER)
  oauthProvider OAuthProvider?
  oauthId     String?
  sessions    Session[]
  preferences Json?
  lastLogin   DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  @@map("users")
  @@index([tenantId, email])
}

enum UserRole {
  SUPER_ADMIN  // Accès système complet
  TENANT_ADMIN // Admin du client
  MANAGER      // Gestion équipe
  MEMBER       // Utilisateur standard
  VIEWER       // Lecture seule
}

enum OAuthProvider {
  GOOGLE
  GITHUB
  MICROSOFT
}
```

### Subscription (Stripe)
```typescript
model Subscription {
  id              String    @id @default(cuid())
  tenantId        String
  tenant          Tenant    @relation(fields: [tenantId], references: [id])
  stripeCustomerId String   @unique
  stripeSubscriptionId String?
  status          SubscriptionStatus @default(INACTIVE)
  plan            PlanType
  currentPeriodStart DateTime?
  currentPeriodEnd   DateTime?
  cancelAtPeriodEnd Boolean @default(false)
  metadata        Json?
  invoices        Invoice[]
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  @@map("subscriptions")
  @@index([tenantId])
}

enum SubscriptionStatus {
  ACTIVE
  INACTIVE
  PAST_DUE
  CANCELED
  TRIALING
}
```

### Audit (Données Nucléaires)
```typescript
model Audit {
  id          String    @id @default(cuid())
  tenantId    String
  tenant      Tenant    @relation(fields: [tenantId], references: [id])
  title       String
  description String?
  type        AuditType
  status      AuditStatus @default(DRAFT)
  data        Json      // Données structurées
  files       File[]    // Documents attachés
  aiAnalysis  Json?     // Analyse IA
  createdById String
  createdBy   User      @relation(fields: [createdById], references: [id])
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  @@map("audits")
  @@index([tenantId, status])
  @@index([tenantId, type])
}

enum AuditType {
  RADIATION
  SAFETY
  MAINTENANCE
  COMPLIANCE
  ENVIRONMENTAL
}

enum AuditStatus {
  DRAFT
  IN_PROGRESS
  REVIEW
  APPROVED
  REJECTED
}
```

### AI Context (RAG)
```typescript
model AIContext {
  id          String    @id @default(cuid())
  tenantId    String
  tenant      Tenant    @relation(fields: [tenantId], references: [id])
  sourceType  SourceType
  sourceId    String?   // Référence document/audit
  content     String    // Texte original
  embeddings  Float[]   // Vector embeddings
  metadata    Json      // Métadonnées
  createdAt   DateTime  @default(now())
  
  @@map("ai_contexts")
  @@index([tenantId])
  @@index([embeddings]) // Index vectoriel
}

enum SourceType {
  DOCUMENT
  AUDIT
  REGULATION
  PROCEDURE
  TRAINING
}
```

### File (Stockage R2/S3)
```typescript
model File {
  id          String    @id @default(cuid())
  tenantId    String
  tenant      Tenant    @relation(fields: [tenantId], references: [id])
  name        String
  key         String    @unique // Clé S3/R2
  url         String
  size        Int
  type        String
  bucket      String    @default("audit-nuclear")
  metadata    Json?
  uploadedById String
  uploadedBy  User      @relation(fields: [uploadedById], references: [id])
  createdAt   DateTime  @default(now())
  
  @@map("files")
  @@index([tenantId])
  @@index([bucket, key])
}
```

## 5. TECH STACK SELECTION

### Stack Principale: Turborepo (Next + Nest)
**Justification**:
- **Monorepo**: Gestion unifiée frontend/backend/packages
- **Type Safety**: TypeScript end-to-end
- **Performance**: Builds incrémentaux avec Turbo
- **Scalabilité**: Architecture modulaire extensible

### Composants Clés:

#### Frontend (Next.js 14)
- **App Router**: Routing moderne avec layouts imbriqués
- **Server Components**: Performance optimale, réduction JS client
- **React Server Actions**: Mutations sans API endpoints
- **Tailwind + Shadcn**: Design system cohérent

#### Backend (NestJS)
- **Architecture Modulaire**: Séparation claire des responsabilités
- **Dependency Injection**: Testabilité et maintenabilité
- **Decorators**: Syntaxe expressive pour routes/guards
- **Microservices Ready**: Évolution vers architecture distribuée

#### Base de Données
- **PostgreSQL**: Relations complexes, transactions ACID
- **Prisma**: ORM type-safe, migrations automatiques
- **Redis**: Cache, sessions, pub/sub
- **Pinecone**: Recherche vectorielle pour RAG

#### Services Externes
- **Stripe**: Paiements, abonnements, portail client
- **OpenAI**: LLM, embeddings, transcription
- **Cloudflare R2**: Stockage objet économique
- **Resend**: Email transactionnel
- **Telegram/Discord**: Notifications temps réel

## 6. AGENT CORE COMPETENCIES

### Skills Required (MCP):

#### 1. multi-agent-patterns
**Application**: Orchestration de l'agent IA RAG avec sous-agents spécialisés
- **Supervisor Agent**: Coordination des sous-agents
- **Retrieval Agent**: Recherche dans base vectorielle
- **Analysis Agent**: Analyse de données nucléaires
- **Report Agent**: Génération de rapports structurés
- **Validation Agent**: Vérification conformité réglementaire

**Patterns Implémentés**:
- **Chain of Thought**: Raisonnement étape par étape
- **Self-Correction**: Validation et correction automatique
- **Context Switching**: Gestion de multiples sessions
- **Parallel Processing**: Exécution concurrente de tâches

#### 2. project-development
**Application**: Gestion du cycle de vie du projet
- **Pipeline Architecture**: CI/CD avec tests automatisés
- **Cost Estimation**: Monitoring des coûts OpenAI/Stripe
- **Performance Optimization**: Profiling et optimisation
- **Deployment Strategy**: Blue-green, canary releases

#### 3. test-driven-development
**Application**: Qualité et fiabilité du code
- **Unit Tests**: Fonctions métier isolées
- **Integration Tests**: APIs et bases de données
- **E2E Tests**: Flux utilisateur complets
- **Load Tests**: Performance sous charge

### Implementation Details:

#### Agent IA RAG Architecture:
```
apps/api/src/modules/ai-agent/
├── agents/
│   ├── supervisor.agent.ts      # Orchestrateur principal
│   ├── retrieval.agent.ts       # Recherche vectorielle
│   ├── analysis.agent.ts        # Analyse données
│   ├── report.agent.ts