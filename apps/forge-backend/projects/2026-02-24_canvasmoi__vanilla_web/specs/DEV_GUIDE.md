# DEV_GUIDE.md - Guide d'Implementation Technique Avance
## canvasmoi | Elite Frontend Engineering Platform

---

## 1. SETUP & INITIALISATION

### 1.1 Prérequis Système
```bash
# Vérifier les versions requises
node --version  # >= 18.0.0
npm --version   # >= 9.0.0
pnpm --version  # >= 8.0.0 (recommandé)
```

### 1.2 Installation du Projet
```bash
# Cloner le repository
git clone <repository-url>
cd canvasmoi

# Installer les dépendances avec pnpm (optimisé pour monorepo)
pnpm install

# Vérifier l'installation
pnpm run type-check
pnpm run lint
```

### 1.3 Variables d'Environnement
```bash
# Créer le fichier .env.local à la racine
cp .env.example .env.local

# Variables obligatoires
NEXT_PUBLIC_APP_ENV=development
NEXT_PUBLIC_APP_VERSION=1.0.0
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
```

### 1.4 Configuration du Linting & Formatting
```json
// .eslintrc.json
{
  "extends": [
    "next/core-web-vitals",
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:prettier/recommended"
  ],
  "rules": {
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/explicit-function-return-type": "error",
    "no-console": ["warn", { "allow": ["warn", "error"] }]
  }
}
```

---

## 2. STANDARDS DE CODE

### 2.1 TypeScript Strict Mode
```typescript
// ✅ CORRECT - Typage strict et explicite
interface CanvasComponentProps {
  id: string;
  type: ComponentType;
  props: Record<string, unknown>;
  styles: CSSProperties;
  interactions: InteractionDefinition[];
}

// ❌ INCORRECT - Éviter 'any' à tout prix
const parseCanvas = (data: any) => { /* ... */ }

// ✅ Utiliser les génériques pour la réutilisabilité
class Repository<T extends { id: string }> {
  private items: Map<string, T> = new Map();
  
  findById(id: string): T | undefined {
    return this.items.get(id);
  }
  
  findAll(): T[] {
    return Array.from(this.items.values());
  }
}
```

### 2.2 Conventions de Nommage
```typescript
// Interfaces/Types - PascalCase avec suffixe approprié
interface CanvasProject {}
type ComponentType = 'button' | 'input' | 'container';
type APIResponse<T> = { data: T; success: boolean };

// Variables/Fonctions - camelCase
const canvasRenderer: CanvasRenderer = new CanvasRenderer();
function parseCanvasJson(json: string): CanvasDefinition {}

// Constantes - UPPER_SNAKE_CASE
const MAX_CANVAS_SIZE = 10000;
const DEFAULT_ANIMATION_DURATION = 300;

// Fichiers - kebab-case
// src/Substation/CanvasParser.ts
// src/EndUser/interaction-handlers.ts
```

### 2.3 Structure des Composants React
```typescript
// src/EndUser/components/CanvasRenderer.tsx
import React, { memo, useCallback } from 'react';
import { CanvasDefinition, CanvasComponent } from '../../types/canvas';

interface CanvasRendererProps {
  definition: CanvasDefinition;
  onInteraction?: (event: InteractionEvent) => void;
}

export const CanvasRenderer: React.FC<CanvasRendererProps> = memo(({
  definition,
  onInteraction
}) => {
  const handleInteraction = useCallback((event: InteractionEvent) => {
    // Logique de traitement
    onInteraction?.(event);
  }, [onInteraction]);

  return (
    <div className="canvas-container">
      {definition.components.map(renderComponent)}
    </div>
  );
});

CanvasRenderer.displayName = 'CanvasRenderer';
```

### 2.4 Standards de Pull Request
```markdown
## PR Title: [Scope] Description concise

### Type de Changement
- [ ] ✨ Nouvelle fonctionnalité
- [ ] 🐛 Correction de bug
- [ ] ♻️ Refactoring
- [ ] 📚 Documentation
- [ ] 🚀 Performance

### Description
Décrire les changements apportés et leur impact

### Tests Effectués
- [ ] Tests unitaires
- [ ] Tests d'intégration
- [ ] Tests manuels

### Checklist Technique
- [ ] Aucun `any` utilisé
- [ ] Types correctement définis
- [ ] Documentation mise à jour
- [ ] Respect du pattern Pentagon
- [ ] Pas de TODO laissé
```

---

## 3. PATTERNS ARCHITECTURAUX

### 3.1 Architecture Pentagon 2.0 - Ajouter un Nouveau Module

#### Étape 1: Identifier le Niveau Approprié
```typescript
// Niveau 1 (Central) - Gateway/Routeur
// src/CentralController/NewGateway.ts

// Niveau 2 (Transmission) - Événements/WebSockets
// src/TransmissionNetwork/NewEventService.ts

// Niveau 3 (Substation) - Logique Métier
// src/Substation/NewBusinessService.ts

// Niveau 4 (Microgrid) - Données/Persistence
// src/Microgrid/NewDataService.ts

// Niveau 5 (EndUser) - UI/Interactions
// src/EndUser/NewComponent.tsx
```

#### Étape 2: Implémenter avec le Pattern Clean Architecture
```typescript
// 1. Définir les interfaces dans .tiger/LLMDOC/INTERFACE_CONTRACTS.md
interface NewServiceContract {
  execute(input: NewServiceInput): Promise<NewServiceOutput>;
}

// 2. Implémenter le service dans le niveau approprié
// src/Substation/NewService.ts
export class NewService implements NewServiceContract {
  constructor(
    private readonly dependency: DependencyInterface
  ) {}
  
  async execute(input: NewServiceInput): Promise<NewServiceOutput> {
    // Logique métier pure
    return this.dependency.process(input);
  }
}

// 3. Injecter via le système de dépendances
// src/CentralController/service-registry.ts
const registry = {
  newService: new NewService(dependencyImpl)
};
```

#### Étape 3: Exposer via l'Event Bus
```typescript
// src/TransmissionNetwork/EventBus.ts
export class EventBus {
  private static instance: EventBus;
  
  static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }
  
  emit(event: CanvasEvent): void {
    // Propagation aux subscribers
  }
}

// Utilisation dans le nouveau service
const eventBus = EventBus.getInstance();
eventBus.emit({
  type: 'NEW_SERVICE_EXECUTED',
  componentId: 'service-id',
  payload: result,
  timestamp: Date.now()
});
```

### 3.2 Ajouter une Nouvelle Fonctionnalité Complète

#### Exemple: Système de Commentaires
```typescript
// 1. Définir le contrat d'interface
// .tiger/LLMDOC/INTERFACE_CONTRACTS.md
interface CommentSystem {
  addComment(comment: CommentData): Promise<Comment>;
  getComments(componentId: string): Promise<Comment[]>;
  deleteComment(commentId: string): Promise<void>;
}

// 2. Implémenter la logique métier (Niveau 3)
// src/Substation/CommentService.ts
export class CommentService {
  constructor(
    private readonly stateManager: StateManager,
    private readonly eventBus: EventBus
  ) {}
  
  async addComment(comment: CommentData): Promise<Comment> {
    const newComment = this.validateAndCreate(comment);
    await this.stateManager.persist('comments', newComment);
    
    this.eventBus.emit({
      type: 'COMMENT_ADDED',
      componentId: comment.componentId,
      payload: newComment
    });
    
    return newComment;
  }
}

// 3. Gérer la persistance (Niveau 4)
// src/Microgrid/CommentRepository.ts
export class CommentRepository {
  private comments = new Map<string, Comment>();
  
  async save(comment: Comment): Promise<void> {
    this.comments.set(comment.id, comment);
    localStorage.setItem(`comment_${comment.id}`, JSON.stringify(comment));
  }
}

// 4. Créer les composants UI (Niveau 5)
// src/EndUser/components/CommentSection.tsx
export const CommentSection: React.FC<CommentSectionProps> = ({ componentId }) => {
  const [comments, setComments] = useState<Comment[]>([]);
  
  useEffect(() => {
    commentService.getComments(componentId).then(setComments);
  }, [componentId]);
  
  return (
    <div className="comment-section">
      {comments.map(comment => (
        <CommentItem key={comment.id} comment={comment} />
      ))}
    </div>
  );
};
```

### 3.3 Design Patterns Recommandés

#### Singleton (Pour les services globaux)
```typescript
// src/TransmissionNetwork/WebSocketManager.ts
export class WebSocketManager {
  private static instance: WebSocketManager;
  private connection: WebSocket | null = null;
  
  private constructor() {
    // Initialisation privée
  }
  
  public static getInstance(): WebSocketManager {
    if (!WebSocketManager.instance) {
      WebSocketManager.instance = new WebSocketManager();
    }
    return WebSocketManager.instance;
  }
  
  public connect(url: string): void {
    this.connection = new WebSocket(url);
    // Configuration...
  }
}

// Utilisation
const wsManager = WebSocketManager.getInstance();
wsManager.connect('wss://api.canvasmoi.com/ws');
```

#### Factory (Pour la création de composants)
```typescript
// src/Substation/ComponentFactory.ts
export class ComponentFactory {
  createComponent(type: ComponentType, props: ComponentProps): React.ComponentType {
    switch (type) {
      case 'button':
        return this.createButtonComponent(props);
      case 'input':
        return this.createInputComponent(props);
      case 'modal':
        return this.createModalComponent(props);
      default:
        throw new Error(`Unsupported component type: ${type}`);
    }
  }
  
  private createButtonComponent(props: ComponentProps): React.ComponentType {
    return (componentProps) => (
      <NextUIButton {...props} {...componentProps} />
    );
  }
}
```

#### Strategy (Pour les interactions)
```typescript
// src/Substation/InteractionEngine.ts
interface InteractionStrategy {
  execute(context: InteractionContext): Promise<void>;
}

class NavigationStrategy implements InteractionStrategy {
  async execute(context: InteractionContext): Promise<void> {
    window.location.href = context.target;
  }
}

class ModalStrategy implements InteractionStrategy {
  async execute(context: InteractionContext): Promise<void> {
    const modalService = ModalService.getInstance();
    modalService.open(context.target, context.payload);
  }
}

export class InteractionEngine {
  private strategies: Map<string, InteractionStrategy> = new Map();
  
  constructor() {
    this.strategies.set('navigate', new NavigationStrategy());
    this.strategies.set('openModal', new ModalStrategy());
  }
  
  async handleInteraction(interaction: Interaction): Promise<void> {
    const strategy = this.strategies.get(interaction.binding);
    if (!strategy) {
      throw new Error(`No strategy for binding: ${interaction.binding}`);
    }
    
    await strategy.execute({
      componentId: interaction.componentId,
      target: interaction.target,
      payload: interaction.payload
    });
  }
}
```

---

## 4. UTILISATION DES SKILLS

### 4.1 Structure du Répertoire Skills
```
/skills
  /canvas-parsing
    /index.ts              # Point d'entrée principal
    /types.ts              # Types spécifiques
    /parsers/              # Parsers spécialisés
    /validators/           # Validateurs
    /transformers/         # Transformateurs de données
  /stripe-integration
    /index.ts
    /webhooks/
    /payment-methods/
  /notification-system
    /index.ts
    /push/
    /in-app/
```

### 4.2 Créer une Nouvelle Skill
```typescript
// 1. Créer la structure
mkdir -p skills/new-skill/{parsers,validators,transformers}

// 2. Définir l'interface principale
// skills/new-skill/types.ts
export interface NewSkillInput {
  data: unknown;
  options?: SkillOptions;
}

export interface NewSkillOutput {
  success: boolean;
  result?: unknown;
  error?: string;
}

export interface NewSkill {
  execute(input: NewSkillInput): Promise<NewSkillOutput>;
}

// 3. Implémenter la skill
// skills/new-skill/index.ts
export class NewSkillImpl implements NewSkill {
  private readonly parser: DataParser;
  private readonly validator: DataValidator;
  
  constructor() {
    this.parser = new DataParser();
    this.validator = new DataValidator();
  }
  
  async execute(input: NewSkillInput): Promise<NewSkillOutput> {
    try {
      // Étape 1: Validation
      const isValid = await this.validator.validate(input.data);
      if (!isValid) {
        return { success: false, error: 'Invalid input data' };
      }
      
      // Étape 2: Parsing
      const parsedData = await this.parser.parse(input.data);
      
      // Étape 3: Transformation
      const result = this.transform(parsedData);
      
      return { success: true, result };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }
  
  private transform(data: unknown): unknown {
    // Logique de transformation
    return data;
  }
}

// 4. Exporter le singleton
export const newSkill = new NewSkillImpl();
```

### 4.3 Utiliser une Skill Existante
```typescript
// Dans un service Substation
import { canvasParsingSkill } from '../../skills/canvas-parsing';
import { stripeSkill } from '../../skills/stripe-integration';

export class PaymentService {
  async processPayment(canvasId: string, paymentData: PaymentData): Promise<PaymentResult> {
    // Utiliser la skill de parsing
    const canvasResult = await canvasParsingSkill.execute({
      data: { id: canvasId }
    });
    
    if (!canvasResult.success) {
      throw new Error('Failed to parse canvas');
    }
    
    // Utiliser la skill Stripe
    const paymentResult = await stripeSkill.execute({
      data: paymentData,
      options: { 
        mode: 'payment',
        currency: 'eur'
      }
    });
    
    return paymentResult.result as PaymentResult;
  }
}
```

### 4.4 Testing des Skills
```typescript
// skills/new-skill/__tests__/index.test.ts
import { newSkill } from '../index';

describe('NewSkill', () => {
  it('should process valid input successfully', async () => {
    const input = { data: { /* données valides */ } };
    const result = await newSkill.execute(input);
    
    expect(result.success).toBe(true);
    expect(result.result).toBeDefined();
    expect(result.error).toBeUndefined();
  });
  
  it('should handle invalid input gracefully', async () => {
    const input = { data: { /* données invalides */ } };
    const result = await newSkill.execute(input);
    
    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
  });
});
```

---

## 5. DÉPLOIEMENT & CI/CD

### 5.1 Pipeline de Déploiement
```yaml
# .github/workflows/deploy.yml
name: Deploy CanvasMoi

on:
  push:
    branches: [main, staging]
  pull_request:
    branches: [main]

jobs:
  quality-gate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'
          
      - name: Install dependencies
        run: pnpm install
        
      - name: Type checking
        run: pnpm run type-check
        
      - name: Linting
        run: pnpm run lint
        
      - name: Unit tests
        run: pnpm run test:unit
        
      - name: Integration tests
        run: pnpm run test:integration
        
      - name: Build verification
        run: pnpm run build
        
  deploy-staging:
    needs: quality-gate
    if: github.ref == 'refs/heads/staging'
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Staging
        run: |
          # Déploiement Vercel/Netlify
          pnpm run deploy:staging
        
  deploy-production:
    needs: quality-gate
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Production
        run: |
          # Déploiement avec validation manuelle
          pnpm run deploy:production -- --confirm
```

### 5.2 Stratégies de Déploiement
```typescript
// src/CentralController/deployment-strategies.ts
export enum DeploymentStrategy {
  BLUE_GREEN = 'blue-green',
  CANARY = 'canary',
  ROLLING = 'rolling'
}

export class DeploymentManager {
  private currentStrategy: DeploymentStrategy;
  
  constructor(strategy: DeploymentStrategy = DeploymentStrategy.BLUE_GREEN) {
    this.currentStrategy = strategy;
  }
  
  async deploy(version