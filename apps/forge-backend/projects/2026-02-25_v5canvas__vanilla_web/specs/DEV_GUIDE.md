# DEV_GUIDE.md - v5canvas Implementation Guide

## 1. SETUP INSTRUCTIONS

### Prerequisites
```bash
# System Requirements
Node.js >= 18.0.0
pnpm >= 8.0.0
Git >= 2.35.0

# Verify installation
node --version
pnpm --version
```

### Initial Setup
```bash
# Clone repository
git clone https://github.com/v5canvas/v5canvas.git
cd v5canvas

# Install dependencies (monorepo setup)
pnpm install

# Build all packages
pnpm build

# Start development environment
pnpm dev
```

### Environment Configuration
```typescript
// apps/v5canvas-web/.env.local
V5CANVAS_API_URL=http://localhost:3000
V5CANVAS_WS_URL=ws://localhost:3001
V5CANVAS_DEBUG=true
V5CANVAS_MAX_COMPONENTS=1000

// packages/@v5canvas/core/.env
NODE_ENV=development
MEMORY_LIMIT_MB=10
PARSE_TIMEOUT_MS=50
```

### Workspace Structure
```bash
v5canvas/
├── apps/
│   └── v5canvas-web/          # Main web application
├── packages/
│   ├── @v5canvas/core/        # Core utilities and types
│   ├── @v5canvas/parser/      # Canvas parsing engine
│   ├── @v5canvas/ui/          # UI components library
│   └── @v5canvas/engine/      # Rendering engine
├── services/                  # Backend services
│   ├── canvas-processor/
│   ├── style-engine/
│   └── interaction-router/
└── .tiger/                   # Documentation and contracts
```

## 2. CODE STANDARDS

### TypeScript Configuration
```json
// tsconfig.base.json (shared configuration)
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "noImplicitThis": true,
    "alwaysStrict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### Naming Conventions
```typescript
// Interfaces and Types (PascalCase)
interface CanvasComponent { /* ... */ }
type ComponentStyle = { /* ... */ }

// Classes (PascalCase)
class CanvasParser { /* ... */ }
class StyleEngine { /* ... */ }

// Functions and methods (camelCase)
function parseCanvasSpec(spec: CanvasSpec): CanvasComponent[] { /* ... */ }
const validateComponent = (component: CanvasComponent): boolean => { /* ... */ }

// Constants (UPPER_SNAKE_CASE)
const MAX_COMPONENT_COUNT = 1000;
const DEFAULT_PARSE_TIMEOUT_MS = 50;

// Files (kebab-case)
// ✅ canvas-parser.ts
// ✅ style-engine.ts
// ✅ interaction-router.ts
// ❌ CanvasParser.ts
// ❌ styleEngine.ts
```

### Type Safety Standards
```typescript
// NEVER use 'any' - always provide proper typing
// ❌ BAD
function processCanvas(data: any): any { /* ... */ }

// ✅ GOOD
import { CanvasSpec, ProcessedCanvas } from '@v5canvas/core';

function processCanvas(spec: CanvasSpec): ProcessedCanvas {
  // Implementation with proper typing
}

// Use generics for reusable utilities
class Registry<T extends { id: string }> {
  private items: Map<string, T> = new Map();
  
  register(item: T): void {
    this.items.set(item.id, item);
  }
  
  get(id: string): T | undefined {
    return this.items.get(id);
  }
}

// Use discriminated unions for complex types
type InteractionTrigger = 
  | { type: 'onClick'; handler: MouseEventHandler }
  | { type: 'onMount'; handler: MountEventHandler }
  | { type: 'onSubmit'; handler: FormEventHandler };
```

### PR Standards
```markdown
## PR Title Format
[Type]: Brief description

Types:
- feat: New feature
- fix: Bug fix
- docs: Documentation
- style: Code style changes
- refactor: Code refactoring
- test: Adding tests
- chore: Maintenance

## PR Description Template
### What
Brief description of changes

### Why
Reason for changes (problem being solved)

### How
Technical implementation details

### Testing
- [ ] Unit tests added/updated
- [ ] Integration tests passing
- [ ] Manual testing completed
- [ ] Performance impact assessed

### Breaking Changes
List any breaking changes and migration steps

### Related Issues
Closes #issue-number
```

## 3. ARCHITECTURE PATTERNS

### Pentagon Architecture Implementation

#### Level 1: Gateway Layer
```typescript
// packages/@v5canvas/parser/src/gateway/canvas-parser.ts
import { CanvasSpec, CanvasComponent } from '@v5canvas/core';

export class CanvasParser {
  private static instance: CanvasParser;
  
  private constructor() {}
  
  static getInstance(): CanvasParser {
    if (!CanvasParser.instance) {
      CanvasParser.instance = new CanvasParser();
    }
    return CanvasParser.instance;
  }
  
  parse(spec: CanvasSpec): CanvasComponent[] {
    // Parse JSON canvas specification
    // Validate structure
    // Extract components with styles and interactions
    return this.extractComponents(spec);
  }
  
  private extractComponents(spec: CanvasSpec): CanvasComponent[] {
    // Implementation using Factory pattern
    return spec.components.map(component => 
      ComponentFactory.createComponent(component)
    );
  }
}
```

#### Level 2: Transmission Layer
```typescript
// packages/@v5canvas/engine/src/transmission/event-bus.ts
import { CanvasEvent } from '@v5canvas/core';

export class EventBus {
  private subscribers: Map<string, Function[]> = new Map();
  
  subscribe(eventType: string, callback: Function): void {
    if (!this.subscribers.has(eventType)) {
      this.subscribers.set(eventType, []);
    }
    this.subscribers.get(eventType)!.push(callback);
  }
  
  publish(event: CanvasEvent): void {
    const callbacks = this.subscribers.get(event.type) || [];
    callbacks.forEach(callback => callback(event));
  }
}

// Singleton pattern for global event bus
export const eventBus = new EventBus();
```

#### Level 3: Substation Layer
```typescript
// services/canvas-processor/src/substation/canvas-processor.ts
import { CanvasComponent, ValidationResult } from '@v5canvas/core';

export class CanvasProcessor {
  private validationEngine: ValidationEngine;
  private transformationLogic: TransformationLogic;
  
  constructor() {
    this.validationEngine = ValidationEngine.getInstance();
    this.transformationLogic = new TransformationLogic();
  }
  
  async process(components: CanvasComponent[]): Promise<ProcessedCanvas> {
    // Validate components
    const validationResult = await this.validationEngine.validate(components);
    
    if (!validationResult.isValid) {
      throw new CanvasValidationError(validationResult.errors);
    }
    
    // Transform to production-ready components
    return this.transformationLogic.transform(components);
  }
}
```

#### Level 4: Microgrid Layer
```typescript
// packages/@v5canvas/core/src/microgrid/canvas-store.ts
export class CanvasStore {
  private store: Map<string, CanvasComponent[]> = new Map();
  private styleCache: Map<string, ComputedStyle> = new Map();
  
  // Strategy pattern for different storage strategies
  private storageStrategy: StorageStrategy;
  
  constructor(strategy: StorageStrategy = new InMemoryStrategy()) {
    this.storageStrategy = strategy;
  }
  
  async save(canvasId: string, components: CanvasComponent[]): Promise<void> {
    // Cache styles for performance
    components.forEach(component => {
      this.cacheStyles(component);
    });
    
    await this.storageStrategy.save(canvasId, components);
    this.store.set(canvasId, components);
  }
  
  private cacheStyles(component: CanvasComponent): void {
    const computedStyle = this.computeStyle(component.styles);
    this.styleCache.set(component.id, computedStyle);
  }
}
```

#### Level 5: EndUser Layer
```typescript
// apps/v5canvas-web/src/enduser/ui-state.ts
import { observable, action, makeObservable } from 'mobx';

export class UIState {
  @observable currentView: string = 'home';
  @observable activeComponent: string | null = null;
  @observable interactionState: Map<string, any> = new Map();
  
  constructor() {
    makeObservable(this);
  }
  
  @action
  setCurrentView(view: string): void {
    this.currentView = view;
  }
  
  @action
  updateInteractionState(componentId: string, state: any): void {
    this.interactionState.set(componentId, state);
  }
}
```

### Adding a New Service
```bash
# 1. Create service directory
mkdir -p services/new-service/src/{gateway,transmission,substation,microgrid,enduser}

# 2. Create package.json
cat > services/new-service/package.json << EOF
{
  "name": "@v5canvas/new-service",
  "version": "1.0.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch",
    "test": "jest"
  },
  "dependencies": {
    "@v5canvas/core": "workspace:*"
  }
}
EOF

# 3. Create TypeScript configuration
cp packages/@v5canvas/core/tsconfig.json services/new-service/

# 4. Implement service following Pentagon architecture
```

### Adding a New Feature Module
```typescript
// Example: Adding a new interaction type
// 1. Define interface in core package
// packages/@v5canvas/core/src/types/interactions.ts
export type InteractionBinding = 
  | 'openUrl' 
  | 'navigate' 
  | 'updateStore' 
  | 'showNotification' 
  | 'openModal'
  | 'newInteractionType'; // ← Add new type here

// 2. Implement handler in engine
// packages/@v5canvas/engine/src/interactions/new-interaction-handler.ts
export class NewInteractionHandler implements InteractionHandler {
  canHandle(binding: InteractionBinding): boolean {
    return binding === 'newInteractionType';
  }
  
  handle(component: CanvasComponent, payload: any): void {
    // Implementation logic
    this.executeNewInteraction(component, payload);
  }
  
  private executeNewInteraction(component: CanvasComponent, payload: any): void {
    // Business logic for new interaction
  }
}

// 3. Register handler in interaction router
// packages/@v5canvas/engine/src/interactions/interaction-router.ts
export class InteractionRouter {
  private handlers: InteractionHandler[] = [
    new OpenUrlHandler(),
    new NavigateHandler(),
    new NewInteractionHandler(), // ← Register new handler
  ];
  
  // ... rest of implementation
}
```

## 4. SKILLS USAGE

### Skills Directory Structure
```bash
skills/
├── canvas-parsing/
│   ├── index.ts              # Main skill export
│   ├── parser.skill.ts       # Skill implementation
│   └── types.ts              # Skill-specific types
├── style-generation/
│   ├── index.ts
│   └── style-generator.skill.ts
└── interaction-handling/
    ├── index.ts
    └── interaction-handler.skill.ts
```

### Creating a New Skill
```typescript
// skills/canvas-parsing/parser.skill.ts
import { Skill, SkillContext, SkillResult } from '@v5canvas/core/skills';

export interface CanvasParsingInput {
  canvasJson: string;
  options?: ParsingOptions;
}

export interface CanvasParsingOutput {
  components: CanvasComponent[];
  metadata: ParsingMetadata;
}

export class CanvasParsingSkill implements Skill<CanvasParsingInput, CanvasParsingOutput> {
  readonly name = 'canvas-parsing';
  readonly version = '1.0.0';
  
  async execute(
    input: CanvasParsingInput, 
    context: SkillContext
  ): Promise<SkillResult<CanvasParsingOutput>> {
    try {
      // Parse canvas JSON
      const spec = JSON.parse(input.canvasJson);
      
      // Validate structure
      const validationResult = await this.validateCanvas(spec);
      
      if (!validationResult.valid) {
        return {
          success: false,
          error: new CanvasValidationError(validationResult.errors),
        };
      }
      
      // Extract components
      const components = this.extractComponents(spec);
      
      return {
        success: true,
        data: {
          components,
          metadata: {
            componentCount: components.length,
            parseTime: Date.now() - context.startTime,
          },
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error as Error,
      };
    }
  }
  
  private async validateCanvas(spec: any): Promise<ValidationResult> {
    // Validation logic
    return { valid: true, errors: [] };
  }
  
  private extractComponents(spec: any): CanvasComponent[] {
    // Component extraction logic
    return [];
  }
}
```

### Using Skills in Services
```typescript
// services/canvas-processor/src/main.ts
import { SkillExecutor } from '@v5canvas/core/skills';
import { CanvasParsingSkill } from '../../../skills/canvas-parsing';

export class CanvasProcessorService {
  private skillExecutor: SkillExecutor;
  
  constructor() {
    this.skillExecutor = new SkillExecutor();
    this.skillExecutor.registerSkill(new CanvasParsingSkill());
  }
  
  async processCanvas(canvasJson: string): Promise<ProcessedCanvas> {
    const result = await this.skillExecutor.execute('canvas-parsing', {
      canvasJson,
      options: { strictMode: true },
    });
    
    if (!result.success) {
      throw result.error;
    }
    
    // Process parsed components further
    return this.transformComponents(result.data.components);
  }
}
```

### Skill Composition
```typescript
// skills/composite/canvas-to-html.skill.ts
export class CanvasToHtmlSkill implements Skill<CanvasParsingInput, HtmlOutput> {
  readonly name = 'canvas-to-html';
  
  private parsingSkill: CanvasParsingSkill;
  private styleSkill: StyleGenerationSkill;
  private interactionSkill: InteractionHandlingSkill;
  
  constructor() {
    this.parsingSkill = new CanvasParsingSkill();
    this.styleSkill = new StyleGenerationSkill();
    this.interactionSkill = new InteractionHandlingSkill();
  }
  
  async execute(input: CanvasParsingInput, context: SkillContext): Promise<SkillResult<HtmlOutput>> {
    // Parse canvas
    const parseResult = await this.parsingSkill.execute(input, context);
    if (!parseResult.success) {
      return { success: false, error: parseResult.error };
    }
    
    // Generate styles
    const styleResult = await this.styleSkill.execute(
      { components: parseResult.data.components },
      context
    );
    
    // Handle interactions
    const interactionResult = await this.interactionSkill.execute(
      { components: parseResult.data.components },
      context
    );
    
    // Combine results
    return {
      success: true,
      data: {
        html: this.generateHtml(parseResult.data.components),
        css: styleResult.data.styles,
        js: interactionResult.data.scripts,
      },
    };
  }
}
```

## 5. DEPLOYMENT & CI/CD

### Deployment Architecture
```yaml
# .github/workflows/deploy.yml
name: Deploy v5canvas

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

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
      
      - name: Build packages
        run: pnpm build

  deploy-web:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          working-directory: ./apps/v5canvas-web

  deploy-services:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to AWS
        uses: aws-actions/configure-aws-credentials@v1
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
      
      - name: Deploy services
        run: |
          cd services
          ./deploy.sh
```

### Production Environment Variables
```bash
# Production .env
NODE_ENV=production
V5CANVAS_API_URL=https://api.v5canvas.com
V5CANVAS_WS_URL=wss://ws.v5canvas.com
V5CANVAS_CDN_URL=https://cdn.v5canvas.com
V5CANVAS_SENTRY_DSN=${{ secrets.SENT