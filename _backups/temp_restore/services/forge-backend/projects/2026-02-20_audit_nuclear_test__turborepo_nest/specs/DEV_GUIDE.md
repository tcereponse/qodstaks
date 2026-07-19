# DEV_GUIDE.md - Guide d'Implémentation Technique Avancé

## 1. SETUP & INITIALISATION

### Prérequis Système
```bash
# Node.js 18+ et pnpm requis
node --version  # >= 18.17.0
pnpm --version  # >= 8.0.0
```

### Installation Initiale
```bash
# Clone du repository
git clone <repository-url>
cd audit_nuclear_test

# Installation des dépendances
pnpm install

# Configuration des variables d'environnement
cp .env.example .env
# Éditer .env avec vos valeurs (voir section suivante)
```

### Variables d'Environnement Critiques
```bash
# apps/api/.env
DATABASE_URL="postgresql://user:password@localhost:5432/audit_nuclear"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-super-secret-jwt-key-min-32-chars"

# Stripe
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# OAuth
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."

# IA / RAG
OPENAI_API_KEY="sk-..."
PINECONE_API_KEY="..."
QDRANT_URL="http://localhost:6333"

# Notifications
TELEGRAM_BOT_TOKEN="..."
DISCORD_WEBHOOK_URL="..."
RESEND_API_KEY="re_..."

# Stockage
R2_ACCESS_KEY_ID="..."
R2_SECRET_ACCESS_KEY="..."
R2_BUCKET_NAME="audit-nuclear"
```

### Base de Données & Migrations
```bash
# Générer le client Prisma
cd packages/database
pnpm prisma generate

# Appliquer les migrations
pnpm prisma migrate dev --name init

# Seed des données initiales (rôles, permissions)
pnpm prisma db seed

# Vérifier la connexion
pnpm prisma studio
```

### Démarrage des Services
```bash
# Développement local (tous les services)
pnpm dev

# Ou services individuels
pnpm dev:web    # Next.js frontend
pnpm dev:api    # NestJS backend
pnpm dev:redis  # Redis pour queues
```

## 2. STANDARDS DE CODE

### TypeScript Configuration
```json
// tsconfig.json à la racine
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

### Conventions de Nommage
```typescript
// Fichiers : kebab-case
// apps/api/src/modules/auth/auth.service.ts ✅
// apps/api/src/modules/Auth/AuthService.ts ❌

// Classes : PascalCase
export class AuthService {}
export class NuclearAuditController {}

// Variables/Fonctions : camelCase
const userRepository: UserRepository
function calculateRadiationLevel()

// Constantes : UPPER_SNAKE_CASE
const MAX_RETRY_ATTEMPTS = 3
const RADIATION_THRESHOLD = 0.5

// Interfaces/Types : PascalCase avec suffixe
interface UserPayload {}
type AuditReport = {}
```

### Structure des Modules NestJS
```typescript
// apps/api/src/modules/[module-name]/
├── [module-name].controller.ts      # Contrôleur principal
├── [module-name].service.ts         # Service métier
├── [module-name].module.ts          # Module NestJS
├── dto/                            # Data Transfer Objects
│   ├── create-audit.dto.ts
│   └── update-audit.dto.ts
├── entities/                       # Entités Prisma
│   └── audit.entity.ts
├── repositories/                   # Repositories
│   └── audit.repository.ts
├── strategies/                     # Stratégies (auth, etc.)
│   └── google.strategy.ts
└── tests/                          # Tests unitaires
    └── [module-name].service.spec.ts
```

### Exemple de Service Typique
```typescript
// apps/api/src/modules/audit/audit.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { CreateAuditDto } from './dto/create-audit.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(
    tenantId: string,
    userId: string,
    createAuditDto: CreateAuditDto,
  ) {
    // Validation métier
    this.validateRadiationLevel(createAuditDto.radiationLevel);

    // Transaction Prisma
    return this.prisma.$transaction(async (tx) => {
      const audit = await tx.audit.create({
        data: {
          ...createAuditDto,
          tenantId,
          createdById: userId,
        },
        include: {
          facility: true,
          createdBy: {
            select: { id: true, email: true },
          },
        },
      });

      // Émission d'événement
      this.eventEmitter.emit('audit.created', {
        auditId: audit.id,
        tenantId,
        userId,
      });

      this.logger.log(`Audit ${audit.id} created for tenant ${tenantId}`);

      return audit;
    });
  }

  private validateRadiationLevel(level: number): void {
    if (level < 0 || level > 100) {
      throw new Error('Radiation level must be between 0 and 100');
    }
  }
}
```

## 3. PATTERNS D'ARCHITECTURE

### Ajouter un Nouveau Module
```bash
# 1. Créer la structure du module
mkdir -p apps/api/src/modules/nouveau-module/{dto,entities,repositories,tests}

# 2. Générer les fichiers de base avec Nest CLI
cd apps/api
pnpm nest generate module modules/nouveau-module
pnpm nest generate controller modules/nouveau-module
pnpm nest generate service modules/nouveau-module

# 3. Ajouter au module principal
# apps/api/src/app.module.ts
@Module({
  imports: [
    // ... autres imports
    NouveauModuleModule,
  ],
})
```

### Pattern Multi-tenant
```typescript
// apps/api/src/decorators/tenant.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const TenantId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user?.tenantId; // Défini par le guard JWT
  },
);

// Usage dans un contrôleur
@Controller('audits')
export class AuditController {
  @Post()
  create(
    @TenantId() tenantId: string,
    @Body() createAuditDto: CreateAuditDto,
  ) {
    return this.auditService.create(tenantId, createAuditDto);
  }
}

// Middleware de validation tenant
// apps/api/src/middlewares/tenant.middleware.ts
@Injectable()
export class TenantMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    const tenantId = req.user?.tenantId;
    
    if (!tenantId) {
      throw new UnauthorizedException('Tenant ID required');
    }

    // Vérifier que l'utilisateur a accès à ce tenant
    const hasAccess = await this.tenantService.validateUserAccess(
      tenantId,
      req.user.id,
    );

    if (!hasAccess) {
      throw new ForbiddenException('Access denied to this tenant');
    }

    next();
  }
}
```

### Pattern Repository avec Prisma
```typescript
// packages/database/src/repositories/base.repository.ts
export abstract class BaseRepository<T> {
  constructor(protected readonly prisma: PrismaService) {}

  abstract get model(): any;

  async findById(id: string, include?: any): Promise<T | null> {
    return this.model.findUnique({
      where: { id },
      include,
    });
  }

  async findByTenant(
    tenantId: string,
    filters?: any,
    pagination?: PaginationParams,
  ): Promise<{ data: T[]; total: number }> {
    const [data, total] = await Promise.all([
      this.model.findMany({
        where: { tenantId, ...filters },
        skip: pagination?.skip,
        take: pagination?.take,
        orderBy: pagination?.orderBy,
      }),
      this.model.count({ where: { tenantId, ...filters } }),
    ]);

    return { data, total };
  }
}

// apps/api/src/modules/audit/repositories/audit.repository.ts
@Injectable()
export class AuditRepository extends BaseRepository<Audit> {
  get model() {
    return this.prisma.audit;
  }

  async findWithFacility(tenantId: string, auditId: string) {
    return this.model.findUnique({
      where: { id: auditId, tenantId },
      include: {
        facility: true,
        createdBy: {
          select: { id: true, email: true, name: true },
        },
      },
    });
  }
}
```

### Pattern Event-Driven
```typescript
// apps/api/src/events/audit-created.event.ts
export class AuditCreatedEvent {
  constructor(
    public readonly auditId: string,
    public readonly tenantId: string,
    public readonly userId: string,
    public readonly radiationLevel: number,
  ) {}
}

// apps/api/src/listeners/audit-created.listener.ts
@Injectable()
export class AuditCreatedListener {
  constructor(
    private readonly notificationService: NotificationService,
    private readonly aiAgentService: AiAgentService,
  ) {}

  @OnEvent('audit.created')
  async handleAuditCreatedEvent(event: AuditCreatedEvent) {
    // 1. Envoyer notification
    await this.notificationService.sendCriticalAlert({
      type: 'AUDIT_CREATED',
      tenantId: event.tenantId,
      data: { auditId: event.auditId },
    });

    // 2. Déclencher analyse IA si niveau critique
    if (event.radiationLevel > 80) {
      await this.aiAgentService.analyzeCriticalAudit(event.auditId);
    }

    // 3. Mettre à jour les dashboards en temps réel
    // (via WebSocket)
  }
}
```

## 4. UTILISATION DES SKILLS

### Structure du Répertoire Skills
```
/skills/
├── nuclear-knowledge/          # Connaissances spécifiques nucléaire
│   ├── regulations/           # Textes réglementaires
│   ├── protocols/             # Protocoles d'intervention
│   └── historical-data/       # Données historiques d'incidents
├── ai-patterns/               # Patterns d'IA réutilisables
│   ├── rag-templates/         # Templates de prompts RAG
│   ├── vector-search/         # Configurations de recherche
│   └── model-fine-tuning/     # Scripts de fine-tuning
└── integration-templates/     # Templates d'intégration
    ├── stripe-webhook/        # Webhook Stripe type
    ├── oauth-providers/       # Config OAuth
    └── third-party-apis/      # Intégrations API tierces
```

### Créer une Nouvelle Skill
```bash
# 1. Créer le répertoire de la skill
mkdir -p skills/radiation-analysis/{prompts,config,examples}

# 2. Créer le fichier de configuration principal
# skills/radiation-analysis/config/default.json
{
  "name": "radiation-analysis",
  "version": "1.0.0",
  "description": "Analyse avancée des niveaux de radiation",
  "dependencies": ["ai-agent", "notification"],
  "prompts": {
    "critical_analysis": "./prompts/critical-analysis.md",
    "trend_prediction": "./prompts/trend-prediction.md"
  }
}

# 3. Créer un prompt template
# skills/radiation-analysis/prompts/critical-analysis.md
---
context: nuclear_radiation_analysis
temperature: 0.1
max_tokens: 1000
---

En tant qu'expert en sécurité nucléaire, analysez les données de radiation suivantes:

Niveau actuel: {{radiationLevel}} µSv/h
Tendance: {{trend}}
Historique: {{history}}

Fournissez:
1. Évaluation du risque (faible/moyen/élevé/critique)
2. Recommandations immédiates
3. Protocoles à suivre selon la norme {{regulation}}
```

### Intégrer une Skill dans un Service
```typescript
// apps/api/src/modules/ai-agent/services/radiation-analysis.service.ts
import { readFileSync } from 'fs';
import { join } from 'path';

@Injectable()
export class RadiationAnalysisService {
  private readonly skillPath = join(
    process.cwd(),
    'skills',
    'radiation-analysis',
  );

  async analyzeCriticalRadiation(data: RadiationData) {
    // Charger le prompt template
    const promptTemplate = this.loadPrompt('critical_analysis');
    
    // Remplir le template avec les données
    const prompt = this.fillTemplate(promptTemplate, {
      radiationLevel: data.level,
      trend: data.trend,
      history: data.history,
      regulation: 'AIEA-SSR-2/1',
    });

    // Appeler le modèle IA
    const analysis = await this.openaiService.complete(prompt);

    // Post-traitement
    return this.formatAnalysis(analysis);
  }

  private loadPrompt(promptName: string): string {
    const config = JSON.parse(
      readFileSync(join(this.skillPath, 'config/default.json'), 'utf-8'),
    );
    
    const promptPath = config.prompts[promptName];
    return readFileSync(join(this.skillPath, promptPath), 'utf-8');
  }

  private fillTemplate(template: string, data: Record<string, any>): string {
    return template.replace(/{{(\w+)}}/g, (match, key) => data[key] || match);
  }
}
```

### Skill RAG (Retrieval Augmented Generation)
```typescript
// apps/api/src/modules/ai-agent/services/rag.service.ts
@Injectable()
export class RagService {
  constructor(
    private readonly vectorStore: VectorStoreService,
    private readonly promptService: PromptService,
  ) {}

  async queryNuclearKnowledge(
    question: string,
    context: RagContext,
  ): Promise<RagResponse> {
    // 1. Recherche sémantique dans la base de connaissances
    const relevantDocs = await this.vectorStore.similaritySearch(
      question,
      5, // Nombre de résultats
      {
        namespace: `tenant_${context.tenantId}`,
        filter: { category: 'nuclear_regulations' },
      },
    );

    // 2. Construction du contexte RAG
    const ragContext = this.buildRagContext(relevantDocs, context);

    // 3. Appel au modèle avec contexte enrichi
    const response = await this.openaiService.chatCompletion({
      model: 'gpt-4-turbo',
      messages: [
        {
          role: 'system',
          content: this.promptService.getSystemPrompt('nuclear_expert'),
        },
        {
          role: 'user',
          content: this.promptService.buildUserPrompt(question, ragContext),
        },
      ],
      temperature: 0.1, // Faible pour la précision réglementaire
    });

    // 4. Ajout des sources pour vérification
    return {
      answer: response.content,
      sources: relevantDocs.map(doc => ({
        id: doc.id,
        title: doc.metadata.title,
        relevance: doc.score,
      })),
      confidence: this.calculateConfidence(response, relevantDocs),
    };
  }
}
```

## 5. DÉPLOIEMENT & CI/CD

### Pipeline GitLab CI/CD
```yaml
# .gitlab-ci.yml
stages:
  - validate
  - test
  - build
  - deploy

variables:
  PNPM_CACHE_FOLDER: .pnpm-store

cache:
  key: ${CI_COMMIT_REF_SLUG}
  paths:
    - node_modules/
    - .pnpm-store/

validate:
  stage: validate
  image: node:18-alpine
  script:
    - pnpm install
    - pnpm lint
    - pnpm type-check
    - pnpm prisma validate

test:
  stage: test
  image: node:18-alpine
  services:
    - postgres:14-alpine
    - redis:7-alpine
  script:
    - pnpm test:ci
  artifacts:
    reports:
      junit: coverage/junit.xml

build:
  stage: build
  image: node:18-alpine
  script:
    - pnpm build:all
  artifacts:
    paths:
      - apps/web/.next/
      - apps/api/dist/
    expire_in: 1 week

deploy-staging:
  stage: deploy
  image: alpine:latest
  environment:
    name: staging
    url: https://staging.audit-nuclear.com
  script:
    - apk add --no-cache openssh-client
    - eval $(ssh-agent -s)
    - echo "$SSH