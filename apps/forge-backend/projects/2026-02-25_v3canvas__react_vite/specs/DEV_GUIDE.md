# DEV_GUIDE.md - v3canvas Implementation Guide

## 1. SETUP INSTRUCTIONS

### Prerequisites
```bash
# System Requirements
Node.js >= 18.0.0
pnpm >= 8.0.0
PostgreSQL >= 14
Redis >= 7 (optional, for caching)

# Install pnpm globally
npm install -g pnpm
```

### Initial Setup
```bash
# Clone repository
git clone <repository-url>
cd v3canvas

# Install dependencies
pnpm install

# Setup environment variables
cp .env.example .env
# Edit .env with your configuration

# Database setup
pnpm --filter @v3canvas/core db:generate
pnpm --filter @v3canvas/core db:push

# Build all packages
pnpm build

# Start development server
pnpm --filter v3canvas-web dev
```

### Environment Variables
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/v3canvas"

# Authentication
JWT_SECRET="your-secret-key-here"
NEXTAUTH_SECRET="your-nextauth-secret"
NEXTAUTH_URL="http://localhost:3000"

# External Services
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
SENDGRID_API_KEY="SG..."

# Redis (optional)
REDIS_URL="redis://localhost:6379"

# Feature Flags
ENABLE_REALTIME="true"
ENABLE_STRIPE="true"
```

## 2. CODE STANDARDS

### TypeScript Configuration
```typescript
// tsconfig.json (root)
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "allowUnusedLabels": false,
    "allowUnreachableCode": false
  }
}
```

### Naming Conventions
```typescript
// File naming: kebab-case
// packages/core/src/interaction-engine/canvas-parser.ts

// Types/Interfaces: PascalCase with I prefix for interfaces
interface ICanvasComponent {
  type: string;
  props: Record<string, unknown>;
}

type CanvasComponentType = 'button' | 'container' | 'text';

// Functions: camelCase
function parseCanvasJson(json: string): ICanvasComponent[] {
  // implementation
}

// Constants: UPPER_SNAKE_CASE
const MAX_CANVAS_SIZE = 10000;
const DEFAULT_RENDER_TIMEOUT = 100;

// React Components: PascalCase
const CanvasRenderer: React.FC<CanvasRendererProps> = ({ canvas }) => {
  // implementation
};
```

### Component Standards
```typescript
// packages/ui/src/components/canvas/CanvasRenderer.tsx
import React, { useMemo, useCallback } from 'react';
import { CanvasComponent } from '@v3canvas/core';

interface CanvasRendererProps {
  canvas: CanvasComponent;
  onInteraction?: (event: InteractionEvent) => void;
  className?: string;
}

export const CanvasRenderer: React.FC<CanvasRendererProps> = ({
  canvas,
  onInteraction,
  className = '',
}) => {
  const handleClick = useCallback((event: React.MouseEvent) => {
    onInteraction?.({
      type: 'click',
      target: canvas.id,
      timestamp: Date.now(),
    });
  }, [canvas.id, onInteraction]);

  const renderedComponent = useMemo(() => {
    return parseComponent(canvas);
  }, [canvas]);

  return (
    <div 
      className={`canvas-renderer ${className}`}
      onClick={handleClick}
      style={canvas.styles}
    >
      {renderedComponent}
    </div>
  );
};

// Prop validation
CanvasRenderer.defaultProps = {
  className: '',
};

// Or with TypeScript interfaces
interface CanvasRendererProps {
  canvas: CanvasComponent;
  onInteraction?: (event: InteractionEvent) => void;
  className?: string;
}
```

### PR Standards
```markdown
# PR Title Format
[Level]-[Type]: Brief description

# Examples:
[L2][FEAT]: Add WebSocket event bus for realtime updates
[L3][FIX]: Resolve state manager race condition
[L1][DOCS]: Update Canvas parser documentation

# PR Template
## Description
Brief description of changes

## Pentagon Level Impact
- [ ] Level 1: Gateway
- [ ] Level 2: Transmission
- [ ] Level 3: Substation
- [ ] Level 4: Microgrid
- [ ] Level 5: EndUser

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests passing
- [ ] E2E tests passing
- [ ] Manual testing completed

## Documentation
- [ ] Code comments updated
- [ ] README updated if needed
- [ ] Interface contracts updated
```

## 3. ARCHITECTURE PATTERNS

### Adding a New Service
```typescript
// Step 1: Create service directory structure
// services/new-service/
// ├── src/
// │   ├── index.ts
// │   ├── types.ts
// │   ├── service.ts
// │   └── tests/
// ├── package.json
// └── tsconfig.json

// Step 2: Define service interface
// services/new-service/src/types.ts
export interface INewService {
  initialize(config: ServiceConfig): Promise<void>;
  process(data: ServiceData): Promise<ServiceResult>;
  cleanup(): Promise<void>;
}

// Step 3: Implement service with Singleton pattern
// services/new-service/src/service.ts
import { INewService, ServiceConfig, ServiceData, ServiceResult } from './types';

class NewService implements INewService {
  private static instance: NewService;
  private isInitialized = false;

  private constructor() {}

  public static getInstance(): NewService {
    if (!NewService.instance) {
      NewService.instance = new NewService();
    }
    return NewService.instance;
  }

  async initialize(config: ServiceConfig): Promise<void> {
    if (this.isInitialized) {
      throw new Error('Service already initialized');
    }
    // Initialization logic
    this.isInitialized = true;
  }

  async process(data: ServiceData): Promise<ServiceResult> {
    if (!this.isInitialized) {
      throw new Error('Service not initialized');
    }
    // Processing logic
    return { success: true, data: processedData };
  }

  async cleanup(): Promise<void> {
    // Cleanup logic
    this.isInitialized = false;
  }
}

export default NewService.getInstance();

// Step 4: Export from package
// services/new-service/src/index.ts
export { default as NewService } from './service';
export type { INewService, ServiceConfig, ServiceData, ServiceResult } from './types';
```

### Adding a New Feature Module
```typescript
// packages/core/src/features/new-feature/
// ├── index.ts
// ├── types.ts
// ├── service.ts
// ├── hooks.ts
// └── components/

// packages/core/src/features/new-feature/service.ts
import { Strategy } from '../interfaces';

export class NewFeatureService implements Strategy {
  private strategies: Map<string, FeatureStrategy> = new Map();

  registerStrategy(name: string, strategy: FeatureStrategy): void {
    this.strategies.set(name, strategy);
  }

  execute(name: string, data: any): any {
    const strategy = this.strategies.get(name);
    if (!strategy) {
      throw new Error(`Strategy ${name} not found`);
    }
    return strategy.execute(data);
  }
}

// packages/core/src/features/new-feature/hooks.ts
import { useState, useEffect, useCallback } from 'react';
import { NewFeatureService } from './service';

export function useNewFeature() {
  const [service] = useState(() => new NewFeatureService());
  const [data, setData] = useState<any>(null);

  const executeFeature = useCallback(async (strategyName: string, input: any) => {
    try {
      const result = await service.execute(strategyName, input);
      setData(result);
      return result;
    } catch (error) {
      console.error('Feature execution failed:', error);
      throw error;
    }
  }, [service]);

  return { data, executeFeature };
}
```

### Pentagon Level Integration
```typescript
// Example: Adding realtime notifications across all levels

// Level 2: Transmission (Event Bus)
// packages/core/src/transmission/event-bus/NotificationBus.ts
class NotificationBus {
  private subscribers: Map<string, Function[]> = new Map();

  subscribe(event: string, callback: Function): () => void {
    if (!this.subscribers.has(event)) {
      this.subscribers.set(event, []);
    }
    this.subscribers.get(event)!.push(callback);
    
    return () => {
      const callbacks = this.subscribers.get(event) || [];
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    };
  }

  publish(event: string, data: any): void {
    const callbacks = this.subscribers.get(event) || [];
    callbacks.forEach(callback => callback(data));
  }
}

// Level 3: Substation (Business Logic)
// packages/core/src/substation/notification-service/NotificationService.ts
class NotificationService {
  constructor(private eventBus: NotificationBus) {}

  sendNotification(userId: string, message: string, type: string): void {
    // Business logic
    const notification = { userId, message, type, timestamp: Date.now() };
    
    // Persist to database
    this.persistNotification(notification);
    
    // Publish event
    this.eventBus.publish('notification.created', notification);
  }
}

// Level 5: EndUser (Frontend Hook)
// apps/v3canvas-web/src/hooks/useNotifications.ts
export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const unsubscribe = eventBus.subscribe('notification.created', (notification) => {
      setNotifications(prev => [notification, ...prev]);
    });

    return unsubscribe;
  }, []);

  return { notifications };
}
```

## 4. SKILLS USAGE

### Skills Directory Structure
```
/skills
├── canvas-parser/
│   ├── index.ts
│   ├── types.ts
│   └── strategies/
├── interaction-engine/
│   ├── triggers/
│   └── bindings/
└── ui-generator/
    ├── components/
    └── styles/
```

### Creating a New Skill
```typescript
// skills/canvas-parser/strategies/ButtonParser.ts
import { ParserStrategy, CanvasElement, ReactComponent } from '../types';

export class ButtonParser implements ParserStrategy {
  canParse(element: CanvasElement): boolean {
    return element.type === 'button' || element.componentType === 'BUTTON';
  }

  parse(element: CanvasElement): ReactComponent {
    const { id, props, styles, interactions } = element;

    // Factory pattern for different button types
    const buttonType = this.determineButtonType(props);
    
    return {
      type: 'Button',
      props: {
        ...props,
        onClick: this.createClickHandler(interactions),
        className: this.generateClassName(styles),
      },
      children: props.text || props.children,
    };
  }

  private determineButtonType(props: any): string {
    if (props.variant === 'destructive') return 'DestructiveButton';
    if (props.variant === 'outline') return 'OutlineButton';
    return 'DefaultButton';
  }

  private createClickHandler(interactions?: any[]): (() => void) | undefined {
    if (!interactions) return undefined;
    
    const clickInteraction = interactions.find(i => i.trigger === 'onClick');
    if (!clickInteraction) return undefined;

    return () => {
      // Execute binding based on interaction type
      switch (clickInteraction.binding) {
        case 'navigate':
          router.navigate(clickInteraction.target);
          break;
        case 'updateStore':
          store.dispatch(clickInteraction.target, clickInteraction.payload);
          break;
        case 'openUrl':
          window.open(clickInteraction.target, '_blank');
          break;
      }
    };
  }
}

// Register the skill
// skills/canvas-parser/index.ts
import { ButtonParser } from './strategies/ButtonParser';
import { ParserRegistry } from './ParserRegistry';

export function registerCanvasParsers(): void {
  const registry = ParserRegistry.getInstance();
  registry.registerStrategy(new ButtonParser());
  // Register other parsers...
}
```

### Using Skills in Components
```typescript
// apps/v3canvas-web/src/components/CanvasRenderer.tsx
import { useCanvasParser } from '@v3canvas/core';
import { useInteractionEngine } from '@v3canvas/core';

export const CanvasRenderer: React.FC<CanvasRendererProps> = ({ canvasJson }) => {
  const { parseCanvas } = useCanvasParser();
  const { executeInteraction } = useInteractionEngine();

  const components = useMemo(() => {
    return parseCanvas(canvasJson);
  }, [canvasJson, parseCanvas]);

  const handleInteraction = useCallback((interaction: Interaction) => {
    executeInteraction(interaction);
  }, [executeInteraction]);

  return (
    <div className="canvas-container">
      {components.map((component, index) => (
        <CanvasComponent
          key={`${component.id}-${index}`}
          component={component}
          onInteraction={handleInteraction}
        />
      ))}
    </div>
  );
};
```

## 5. DEPLOYMENT & CI/CD

### Pipeline Overview
```yaml
# .github/workflows/ci-cd.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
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
      
      - name: Unit tests
        run: pnpm test:unit
      
      - name: Integration tests
        run: pnpm test:integration
      
      - name: Build packages
        run: pnpm build

  deploy-staging:
    needs: test
    if: github.ref == 'refs/heads/develop'
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Staging
        run: |
          pnpm deploy:staging
        env:
          DEPLOY_KEY: ${{ secrets.STAGING_DEPLOY_KEY }}

  deploy-production:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Production
        run: |
          pnpm deploy:production
        env:
          DEPLOY_KEY: ${{ secrets.PRODUCTION_DEPLOY_KEY }}
```

### Deployment Scripts
```json
// package.json scripts
{
  "scripts": {
    "deploy:staging": "turbo run deploy --filter=@v3canvas/* -- --env=staging",
    "deploy:production": "turbo run deploy --filter=@v3canvas/* -- --env=production",
    "type-check": "turbo run type-check",
    "test:unit": "turbo run test:unit",
    "test:integration": "turbo run test:integration",
    "build": "turbo run build",
    "dev": "turbo run dev --parallel"
  }
}
```

### Environment-Specific Configuration
```typescript
// apps/v3canvas-web/src/config/environment.ts
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  DATABASE_URL: z.string().url(),
  STRIPE_SECRET_KEY: z.string().optional(),
  ENABLE_REALTIME: z.string().transform(val => val === 'true'),
});

export type Environment = z.infer<typeof envSchema>;

export function getEnvironment(): Environment {
  return envSchema.parse(process.env);
}

// Usage
const env = getEnvironment();

if (env.NODE_ENV === 'production') {
  // Enable production optimizations
  enableProductionFeatures();
}

if (env.ENABLE_REALTIME) {
  // Initialize realtime services
  initializeRealtime();
}
```

### Monitoring & Observability
```typescript
// packages/core/src/monitoring/
import { metrics, trace } from '@opentelemetry/api';

class CanvasMonitor {
  private renderTimeHistogram = metrics.getHistogram(
    'canvas_render_time',
    'Time taken to render canvas components'
  );

  private errorCounter = metrics.getCounter(
    'canvas_errors',
    'Number of canvas rendering errors'
  );

  async measureRender<T>(operation: string, fn: () => Promise<T>): Promise<T> {
    const startTime = Date.now();
    
    return trace.getTracer('canvas').startActiveSpan(operation, async (span) => {
      try {
        const result = await fn();
        const duration = Date.now() - startTime;
        
        this.renderTimeHistogram.record(duration);
        span.setAttribute('duration', duration);
        span.setStatus({ code: 1 }); // OK
        
        return result;
      } catch (error) {
        this.errorCounter.add(1);
        span.setStatus({ code: 2, message: error.message }); // ERROR
        span.recordException(error);
        throw error;
      } finally {
        span.end();
      }
    });
  }
}
```

---

## Quick Reference

### Common Commands
```bash
# Development
pnpm dev                    # Start all services
pnpm --filter v3canvas-web dev  # Start web app only

# Testing
pnpm test:unit