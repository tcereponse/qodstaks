# DEV_GUIDE.md - v9canvas_ Implementation Guide

## 1. SETUP & INITIALIZATION

### Prerequisites
```bash
# System Requirements
Node.js 20+ | pnpm 9+ | Docker 24+ | PostgreSQL 15+
```

### Installation
```bash
# Clone and setup
git clone <repository>
cd v9canvas_

# Install dependencies
pnpm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Database setup
pnpm -F shared db:generate  # Generate Prisma client
pnpm -F shared db:push     # Push schema to database
pnpm -F shared db:seed     # Seed initial data

# Start development
pnpm dev                   # Start all apps and services
```

### Environment Variables
```typescript
// packages/shared/src/config/env.ts
export const env = {
  // Database
  DATABASE_URL: process.env.DATABASE_URL,
  
  // Authentication
  CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY,
  CLERK_PUBLISHABLE_KEY: process.env.CLERK_PUBLISHABLE_KEY,
  
  // Services
  REDIS_URL: process.env.REDIS_URL,
  R2_ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID,
  
  // Feature Flags
  ENABLE_REALTIME: process.env.ENABLE_REALTIME === 'true',
  ENABLE_PAYMENTS: process.env.ENABLE_PAYMENTS === 'true',
} as const;
```

## 2. CODE STANDARDS

### TypeScript Configuration
```json
// tsconfig.base.json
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
// ✅ CORRECT
// Interfaces - PascalCase with I prefix
interface ICanvasComponent {
  id: string;
  type: ComponentType;
  props: IComponentProps;
}

// Types - PascalCase
type ComponentType = 'button' | 'input' | 'container';

// Functions - camelCase
function parseCanvasSpecification(spec: ICanvasSpec): IParsedCanvas {
  // Implementation
}

// React Components - PascalCase
const CanvasRenderer: React.FC<ICanvasRendererProps> = ({ canvas }) => {
  return <View>{/* ... */}</View>;
};

// Constants - UPPER_SNAKE_CASE
const MAX_CANVAS_SIZE = 10000;
const DEFAULT_ANIMATION_DURATION = 300;

// Enums - PascalCase
enum CanvasEvent {
  CLICK = 'click',
  MOUNT = 'mount',
  UNMOUNT = 'unmount'
}
```

### Component Standards
```typescript
// apps/mobile/src/components/canvas/CanvasRenderer.tsx
import React, { useMemo, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { ICanvasSpec, IComponentMap } from '@v9canvas/shared';

interface ICanvasRendererProps {
  canvas: ICanvasSpec;
  onInteraction?: (event: ICanvasEvent) => void;
  isEditable?: boolean;
}

export const CanvasRenderer: React.FC<ICanvasRendererProps> = ({
  canvas,
  onInteraction,
  isEditable = false,
}) => {
  // Use useMemo for expensive computations
  const parsedComponents = useMemo(() => {
    return parseCanvasComponents(canvas);
  }, [canvas]);

  // Use useCallback for event handlers
  const handleComponentClick = useCallback(
    (componentId: string, event: IInteractionEvent) => {
      onInteraction?.({
        type: 'click',
        componentId,
        timestamp: Date.now(),
        payload: event,
      });
    },
    [onInteraction]
  );

  return (
    <View style={styles.container}>
      {parsedComponents.map((component) => (
        <CanvasComponent
          key={component.id}
          component={component}
          onClick={handleComponentClick}
          isEditable={isEditable}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
});

// Prop validation with TypeScript
CanvasRenderer.defaultProps = {
  isEditable: false,
};
```

## 3. ARCHITECTURE PATTERNS

### Adding a New Service (Pentagon Level 3)
```typescript
// services/canvas-processor/src/index.ts
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { ICanvasProcessor } from '@v9canvas/shared';

export class CanvasProcessorService implements ICanvasProcessor {
  private app = new Hono();

  constructor() {
    this.setupMiddleware();
    this.setupRoutes();
  }

  private setupMiddleware(): void {
    this.app.use('*', logger());
    this.app.use('*', cors());
  }

  private setupRoutes(): void {
    // Health check
    this.app.get('/health', (c) => c.json({ status: 'healthy' }));

    // Parse canvas
    this.app.post('/parse', async (c) => {
      const spec = await c.req.json();
      const result = await this.parseCanvas(spec);
      return c.json(result);
    });
  }

  async parseCanvas(spec: ICanvasSpec): Promise<IParsedCanvas> {
    // Business logic implementation
    return {
      components: await this.extractComponents(spec),
      interactions: await this.mapInteractions(spec),
      metadata: this.generateMetadata(spec),
    };
  }

  getApp() {
    return this.app;
  }
}

// Export factory function
export function createCanvasProcessorService(): CanvasProcessorService {
  return new CanvasProcessorService();
}
```

### Adding a New Feature Module
```typescript
// packages/interaction-engine/src/strategies/ClickStrategy.ts
import { IInteractionStrategy, IInteractionEvent } from '../types';

export class ClickStrategy implements IInteractionStrategy {
  readonly type = 'click';

  async execute(
    event: IInteractionEvent,
    context: IInteractionContext
  ): Promise<IInteractionResult> {
    // Strategy pattern implementation
    const component = await this.findComponent(event.componentId);
    
    if (component?.action) {
      return await this.executeAction(component.action, context);
    }

    return { success: false, message: 'No action defined' };
  }

  private async findComponent(id: string): Promise<IComponent | null> {
    // Component lookup logic
  }

  private async executeAction(
    action: IComponentAction,
    context: IInteractionContext
  ): Promise<IInteractionResult> {
    // Action execution logic
  }
}

// packages/interaction-engine/src/strategies/index.ts
export class StrategyFactory {
  private strategies = new Map<string, IInteractionStrategy>();

  constructor() {
    this.register('click', new ClickStrategy());
    this.register('mount', new MountStrategy());
    this.register('hover', new HoverStrategy());
  }

  register(type: string, strategy: IInteractionStrategy): void {
    this.strategies.set(type, strategy);
  }

  getStrategy(type: string): IInteractionStrategy {
    const strategy = this.strategies.get(type);
    if (!strategy) {
      throw new Error(`No strategy found for type: ${type}`);
    }
    return strategy;
  }
}

// Singleton pattern for global access
export const interactionStrategyFactory = new StrategyFactory();
```

### Database Operations Pattern
```typescript
// packages/shared/src/db/repositories/CanvasRepository.ts
import { PrismaClient } from '@prisma/client';
import { Injectable, Singleton } from '@v9canvas/shared/decorators';

@Singleton
@Injectable
export class CanvasRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(id: string): Promise<ICanvas | null> {
    return this.prisma.canvas.findUnique({
      where: { id },
      include: {
        components: true,
        interactions: true,
        tenant: true,
      },
    });
  }

  async create(data: ICreateCanvasDto): Promise<ICanvas> {
    return this.prisma.canvas.create({
      data: {
        ...data,
        version: 1,
        status: 'draft',
      },
    });
  }

  async update(
    id: string,
    data: Partial<ICanvas>
  ): Promise<ICanvas> {
    return this.prisma.canvas.update({
      where: { id },
      data: {
        ...data,
        version: { increment: 1 },
        updatedAt: new Date(),
      },
    });
  }

  // Transaction pattern
  async duplicateCanvas(
    canvasId: string,
    userId: string
  ): Promise<ICanvas> {
    return this.prisma.$transaction(async (tx) => {
      const original = await tx.canvas.findUnique({
        where: { id: canvasId },
        include: { components: true },
      });

      if (!original) {
        throw new Error('Canvas not found');
      }

      const duplicate = await tx.canvas.create({
        data: {
          name: `${original.name} (Copy)`,
          description: original.description,
          tenantId: original.tenantId,
          createdBy: userId,
          version: 1,
          status: 'draft',
        },
      });

      // Duplicate components
      await Promise.all(
        original.components.map((component) =>
          tx.component.create({
            data: {
              ...component,
              id: undefined, // Let DB generate new ID
              canvasId: duplicate.id,
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          })
        )
      );

      return duplicate;
    });
  }
}
```

## 4. SKILLS USAGE

### Creating a New Skill
```typescript
// skills/audio-transcription/src/index.ts
import { ISkill, ISkillContext, ISkillResult } from '@v9canvas/sdk';

export class AudioTranscriptionSkill implements ISkill {
  readonly name = 'audio-transcription';
  readonly version = '1.0.0';
  readonly description = 'Transcribes audio files to text';

  async execute(
    context: ISkillContext,
    params: ITranscriptionParams
  ): Promise<ISkillResult> {
    try {
      // Validate input
      this.validateParams(params);

      // Process audio
      const transcription = await this.transcribeAudio(
        params.audioUrl,
        params.language
      );

      // Return structured result
      return {
        success: true,
        data: {
          text: transcription.text,
          confidence: transcription.confidence,
          duration: transcription.duration,
          language: transcription.language,
        },
        metadata: {
          processedAt: new Date(),
          model: 'whisper-large-v3',
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        metadata: {
          failedAt: new Date(),
        },
      };
    }
  }

  private validateParams(params: ITranscriptionParams): void {
    if (!params.audioUrl) {
      throw new Error('audioUrl is required');
    }
    if (!params.audioUrl.startsWith('http')) {
      throw new Error('audioUrl must be a valid URL');
    }
  }

  private async transcribeAudio(
    url: string,
    language?: string
  ): Promise<ITranscription> {
    // Implementation using Whisper or AssemblyAI
    // ...
  }
}

// Export factory function
export function createAudioTranscriptionSkill(): AudioTranscriptionSkill {
  return new AudioTranscriptionSkill();
}
```

### Using Skills in Components
```typescript
// apps/web/src/hooks/useSkills.ts
import { useCallback } from 'react';
import { skillRegistry } from '@v9canvas/sdk';

export function useSkills() {
  const executeSkill = useCallback(
    async <T = any>(
      skillName: string,
      params: Record<string, any>
    ): Promise<T> => {
      const skill = skillRegistry.get(skillName);
      
      if (!skill) {
        throw new Error(`Skill ${skillName} not found`);
      }

      const context = await this.createSkillContext();
      const result = await skill.execute(context, params);

      if (!result.success) {
        throw new Error(result.error || 'Skill execution failed');
      }

      return result.data;
    },
    []
  );

  const batchExecute = useCallback(
    async (
      skills: Array<{ name: string; params: any }>
    ): Promise<Array<any>> => {
      return Promise.all(
        skills.map(({ name, params }) => executeSkill(name, params))
      );
    },
    [executeSkill]
  );

  return {
    executeSkill,
    batchExecute,
    getAvailableSkills: () => skillRegistry.list(),
  };
}

// Usage in component
const ComponentWithSkill: React.FC = () => {
  const { executeSkill } = useSkills();
  const [transcription, setTranscription] = useState<string>('');

  const handleTranscribe = useCallback(async (audioUrl: string) => {
    try {
      const result = await executeSkill<ITranscriptionResult>(
        'audio-transcription',
        { audioUrl, language: 'en' }
      );
      setTranscription(result.text);
    } catch (error) {
      console.error('Transcription failed:', error);
    }
  }, [executeSkill]);

  return (
    <View>
      <Button onPress={() => handleTranscribe('https://example.com/audio.mp3')}>
        Transcribe Audio
      </Button>
      <Text>{transcription}</Text>
    </View>
  );
};
```

## 5. DEPLOYMENT & CI/CD

### Pipeline Configuration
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
      - uses: actions/checkout@v4
      
      - name: Setup pnpm
        uses: pnpm/action-setup@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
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
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          working-directory: ./apps/web

  deploy-services:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Deploy to Railway
        uses: railway/action@v1
        with:
          service: canvas-processor
          token: ${{ secrets.RAILWAY_TOKEN }}
```

### Docker Configuration
```dockerfile
# services/canvas-processor/Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./
COPY packages/shared/package.json ./packages/shared/
COPY services/canvas-processor/package.json ./services/canvas-processor/

# Install dependencies
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build
RUN pnpm -F canvas-processor build

# Production image
FROM node:20-alpine

WORKDIR /app

# Copy built application
COPY --from=builder /app/services/canvas-processor/dist ./dist
COPY --from=builder /app/services/canvas-processor/package.json ./

# Install production dependencies only
RUN npm install --production

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S canvas-processor -u 1001

USER canvas-processor

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

### Environment-Specific Configuration
```typescript
// packages/shared/src/config/environments.ts
export const environments = {
  development: {
    apiUrl: 'http://localhost:3000',
    websocketUrl: 'ws://localhost:3001',
    enableDebug: true,
    logLevel: 'debug',
  },
  staging: {
    apiUrl: 'https://staging.api.v9canvas.com',
    websocketUrl: 'wss://staging.ws.v9canvas.com',
    enableDebug: false,
    logLevel: 'info',
  },
  production: {
    apiUrl: 'https://api.v9canvas.com',
    websocketUrl: 'wss://ws.v9canvas.com',
    enableDebug: false,
    logLevel: 'warn',
  },
} as const;

export type Environment = keyof typeof environments;

export function getConfig(env: Environment = 'development') {
  return environments[env];
}
```

## 6. PERFORMANCE OPTIMIZATION

### React Native Performance
```typescript
// apps/mobile/src/utils/performance.ts
import { InteractionManager } from 'react-native';

export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: Map<string, number> = new Map();

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  measure(operation: string, fn: () => void): void {
    const start = performance.now();
