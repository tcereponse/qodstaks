# DEV_GUIDE.md - v8canvas_ Implementation Guide

## 1. SETUP INSTRUCTIONS

### Prerequisites
```bash
# System Requirements
Node.js >= 18.0.0
pnpm >= 8.0.0
Docker >= 20.10.0
PostgreSQL >= 14.0
Redis >= 7.0

# Install pnpm globally (if not installed)
npm install -g pnpm
```

### Initial Setup
```bash
# Clone repository
git clone https://github.com/org/v8canvas_.git
cd v8canvas_

# Install dependencies
pnpm install

# Setup environment variables
cp .env.example .env
# Edit .env with your configuration

# Start development database and cache
docker-compose up -d postgres redis

# Run database migrations
pnpm --filter api-gateway db:migrate

# Start development servers
pnpm dev
```

### Environment Variables
```env
# Core Services
DATABASE_URL="postgresql://user:pass@localhost:5432/v8canvas"
REDIS_URL="redis://localhost:6379"

# Authentication
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRY="7d"

# External Services
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
CLOUDFLARE_R2_ACCESS_KEY="..."
CLOUDFLARE_R2_SECRET_KEY="..."

# API Keys
TELEGRAM_BOT_TOKEN="..."
DISCORD_WEBHOOK_URL="..."
ONESIGNAL_APP_ID="..."
ONESIGNAL_API_KEY="..."
```

## 2. CODE STANDARDS

### TypeScript Configuration
```typescript
// packages/shared-types/tsconfig.json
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
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "target": "ES2022",
    "module": "ESNext",
    "lib": ["ES2022"],
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  }
}
```

### Naming Conventions
```typescript
// ✅ CORRECT
// Files: PascalCase for components, camelCase for utilities
src/components/CanvasRenderer.tsx
src/hooks/useCanvasInteraction.ts
src/utils/formatStyles.ts

// Interfaces/Types: PascalCase with I/T prefix
interface ICanvasComponent { ... }
type TCanvasStyle = { ... }

// Functions: camelCase
const parseCanvasSpec = () => { ... }
const mapStylesToRN = () => { ... }

// Constants: UPPER_SNAKE_CASE
const MAX_CANVAS_SIZE = 10000;
const DEFAULT_STYLE_PRESETS = { ... };

// Enums: PascalCase
enum EInteractionType {
  CLICK = 'click',
  HOVER = 'hover',
  DRAG = 'drag'
}
```

### Component Standards
```typescript
// apps/mobile-app/src/components/canvas/CanvasRenderer.tsx
import React, { useMemo, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { ICanvasSpec, TComponentTree } from '@v8canvas/shared-types';
import { useCanvasInteraction } from '../../hooks/useCanvasInteraction';

interface ICanvasRendererProps {
  canvasSpec: ICanvasSpec;
  onInteraction?: (event: TInteractionEvent) => void;
  debugMode?: boolean;
}

export const CanvasRenderer: React.FC<ICanvasRendererProps> = ({
  canvasSpec,
  onInteraction,
  debugMode = false
}) => {
  const { handleInteraction, interactionState } = useCanvasInteraction(canvasSpec);
  
  const componentTree = useMemo(() => {
    return buildComponentTree(canvasSpec);
  }, [canvasSpec]);
  
  const handleComponentPress = useCallback((componentId: string) => {
    const event = {
      type: 'click',
      componentId,
      timestamp: Date.now()
    };
    
    handleInteraction(event);
    onInteraction?.(event);
  }, [handleInteraction, onInteraction]);
  
  return (
    <View style={styles.container}>
      {renderComponentTree(componentTree, handleComponentPress)}
      {debugMode && <DebugPanel state={interactionState} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff'
  }
});
```

## 3. ARCHITECTURE PATTERNS

### Adding a New Service
```typescript
// Step 1: Define service interface
// packages/shared-types/src/services/INewService.ts
export interface INewService {
  process(data: TServiceData): Promise<TServiceResult>;
  validate(input: TServiceInput): TValidationResult;
  getMetrics(): TServiceMetrics;
}

// Step 2: Implement service in Level 3
// services/new-service/src/NewService.ts
import { INewService } from '@v8canvas/shared-types';
import { BaseService } from '../core/BaseService';

export class NewService extends BaseService implements INewService {
  constructor(
    private readonly dependencyService: IDependencyService,
    private readonly cacheClient: ICacheClient
  ) {
    super('new-service');
  }
  
  async process(data: TServiceData): Promise<TServiceResult> {
    // Implement business logic
    const validated = await this.validateInput(data);
    const processed = await this.dependencyService.transform(validated);
    
    // Cache result
    await this.cacheClient.set(
      `new-service:${data.id}`,
      processed,
      { ttl: 3600 }
    );
    
    return processed;
  }
  
  // ... other methods
}

// Step 3: Register service in gateway
// services/api-gateway/src/routes/newService.ts
import { Hono } from 'hono';
import { NewService } from '@v8canvas/new-service';

const app = new Hono();

app.post('/process', async (c) => {
  const data = await c.req.json();
  const service = c.get('newService') as NewService;
  
  try {
    const result = await service.process(data);
    return c.json({ success: true, data: result });
  } catch (error) {
    return c.json({ success: false, error: error.message }, 400);
  }
});

export default app;
```

### Adding a New Feature Module
```typescript
// Step 1: Create feature directory structure
// apps/mobile-app/src/features/audio-transcription/
├── components/
│   ├── AudioRecorder.tsx
│   ├── TranscriptionView.tsx
│   └── AudioVisualizer.tsx
├── hooks/
│   ├── useAudioRecording.ts
│   └── useTranscription.ts
├── services/
│   └── transcriptionService.ts
├── types/
│   └── audio.ts
└── index.ts

// Step 2: Implement feature hook
// apps/mobile-app/src/features/audio-transcription/hooks/useTranscription.ts
import { useState, useCallback } from 'react';
import { transcriptionService } from '../services/transcriptionService';
import { TAudioData, TTranscriptionResult } from '../types/audio';

export const useTranscription = () => {
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcription, setTranscription] = useState<TTranscriptionResult | null>(null);
  
  const transcribeAudio = useCallback(async (audioData: TAudioData) => {
    setIsTranscribing(true);
    try {
      const result = await transcriptionService.transcribe(audioData);
      setTranscription(result);
      return result;
    } catch (error) {
      console.error('Transcription failed:', error);
      throw error;
    } finally {
      setIsTranscribing(false);
    }
  }, []);
  
  return {
    transcribeAudio,
    isTranscribing,
    transcription,
    clearTranscription: () => setTranscription(null)
  };
};
```

### Pentagon Architecture Integration
```typescript
// Example: Canvas parsing flow through all 5 levels
// Level 1: Central Controller
// services/api-gateway/src/controllers/canvasController.ts
export const parseCanvas = async (req: Request) => {
  // 1. Auth & rate limiting
  const tenantId = await authGuard.validateToken(req);
  await rateLimiter.checkLimit(tenantId, 'canvas-parse');
  
  // 2. Forward to Level 3
  const canvasData = await req.json();
  const result = await canvasParserService.parse(canvasData);
  
  // 3. Emit real-time update via Level 2
  await eventBus.publish('canvas:parsed', {
    tenantId,
    canvasId: result.id,
    timestamp: Date.now()
  });
  
  return Response.json(result);
};

// Level 3: Substation
// packages/canvas-parser/src/CanvasParser.ts
export class CanvasParser {
  async parse(spec: ICanvasSpec): Promise<TParsedCanvas> {
    // 1. Parse components
    const components = await this.componentBuilder.build(spec);
    
    // 2. Map styles
    const styles = this.styleMapper.map(spec.styles);
    
    // 3. Compile interactions
    const interactions = await this.interactionCompiler.compile(spec.interactions);
    
    // 4. Store in Level 4
    const parsedCanvas = {
      id: generateId(),
      components,
      styles,
      interactions,
      metadata: spec.metadata
    };
    
    await this.databaseClient.saveCanvas(parsedCanvas);
    await this.cacheClient.set(`canvas:${parsedCanvas.id}`, parsedCanvas);
    
    return parsedCanvas;
  }
}
```

## 4. SKILLS USAGE

### Creating a New Skill
```typescript
// skills/canvas-optimizer/skill.json
{
  "name": "canvas-optimizer",
  "version": "1.0.0",
  "description": "Optimizes Canvas specifications for mobile performance",
  "entryPoint": "./src/index.ts",
  "dependencies": ["canvas-parser", "shared-types"],
  "config": {
    "maxComponentDepth": 10,
    "enableTreeShaking": true,
    "minifyStyles": true
  }
}

// skills/canvas-optimizer/src/index.ts
import { ISkill, TSkillResult } from '@v8canvas/skills-core';
import { ICanvasSpec } from '@v8canvas/shared-types';

export class CanvasOptimizerSkill implements ISkill {
  name = 'canvas-optimizer';
  
  async execute(input: ICanvasSpec, config?: any): Promise<TSkillResult> {
    const optimized = await this.optimizeCanvas(input);
    
    return {
      success: true,
      data: optimized,
      metrics: {
        originalSize: JSON.stringify(input).length,
        optimizedSize: JSON.stringify(optimized).length,
        reductionPercentage: this.calculateReduction(input, optimized)
      }
    };
  }
  
  private async optimizeCanvas(canvas: ICanvasSpec): Promise<ICanvasSpec> {
    // Remove unused styles
    const cleanedStyles = this.treeShakeStyles(canvas);
    
    // Flatten component hierarchy
    const flattenedComponents = this.flattenComponents(canvas.components);
    
    // Minify style properties
    const minifiedStyles = this.minifyStyleProperties(cleanedStyles);
    
    return {
      ...canvas,
      components: flattenedComponents,
      styles: minifiedStyles,
      metadata: {
        ...canvas.metadata,
        optimized: true,
        optimizedAt: new Date().toISOString()
      }
    };
  }
}
```

### Using Skills in Components
```typescript
// apps/admin-dashboard/src/hooks/useCanvasSkills.ts
import { useEffect, useState } from 'react';
import { SkillManager } from '@v8canvas/skills-core';
import { ICanvasSpec } from '@v8canvas/shared-types';

export const useCanvasSkills = (canvasSpec: ICanvasSpec) => {
  const [optimizedCanvas, setOptimizedCanvas] = useState<ICanvasSpec | null>(null);
  const [skillResults, setSkillResults] = useState<Record<string, any>>({});
  
  useEffect(() => {
    const applySkills = async () => {
      const skillManager = new SkillManager();
      
      // Load available skills
      await skillManager.loadSkills([
        'canvas-optimizer',
        'accessibility-checker',
        'performance-analyzer'
      ]);
      
      // Execute skills sequentially
      const results: Record<string, any> = {};
      let currentCanvas = canvasSpec;
      
      for (const skillName of skillManager.getSkillNames()) {
        const result = await skillManager.executeSkill(
          skillName,
          currentCanvas
        );
        
        results[skillName] = result;
        
        if (result.success && result.data) {
          currentCanvas = result.data;
        }
      }
      
      setOptimizedCanvas(currentCanvas);
      setSkillResults(results);
    };
    
    applySkills();
  }, [canvasSpec]);
  
  return {
    optimizedCanvas,
    skillResults,
    hasOptimizations: optimizedCanvas !== canvasSpec
  };
};
```

## 5. DEPLOYMENT & CI/CD

### Docker Configuration
```dockerfile
# services/api-gateway/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./
COPY packages/shared-types/package.json ./packages/shared-types/
COPY services/api-gateway/package.json ./services/api-gateway/

# Install dependencies
RUN npm install -g pnpm
RUN pnpm install --frozen-lockfile

# Copy source code
COPY . .

# Build
RUN pnpm --filter shared-types build
RUN pnpm --filter api-gateway build

# Production image
FROM node:18-alpine

WORKDIR /app

# Copy built artifacts
COPY --from=builder /app/services/api-gateway/dist ./dist
COPY --from=builder /app/services/api-gateway/package.json ./
COPY --from=builder /app/node_modules ./node_modules

# Set environment
ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

### CI/CD Pipeline (.github/workflows/deploy.yml)
```yaml
name: Deploy v8canvas_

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
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'
          
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
        
      - name: Type check
        run: pnpm type-check
        
      - name: Run tests
        run: pnpm test
        
      - name: Build packages
        run: pnpm build

  deploy-staging:
    needs: test
    if: github.ref == 'refs/heads/staging'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to Staging
        uses: appleboy/ssh-action@v0.1.5
        with:
          host: ${{ secrets.STAGING_HOST }}
          username: ${{ secrets.STAGING_USER }}
          key: ${{ secrets.STAGING_SSH_KEY }}
          script: |
            cd /var/www/v8canvas-staging
            git pull origin staging
            pnpm install --frozen-lockfile
            pnpm build
            docker-compose up -d --build

  deploy-production:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to Production
        uses: appleboy/ssh-action@v0.1.5
        with:
          host: ${{ secrets.PRODUCTION_HOST }}
          username: ${{ secrets.PRODUCTION_USER }}
          key: ${{ secrets.PRODUCTION_SSH_KEY }}
          script: |
            cd /var/www/v8canvas-production
            git pull origin main
            pnpm install --frozen-lockfile --production
            pnpm build
            docker-compose up -d --build
            pnpm db:migrate
```

### Monitoring & Observability
```typescript
// packages/shared-types/src/monitoring/metrics.ts
export interface ISystemMetrics {
  timestamp: Date;
  level1: {
    requestCount: number;
    avgResponseTime: number;
    errorRate: number;
  };
  level2: {
    websocketConnections: number;
    eventQueueSize: number;
    notificationDeliveryRate: number;
  };
  level3: {
    canvasParseTime: number;
    paymentSuccessRate: number;
    mediaProcessingQueue: number;
  };
  level4: {
    databaseQueryTime: number;
    cacheHitRate: number;
    storageUsage: number;
  };
}

// services/api-gateway/src/middleware/metrics.ts
import { metrics } from '@opentelemetry/api';

export const metricsMiddleware = async (c: Context, next: Next) => {
  const startTime = Date.now();
  const meter = metrics.getMeter('api-gateway');
  
  const requestCounter = meter.createCounter('http_requests_total', {
    description: 'Total HTTP requests'
  });
  
  const histogram = meter.createHistogram('http_request_duration_ms', {
    description: 'HTTP request duration in milliseconds'
  });
  
  try {
    await next();
    
    requestCounter.add(1, {
      method: c.req.method,
      path: c.req.path,
      status: c.res.status.toString()
    });
    
    histogram