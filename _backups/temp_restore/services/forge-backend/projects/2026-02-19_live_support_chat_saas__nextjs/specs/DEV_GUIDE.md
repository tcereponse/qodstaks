# DEV_GUIDE.md - Guide d'Implémentation Technique Avancé

## 1. SETUP & INSTALLATION

### **Prérequis Système**
```bash
# Node.js 18+ (LTS recommandé)
node --version

# pnpm 8+ (obligatoire pour le workspace monorepo)
npm install -g pnpm@latest

# Convex CLI
pnpm add -g convex@latest

# Vérification de l'environnement
pnpm check-env
```

### **Installation Initiale**
```bash
# Clone du repository
git clone <repository-url>
cd live-support-chat

# Installation des dépendances
pnpm install

# Configuration de l'environnement
cp .env.example .env.local
# Éditer .env.local avec vos clés API

# Initialisation de la base de données Convex
pnpm convex dev --once

# Lancement du développement
pnpm dev
```

### **Structure du Workspace**
```
live-support-chat/
├── apps/
│   ├── widget/           # SDK & Widget React
│   ├── admin/            # Dashboard Admin
│   └── landing/          # Site marketing
├── packages/
│   ├── core/             # Logique métier partagée
│   ├── types/            # Types TypeScript partagés
│   ├── utils/            # Utilitaires communs
│   └── convex/           # Schémas & mutations partagés
├── skills/               # Skills AI personnalisés
└── convex/              # Backend Convex (mutations, queries, actions)
```

## 2. STANDARDS DE CODE

### **TypeScript Strict Mode**
```typescript
// tsconfig.json - Configuration obligatoire
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "noImplicitThis": true,
    "alwaysStrict": true,
    "exactOptionalPropertyTypes": true,
    "noUncheckedIndexedAccess": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

### **Conventions de Nommage**
```typescript
// Fichiers & Répertoires - PascalCase
src/Level3_Substation/AIPipeline.ts
src/components/ChatWidget/ChatBubble.tsx

// Variables & Fonctions - camelCase
const userSession = createUserSession();
function processAudioStream() {}

// Types & Interfaces - PascalCase
interface ConversationMetadata {}
type MessageDirection = 'incoming' | 'outgoing';

// Constantes - UPPER_SNAKE_CASE
const MAX_RETRY_ATTEMPTS = 3;
const DEFAULT_WIDGET_COLOR = '#3B82F6';

// Classes - PascalCase
class EventBus {}
class MemorySystem {}

// Hooks React - useCamelCase
const useConversationState = () => {};
const useAudioRecorder = () => {};

// Mutations/Queries Convex - camelCase avec suffixe
export const sendMessage = mutation({...})    // .sendMessage
export const getConversations = query({...})  // .getConversations
```

### **Structure des Composants React**
```typescript
// src/components/Widget/WidgetRoot.tsx
import React from 'react';
import { useWidgetConfig } from '../../hooks/useWidgetConfig';
import { ChatBubble } from './ChatBubble';
import { MessageList } from './MessageList';
import { InputArea } from './InputArea';

interface WidgetRootProps {
  websiteId: string;
  apiKey: string;
  onClose?: () => void;
}

/**
 * Composant racine du widget de chat
 * @description Gère l'état global du widget et l'intégration avec Convex
 * @example
 * <WidgetRoot websiteId="abc123" apiKey="key_123" />
 */
export const WidgetRoot: React.FC<WidgetRootProps> = ({
  websiteId,
  apiKey,
  onClose,
}) => {
  // Hooks personnalisés en premier
  const { config, isLoading } = useWidgetConfig(websiteId, apiKey);
  const [messages, setMessages] = useState<Message[]>([]);
  
  // Effets ensuite
  useEffect(() => {
    // Initialisation
  }, [websiteId]);
  
  // Handlers nommés clairement
  const handleSendMessage = useCallback(async (content: string) => {
    // Logique d'envoi
  }, [websiteId]);
  
  // Rendu conditionnel en haut
  if (isLoading) {
    return <LoadingSpinner />;
  }
  
  if (!config.isActive) {
    return null;
  }
  
  return (
    <div className="widget-container" data-testid="widget-root">
      <ChatBubble />
      <MessageList messages={messages} />
      <InputArea onSend={handleSendMessage} />
    </div>
  );
};

// Props par défaut
WidgetRoot.defaultProps = {
  onClose: () => {},
};
```

## 3. PATTERNS ARCHITECTURAUX

### **Ajouter un Nouveau Service dans Substation (Level 3)**
```typescript
// 1. Créer le fichier de service
// src/Level3_Substation/NewFeatureService.ts

import { System } from '../Level1_CentralController/System';
import { EventBus } from '../Level2_TransmissionNetwork/EventBus';
import { ConvexStore } from '../Level4_Microgrid/ConvexStore';

/**
 * Service Pattern Template
 * @pattern SubstationService
 * @description Tous les services Level 3 doivent implémenter ce pattern
 */
export class NewFeatureService {
  private system: System;
  private eventBus: EventBus;
  private store: ConvexStore;
  
  constructor(dependencies: {
    system: System;
    eventBus: EventBus;
    store: ConvexStore;
  }) {
    this.system = dependencies.system;
    this.eventBus = dependencies.eventBus;
    this.store = dependencies.store;
    
    // S'abonner aux événements pertinents
    this.eventBus.subscribe('conversation.created', this.handleNewConversation);
  }
  
  /**
   * Méthode principale du service
   * @pattern CommandHandler
   */
  async processFeature(input: FeatureInput): Promise<FeatureOutput> {
    // 1. Validation
    this.validateInput(input);
    
    // 2. Logique métier
    const result = await this.businessLogic(input);
    
    // 3. Persistence
    await this.persistResult(result);
    
    // 4. Émission d'événements
    this.eventBus.emit('feature.processed', result);
    
    return result;
  }
  
  /**
   * Logique métier isolée
   * @pattern PureBusinessLogic
   */
  private async businessLogic(input: FeatureInput): Promise<ProcessedData> {
    // Logique pure, sans effets de bord
    return {
      // Transformation des données
    };
  }
  
  /**
   * Handler d'événement
   * @pattern EventHandler
   */
  private handleNewConversation = async (event: ConversationEvent) => {
    // Réaction aux événements système
  };
  
  // Méthodes utilitaires privées
  private validateInput(input: FeatureInput): void {
    // Validation centralisée
  }
  
  private async persistResult(result: ProcessedData): Promise<void> {
    // Appel à ConvexStore
    await this.store.saveFeatureResult(result);
  }
}

// 2. Enregistrer le service dans System.ts
// src/Level1_CentralController/System.ts

export class System {
  private newFeatureService: NewFeatureService;
  
  constructor() {
    // Initialisation après les dépendances
    this.newFeatureService = new NewFeatureService({
      system: this,
      eventBus: this.eventBus,
      store: this.store,
    });
  }
  
  public getNewFeatureService(): NewFeatureService {
    return this.newFeatureService;
  }
}
```

### **Pattern d'Intégration AI Pipeline**
```typescript
// src/Level3_Substation/AIPipeline.ts

/**
 * Pattern: Chain of Responsibility pour les étapes AI
 */
export class AIPipeline {
  private steps: PipelineStep[] = [];
  
  constructor() {
    // Configuration des étapes
    this.steps = [
      new IntentRecognitionStep(),
      new ContextEnrichmentStep(),
      new MemoryLookupStep(),
      new ResponseGenerationStep(),
      new ToneAdjustmentStep(),
    ];
  }
  
  /**
   * Exécution séquentielle avec fallback
   */
  async processMessage(message: Message): Promise<AIResponse> {
    let context: PipelineContext = { originalMessage: message };
    
    for (const step of this.steps) {
      try {
        context = await step.execute(context);
        
        // Arrêt anticipé si nécessaire
        if (context.shouldStop) {
          break;
        }
      } catch (error) {
        // Fallback silencieux + logging
        console.error(`Step ${step.name} failed:`, error);
        continue;
      }
    }
    
    return this.formatResponse(context);
  }
}

/**
 * Interface pour les étapes personnalisées
 */
interface PipelineStep {
  name: string;
  execute(context: PipelineContext): Promise<PipelineContext>;
}

/**
 * Exemple d'étape personnalisée
 */
export class CustomSkillStep implements PipelineStep {
  name = 'CustomSkillStep';
  
  async execute(context: PipelineContext): Promise<PipelineContext> {
    // Intégration avec /skills
    const skillResult = await this.executeSkill(context);
    
    return {
      ...context,
      skillData: skillResult,
    };
  }
  
  private async executeSkill(context: PipelineContext): Promise<SkillResult> {
    // Logique spécifique au skill
  }
}
```

## 4. UTILISATION DES SKILLS

### **Structure des Skills**
```
skills/
├── index.ts              # Registry central
├── base/                 # Skills de base
│   ├── GreetingSkill.ts
│   ├── FAQSkill.ts
│   └── EscalationSkill.ts
├── custom/               # Skills personnalisés
│   ├── EcommerceSkill.ts
│   └── BookingSkill.ts
└── utils/
    ├── SkillExecutor.ts
    └── SkillValidator.ts
```

### **Créer un Nouveau Skill**
```typescript
// skills/custom/NewBusinessSkill.ts

import { BaseSkill, SkillContext, SkillResult } from '../base/BaseSkill';

/**
 * Template pour nouveaux skills
 * @skillCategory business
 * @description Gère les requêtes spécifiques au business
 */
export class NewBusinessSkill extends BaseSkill {
  name = 'new-business-skill';
  version = '1.0.0';
  description = 'Handles specific business logic requests';
  
  // Déclaration des intents supportés
  supportedIntents = [
    'business.inquiry',
    'business.quote',
    'business.support',
  ];
  
  /**
   * Méthode principale d'exécution
   */
  async execute(context: SkillContext): Promise<SkillResult> {
    // 1. Extraction des paramètres
    const params = this.extractParameters(context.message);
    
    // 2. Validation
    if (!this.validateParameters(params)) {
      return this.createErrorResult('Invalid parameters');
    }
    
    // 3. Exécution de la logique
    const data = await this.fetchBusinessData(params);
    
    // 4. Formatage de la réponse
    return this.createSuccessResult({
      message: this.formatResponse(data),
      metadata: {
        source: 'business-api',
        confidence: 0.95,
        suggestedActions: ['schedule_call', 'send_brochure'],
      },
      // Données pour l'entraînement de la mémoire
      trainingData: {
        input: context.message,
        output: this.formatResponse(data),
        category: 'business',
      },
    });
  }
  
  /**
   * Extraction des paramètres avec NLP
   */
  private extractParameters(message: string): BusinessParams {
    // Utiliser l'AI ou regex selon la complexité
    return {
      // Paramètres extraits
    };
  }
  
  /**
   * Appel à des APIs externes
   */
  private async fetchBusinessData(params: BusinessParams): Promise<BusinessData> {
    // Intégration avec des services externes
    const response = await fetch(`${this.config.businessApi}/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.secrets.businessApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });
    
    return response.json();
  }
  
  /**
   * Formatage de la réponse
   */
  private formatResponse(data: BusinessData): string {
    // Template avec variables
    return `Based on your inquiry about ${data.product}, 
            I can confirm that ${data.availability}. 
            The price is ${data.price} and delivery takes ${data.deliveryTime}.`;
  }
}

// 2. Enregistrer le skill dans le registry
// skills/index.ts

import { NewBusinessSkill } from './custom/NewBusinessSkill';

export class SkillRegistry {
  private skills: Map<string, BaseSkill> = new Map();
  
  constructor() {
    this.registerSkill(new NewBusinessSkill());
  }
  
  private registerSkill(skill: BaseSkill): void {
    this.skills.set(skill.name, skill);
  }
  
  public getSkill(name: string): BaseSkill | undefined {
    return this.skills.get(name);
  }
  
  public findSkillsByIntent(intent: string): BaseSkill[] {
    return Array.from(this.skills.values())
      .filter(skill => skill.supportsIntent(intent));
  }
}
```

### **Utilisation dans l'AI Pipeline**
```typescript
// src/Level3_Substation/AIPipeline.ts

export class SkillIntegrationStep implements PipelineStep {
  name = 'SkillIntegration';
  
  async execute(context: PipelineContext): Promise<PipelineContext> {
    // 1. Détection d'intent
    const intent = await this.detectIntent(context.message);
    
    // 2. Recherche des skills correspondants
    const matchingSkills = skillRegistry.findSkillsByIntent(intent);
    
    // 3. Exécution du skill le plus pertinent
    if (matchingSkills.length > 0) {
      const skill = this.selectBestSkill(matchingSkills, context);
      const result = await skill.execute({
        message: context.message,
        conversationHistory: context.history,
        userMetadata: context.userMetadata,
      });
      
      // 4. Intégration du résultat
      return {
        ...context,
        skillResponse: result,
        shouldUseSkillResponse: result.success,
      };
    }
    
    return context;
  }
}
```

## 5. DÉPLOIEMENT & CI/CD

### **Environnements**
```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches:
      - main
      - staging
      - production

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'
      
      - name: Install dependencies
        run: pnpm install
      
      - name: Type check
        run: pnpm type-check
      
      - name: Run tests
        run: pnpm test
      
      - name: Build all packages
        run: pnpm build

  deploy-convex:
    needs: test
    runs-on: ubuntu-latest
    environment: ${{ github.ref_name }}
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to Convex
        run: |
          pnpm convex deploy --cmd "deploy --push --yes"
        env:
          CONVEX_DEPLOY_KEY: ${{ secrets.CONVEX_DEPLOY_KEY }}
          CLERK_SECRET_KEY: ${{ secrets.CLERK_SECRET_KEY }}
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}

  deploy-vercel:
    needs: test
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

### **Variables d'Environnement par Environnement**
```bash
# .env.production
CONVEX_DEPLOYMENT_URL=https://your-app.convex.cloud
CLERK_PUBLISHABLE_KEY=pk_live_***
CLERK_SECRET_KEY=sk_live_***
ANTHROPIC_API_KEY=sk-ant-***
STRIPE_SECRET_KEY=sk_live_***
DATABASE_URL=postgresql://...
REDIS_URL=redis://...

# .env.staging
CONVEX_DEPLOYMENT_URL=https://staging-app.convex.cloud
CLERK_PUBLISHABLE_KEY=pk_test_***
# etc.

# .env.local (développement)
CONVEX_DEPLOYMENT_URL=http://127.0.0.1:3210
CLERK_PUBLISHABLE_KEY=pk_test_***
# etc.
```

### **Scripts de Déploiement**
```json
{
  "scripts": {
    "dev": "turbo run dev",
   