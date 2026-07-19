# DEV_GUIDE.md - Guide d'Implémentation Technique Avancée

## 1. SETUP INSTRUCTIONS

### Prérequis Système
```bash
# Node.js 20+ et pnpm 9+
node --version  # >= 20.0.0
pnpm --version  # >= 9.0.0

# Installation globale
npm install -g pnpm turbo
```

### Installation Initiale
```bash
# Clone du repository
git clone <repository-url>
cd v12

# Installation des dépendances (workspace)
pnpm install

# Configuration des variables d'environnement
cp .env.example .env.local
# Éditer .env.local avec vos valeurs
```

### Variables d'Environnement Requises
```env
# Niveau 1: CentralController
JWT_SECRET=your-super-secret-jwt-key
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Niveau 2: TransmissionNetwork
REDIS_URL=redis://localhost:6379
WEBSOCKET_PORT=3001

# Niveau 3: Substation
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
DEEPGRAM_API_KEY=your-deepgram-key
TELEGRAM_BOT_TOKEN=your-bot-token
DISCORD_WEBHOOK_URL=your-webhook-url

# Niveau 4: Microgrid
DATABASE_URL=postgresql://user:pass@localhost:5432/v12_db
CLOUDFLARE_R2_ACCESS_KEY=your-access-key
CLOUDFLARE_R2_SECRET_KEY=your-secret-key
CLOUDFLARE_R2_BUCKET=your-bucket-name

# Niveau 5: EndUser
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

### Base de Données et Migrations
```bash
# Générer les migrations
cd packages/shared-types
pnpm generate-types

# Exécuter les migrations
cd apps/frontend
pnpm db:migrate

# Seed de développement
pnpm db:seed
```

### Démarrage du Développement
```bash
# Démarrage complet (tous les services)
pnpm dev

# Ou services individuels
pnpm --filter frontend dev
pnpm --filter gateway dev
pnpm --filter transmission dev
```

## 2. CODE STANDARDS

### TypeScript Strict Mode
```json
// tsconfig.base.json (racine)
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
    "noUncheckedIndexedAccess": true
  }
}
```

### Conventions de Nommage
```typescript
// Fichiers: PascalCase pour composants, kebab-case pour utilitaires
CanvasRenderer.tsx      // Composant React
canvas-processor.ts     // Utilitaire/service
use-interaction.ts      // Hook personnalisé

// Variables: camelCase
const canvasRenderer = new CanvasRenderer();
const userPreferences = getUserPreferences();

// Types/Interfaces: PascalCase avec suffixe
interface CanvasComponentProps {}
type BindingRegistry = Map<string, BindingHandler>;
type TUserPreferences = { theme: 'light' | 'dark' };

// Constantes: UPPER_SNAKE_CASE
const MAX_CANVAS_ELEMENTS = 1000;
const DEFAULT_ANIMATION_DURATION = 300;
```

### Standards de Pull Request
```markdown
## PR Title: [Niveau] Description concise

### Type de Changement
- [ ] ✨ Nouvelle fonctionnalité
- [ ] 🐛 Correction de bug
- [ ] ♻️ Refactoring
- [ ] 📚 Documentation
- [ ] 🧪 Tests

### Niveau Affecté
- [ ] Niveau 1: CentralController
- [ ] Niveau 2: TransmissionNetwork
- [ ] Niveau 3: Substation
- [ ] Niveau 4: Microgrid
- [ ] Niveau 5: EndUser

### Description Technique
- Détails des changements
- Impact sur l'architecture
- Tests ajoutés/modifiés

### Checklist
- [ ] Tests unitaires passent
- [ ] Tests d'intégration passent
- [ ] Aucun warning TypeScript
- [ ] Documentation mise à jour
- [ ] Variables d'environnement documentées
```

### Structure des Composants React
```typescript
// apps/frontend/src/Level5_EndUser/components/CanvasRenderer.tsx
import React, { useMemo, useCallback } from 'react';
import { CanvasElement, CanvasStyle } from '@v12/shared-types';

interface CanvasRendererProps {
  canvas: CanvasElement;
  onInteraction?: (binding: CanvasBinding) => void;
  isInteractive?: boolean;
}

export const CanvasRenderer: React.FC<CanvasRendererProps> = ({
  canvas,
  onInteraction,
  isInteractive = true,
}) => {
  // Hooks au début
  const [isLoading, setIsLoading] = React.useState(false);
  
  // useMemo pour les calculs coûteux
  const processedStyles = useMemo(() => 
    transformCanvasStyles(canvas.styles),
    [canvas.styles]
  );
  
  // useCallback pour les handlers
  const handleClick = useCallback(() => {
    if (canvas.binding && onInteraction) {
      onInteraction(canvas.binding);
    }
  }, [canvas.binding, onInteraction]);
  
  // Rendu conditionnel
  if (!canvas.visible) {
    return null;
  }
  
  return (
    <div 
      className={processedStyles}
      onClick={isInteractive ? handleClick : undefined}
      data-canvas-id={canvas.id}
    >
      {/* Contenu */}
    </div>
  );
};

// Validation des props avec TypeScript
CanvasRenderer.defaultProps = {
  isInteractive: true,
};
```

## 3. ARCHITECTURE PATTERNS

### Ajouter un Nouveau Service (Niveau 3)
```typescript
// packages/substation/src/services/NewService.ts
import { ServiceBase } from '../core/ServiceBase';
import { EventBus } from '@v12/transmission-network';
import { DatabaseClient } from '@v12/microgrid';

export interface INewServiceConfig {
  apiKey: string;
  endpoint: string;
}

export class NewService extends ServiceBase {
  private config: INewServiceConfig;
  
  constructor(
    eventBus: EventBus,
    db: DatabaseClient,
    config: INewServiceConfig
  ) {
    super('NewService', eventBus, db);
    this.config = config;
  }
  
  async processData(data: unknown): Promise<ProcessedData> {
    // Logique métier ici
    const result = await this.transformData(data);
    
    // Émission d'événement cross-niveau
    this.eventBus.emit('data.processed', {
      service: this.name,
      result,
      timestamp: Date.now()
    });
    
    return result;
  }
  
  private async transformData(data: unknown): Promise<ProcessedData> {
    // Transformation privée
    return { transformed: true, data };
  }
}

// apps/gateway/src/Level1_CentralController/ServiceRegistry.ts
import { NewService } from '@v12/substation';

export class ServiceRegistry {
  private services = new Map<string, ServiceBase>();
  
  registerNewService(config: INewServiceConfig): void {
    const service = new NewService(
      this.eventBus,
      this.databaseClient,
      config
    );
    
    this.services.set('new-service', service);
    
    // Enregistrement dans le système de santé
    HealthMonitor.registerService(service);
  }
}
```

### Implémenter un Nouveau Binding (Niveau 5)
```typescript
// apps/frontend/src/Level5_EndUser/engine/BindingRegistry.ts
import { BindingHandler, CanvasBinding } from '@v12/shared-types';

export class BindingRegistry {
  private handlers = new Map<string, BindingHandler>();
  
  constructor() {
    this.registerDefaultHandlers();
  }
  
  registerHandler(type: string, handler: BindingHandler): void {
    if (this.handlers.has(type)) {
      throw new Error(`Handler for type "${type}" already registered`);
    }
    
    this.handlers.set(type, handler);
    
    // Émission d'événement pour le debug
    window.dispatchEvent(new CustomEvent('binding:registered', {
      detail: { type, timestamp: Date.now() }
    }));
  }
  
  async execute(binding: CanvasBinding, context: ExecutionContext): Promise<void> {
    const handler = this.handlers.get(binding.type);
    
    if (!handler) {
      throw new Error(`No handler registered for binding type: ${binding.type}`);
    }
    
    try {
      await handler(binding, context);
    } catch (error) {
      console.error(`Binding execution failed:`, error);
      throw error;
    }
  }
  
  private registerDefaultHandlers(): void {
    this.registerHandler('openUrl', this.openUrlHandler);
    this.registerHandler('navigate', this.navigateHandler);
    this.registerHandler('updateStore', this.updateStoreHandler);
    // Ajouter vos handlers ici
  }
  
  private openUrlHandler: BindingHandler = async (binding, context) => {
    const { url, target = '_blank' } = binding.params;
    window.open(url, target);
  };
}

// apps/frontend/src/Level5_EndUser/hooks/useInteraction.ts
import { useCallback } from 'react';
import { bindingRegistry } from '../engine/BindingRegistry';

export const useInteraction = () => {
  const executeBinding = useCallback(
    async (binding: CanvasBinding, context: ExecutionContext) => {
      return await bindingRegistry.execute(binding, context);
    },
    []
  );
  
  const registerCustomHandler = useCallback(
    (type: string, handler: BindingHandler) => {
      bindingRegistry.registerHandler(type, handler);
    },
    []
  );
  
  return {
    executeBinding,
    registerCustomHandler,
  };
};
```

### Pattern de Communication Cross-Niveaux
```typescript
// packages/transmission-network/src/EventBus.ts
export class EventBus {
  private channels = new Map<string, Set<EventListener>>();
  
  // Pattern Singleton pour le bus global
  private static instance: EventBus;
  
  static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }
  
  emit(channel: string, data: unknown): void {
    const listeners = this.channels.get(channel);
    
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(data);
        } catch (error) {
          console.error(`Listener error on channel "${channel}":`, error);
        }
      });
    }
    
    // Log pour le debug
    if (process.env.NODE_ENV === 'development') {
      console.log(`[EventBus] ${channel}`, data);
    }
  }
  
  on(channel: string, listener: EventListener): () => void {
    if (!this.channels.has(channel)) {
      this.channels.set(channel, new Set());
    }
    
    this.channels.get(channel)!.add(listener);
    
    // Retourne une fonction de nettoyage
    return () => this.off(channel, listener);
  }
  
  off(channel: string, listener: EventListener): void {
    const listeners = this.channels.get(channel);
    
    if (listeners) {
      listeners.delete(listener);
    }
  }
}

// Utilisation dans un service (Niveau 3)
// packages/substation/src/services/PaymentService.ts
export class PaymentService {
  private eventBus: EventBus;
  
  constructor() {
    this.eventBus = EventBus.getInstance();
    
    // Écoute des événements du Niveau 5
    this.eventBus.on('payment:initiated', this.handlePaymentInitiated);
  }
  
  private handlePaymentInitiated = async (data: PaymentData) => {
    // Logique métier
    const result = await this.processPayment(data);
    
    // Émission vers le Niveau 5
    this.eventBus.emit('payment:processed', result);
  };
}
```

## 4. SKILLS USAGE

### Structure du Répertoire Skills
```
apps/frontend/src/skills/
├── index.ts              # Export central
├── types.ts              # Types partagés
├── registry.ts           # Registre des skills
├── base/
│   └── SkillBase.ts      # Classe de base abstraite
├── canvas/
│   ├── CanvasParser.skill.ts
│   ├── StyleMapper.skill.ts
│   └── ComponentGenerator.skill.ts
├── interaction/
│   ├── BindingExecutor.skill.ts
│   ├── AnimationOrchestrator.skill.ts
│   └── GestureHandler.skill.ts
└── integration/
    ├── StripeIntegration.skill.ts
    ├── RealtimeSync.skill.ts
    └── FileUploader.skill.ts
```

### Créer un Nouveau Skill
```typescript
// apps/frontend/src/skills/canvas/ComponentGenerator.skill.ts
import { SkillBase, SkillConfig, SkillResult } from '../base/SkillBase';
import { CanvasElement, ComponentTree } from '@v12/shared-types';

export interface ComponentGeneratorConfig extends SkillConfig {
  framework: 'react' | 'vue' | 'svelte';
  styling: 'tailwind' | 'css-modules' | 'styled-components';
}

export class ComponentGeneratorSkill extends SkillBase<ComponentGeneratorConfig> {
  name = 'ComponentGenerator';
  version = '1.0.0';
  
  async execute(
    canvas: CanvasElement,
    config?: Partial<ComponentGeneratorConfig>
  ): Promise<SkillResult<ComponentTree>> {
    const mergedConfig = this.mergeConfig(config);
    
    this.validateInput(canvas);
    
    try {
      // Transformation Canvas → Component Tree
      const componentTree = await this.generateComponentTree(canvas, mergedConfig);
      
      // Optimisations
      const optimizedTree = this.optimizeComponentTree(componentTree);
      
      return {
        success: true,
        data: optimizedTree,
        metadata: {
          componentCount: this.countComponents(optimizedTree),
          generationTime: Date.now() - this.startTime,
          framework: mergedConfig.framework,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error('Generation failed'),
        metadata: {
          generationTime: Date.now() - this.startTime,
        },
      };
    }
  }
  
  private async generateComponentTree(
    canvas: CanvasElement,
    config: ComponentGeneratorConfig
  ): Promise<ComponentTree> {
    // Logique de génération
    const rootComponent = this.createComponentFromCanvas(canvas, config);
    
    if (canvas.children) {
      rootComponent.children = await Promise.all(
        canvas.children.map(child => 
          this.generateComponentTree(child, config)
        )
      );
    }
    
    return rootComponent;
  }
  
  private createComponentFromCanvas(
    element: CanvasElement,
    config: ComponentGeneratorConfig
  ): ComponentNode {
    // Factory pattern pour différents types de composants
    switch (element.type) {
      case 'button':
        return this.createButtonComponent(element, config);
      case 'input':
        return this.createInputComponent(element, config);
      case 'container':
        return this.createContainerComponent(element, config);
      default:
        return this.createGenericComponent(element, config);
    }
  }
}
```

### Utiliser un Skill dans un Composant
```typescript
// apps/frontend/src/Level5_EndUser/hooks/useCanvasSkill.ts
import { useCallback, useRef } from 'react';
import { SkillRegistry } from '../skills/registry';
import { ComponentGeneratorSkill } from '../skills/canvas/ComponentGenerator.skill';

export const useCanvasSkill = () => {
  const skillRegistry = useRef(SkillRegistry.getInstance());
  
  const generateComponents = useCallback(
    async (canvas: CanvasElement) => {
      const generator = skillRegistry.current.getSkill<ComponentGeneratorSkill>(
        'ComponentGenerator'
      );
      
      if (!generator) {
        throw new Error('ComponentGenerator skill not found');
      }
      
      const result = await generator.execute(canvas, {
        framework: 'react',
        styling: 'tailwind',
      });
      
      if (!result.success) {
        throw result.error;
      }
      
      return result.data;
    },
    []
  );
  
  const registerCustomSkill = useCallback(
    (skill: SkillBase) => {
      skillRegistry.current.registerSkill(skill);
    },
    []
  );
  
  return {
    generateComponents,
    registerCustomSkill,
    listAvailableSkills: () => skillRegistry.current.listSkills(),
  };
};

// Utilisation dans un composant
// apps/frontend/src/Level5_EndUser/components/CanvasEditor.tsx
export const CanvasEditor: React.FC = () => {
  const { generateComponents } = useCanvasSkill();
  const [componentTree, setComponentTree] = useState<ComponentTree | null>(null);
  
  const handleCanvasUpdate = useCallback(async (canvas: CanvasElement) => {
    try {
      const tree = await generateComponents(canvas);
      setComponentTree(tree);
    } catch (error) {
      console.error('Failed to generate components:', error);
    }
  }, [generateComponents]);
  
  return (
    <div>
      {/* Éditeur Canvas */}
      <CanvasDesigner onUpdate={handleCanvasUpdate} />
      
      {/* Prévisualisation */}
      {componentTree && (
        <ComponentPreview tree={componentTree} />
      )}
    </div>
  );
};
```

## 5. DEPLOYMENT & CI/CD

### Pipeline CI/CD avec TurboRepo
```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main, staging]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
