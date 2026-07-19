# LLMDOC - Technical Context & Development Standards

## 1. ARCHITECTURAL OVERVIEW

### 1.1 Pentagon 2.0 Compliance
The v3canvas architecture strictly follows the 5-level Pentagon model with clear separation of concerns:

```
monorepo/
├── apps/
│   └── v3canvas-web/          # Level 1: Gateway (UI/API)
├── packages/
│   ├── @v3canvas/core/        # Level 2-3: Transmission/Substation
│   ├── @v3canvas/parser/      # Level 2: Transmission (Event Processing)
│   └── @v3canvas/ui/          # Level 5: EndUser (Components)
├── services/                  # Microservices aligned with Pentagon levels
│   ├── gateway/              # Level 1: API Gateway
│   ├── transmission/         # Level 2: Event Bus & WebSockets
│   ├── substation/           # Level 3: Business Logic
│   ├── microgrid/            # Level 4: Data Persistence
│   └── enduser/              # Level 5: Frontend State Management
└── .tiger/                   # Nuclear Documentation & SOPs
```

### 1.2 Design Patterns Implementation

**Singleton Pattern** (Gateway Services):
```typescript
// packages/@v3canvas/core/src/gateway/CanvasGateway.ts
class CanvasGateway {
  private static instance: CanvasGateway;
  private constructor() {}
  
  static getInstance(): CanvasGateway {
    if (!CanvasGateway.instance) {
      CanvasGateway.instance = new CanvasGateway();
    }
    return CanvasGateway.instance;
  }
}
```

**Factory Pattern** (Component Generation):
```typescript
// packages/@v3canvas/parser/src/factories/ComponentFactory.ts
interface ComponentFactory {
  createComponent(canvasElement: CanvasElement): React.ReactElement;
}

class ButtonFactory implements ComponentFactory {
  createComponent(element: CanvasElement): React.ReactElement {
    return <Button {...this.mapProps(element)} />;
  }
  
  private mapProps(element: CanvasElement): ButtonProps {
    // Strategy pattern for prop mapping
    return this.propMappingStrategy.execute(element);
  }
}
```

**Strategy Pattern** (Interaction Handling):
```typescript
// packages/@v3canvas/core/src/substation/interaction-engine/strategies/
interface InteractionStrategy {
  execute(trigger: InteractionTrigger, payload: any): Promise<InteractionResult>;
}

class NavigationStrategy implements InteractionStrategy {
  async execute(trigger: InteractionTrigger, payload: any): Promise<InteractionResult> {
    const router = useRouter();
    await router.push(payload.path);
    return { success: true, data: null };
  }
}

class ApiCallStrategy implements InteractionStrategy {
  async execute(trigger: InteractionTrigger, payload: any): Promise<InteractionResult> {
    const response = await fetch(payload.endpoint, {
      method: payload.method,
      body: JSON.stringify(payload.data)
    });
    return { success: response.ok, data: await response.json() };
  }
}
```

## 2. TYPE-SAFE IMPLEMENTATION

### 2.1 Core Type Definitions

```typescript
// packages/@v3canvas/core/src/types/canvas.ts
export type InteractionTrigger = 
  | 'click'
  | 'hover' 
  | 'focus'
  | 'mount'
  | 'unmount'
  | 'formSubmit'
  | 'timer';

export type InteractionAction = 
  | { type: 'navigate'; path: string }
  | { type: 'updateState'; key: string; value: unknown }
  | { type: 'openUrl'; url: string }
  | { type: 'showModal'; modalId: string }
  | { type: 'apiCall'; endpoint: string; method: HttpMethod; data?: unknown }
  | { type: 'stripeCheckout'; priceId: string; successUrl: string; cancelUrl: string };

export interface CanvasComponent {
  readonly id: string;
  readonly type: ComponentType;
  readonly props: Readonly<Record<string, unknown>>;
  readonly styles: CSSProperties;
  readonly interactions?: ReadonlyArray<CanvasInteraction>;
  readonly children?: ReadonlyArray<CanvasComponent>;
}

export interface CanvasInteraction {
  readonly id: string;
  readonly sourceComponentId: string;
  readonly trigger: InteractionTrigger;
  readonly action: InteractionAction;
  readonly conditions?: ReadonlyArray<InteractionCondition>;
}

// Generic API Response
export interface ApiResponse<T = unknown> {
  readonly success: boolean;
  readonly data?: T;
  readonly error?: ApiError;
  readonly metadata?: {
    readonly timestamp: Date;
    readonly requestId: string;
    readonly processingTime: number;
  };
}

export interface ApiError {
  readonly code: string;
  readonly message: string;
  readonly details?: Record<string, unknown>;
}
```

### 2.2 React Component Typing

```typescript
// packages/@v3canvas/ui/src/components/CanvasRenderer.tsx
import React, { memo, useMemo, useCallback } from 'react';
import { CanvasComponent, CanvasInteraction } from '@v3canvas/core/types';

interface CanvasRendererProps {
  readonly component: CanvasComponent;
  readonly onInteraction?: (interaction: CanvasInteraction) => void;
  readonly className?: string;
}

export const CanvasRenderer: React.FC<CanvasRendererProps> = memo(({
  component,
  onInteraction,
  className
}) => {
  const ComponentFactory = useComponentFactory(component.type);
  
  const handleInteraction = useCallback((interaction: CanvasInteraction) => {
    if (onInteraction) {
      onInteraction(interaction);
    }
  }, [onInteraction]);

  const renderedComponent = useMemo(() => {
    return ComponentFactory.createComponent(component, handleInteraction);
  }, [ComponentFactory, component, handleInteraction]);

  return (
    <div 
      className={className}
      style={component.styles}
      data-canvas-id={component.id}
    >
      {renderedComponent}
    </div>
  );
});

CanvasRenderer.displayName = 'CanvasRenderer';
```

## 3. REACT HOOKS IMPLEMENTATION

### 3.1 Custom Hooks for Canvas Management

```typescript
// packages/@v3canvas/ui/src/hooks/useCanvas.ts
import { useState, useEffect, useCallback, useRef } from 'react';
import { CanvasDefinition, CanvasComponent } from '@v3canvas/core/types';
import { canvasParser } from '@v3canvas/parser';

export const useCanvas = (canvasDefinition: CanvasDefinition) => {
  const [components, setComponents] = useState<CanvasComponent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const parserRef = useRef(canvasParser);

  const parseCanvas = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const parsedComponents = await parserRef.current.parse(
        canvasDefinition.components
      );
      
      setComponents(parsedComponents);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to parse canvas'));
      console.error('Canvas parsing error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [canvasDefinition.components]);

  const handleInteraction = useCallback(
    async (interaction: CanvasInteraction) => {
      try {
        const interactionEngine = await import('@v3canvas/core/substation/interaction-engine');
        await interactionEngine.execute(interaction);
      } catch (err) {
        console.error('Interaction execution failed:', err);
        throw err;
      }
    },
    []
  );

  useEffect(() => {
    parseCanvas();
  }, [parseCanvas]);

  return {
    components,
    isLoading,
    error,
    handleInteraction,
    refresh: parseCanvas
  };
};
```

### 3.2 Performance Optimized Hooks

```typescript
// packages/@v3canvas/ui/src/hooks/useCanvasOptimizer.ts
import { useMemo, useCallback } from 'react';
import { CanvasComponent } from '@v3canvas/core/types';

export const useCanvasOptimizer = (components: CanvasComponent[]) => {
  const memoizedComponents = useMemo(() => {
    return components.map(component => ({
      ...component,
      // Deep freeze for development to prevent mutations
      ...(process.env.NODE_ENV === 'development' 
        ? Object.freeze(component) 
        : component)
    }));
  }, [components]);

  const findComponentById = useCallback(
    (id: string): CanvasComponent | undefined => {
      const search = (comps: CanvasComponent[]): CanvasComponent | undefined => {
        for (const comp of comps) {
          if (comp.id === id) return comp;
          if (comp.children) {
            const found = search(comp.children);
            if (found) return found;
          }
        }
        return undefined;
      };
      return search(memoizedComponents);
    },
    [memoizedComponents]
  );

  return {
    optimizedComponents: memoizedComponents,
    findComponentById
  };
};
```

## 4. NODE.JS BACKEND ARCHITECTURE

### 4.1 Express.js Service Structure

```typescript
// services/gateway/src/app.ts
import express, { Application, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/logger';
import { rateLimiter } from './middleware/rateLimiter';
import canvasRoutes from './routes/canvas.routes';
import interactionRoutes from './routes/interaction.routes';

const app: Application = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || [],
  credentials: true
}));

// Performance middleware
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging & Rate Limiting
app.use(requestLogger);
app.use('/api/', rateLimiter);

// API Routes
app.use('/api/v1/canvas', canvasRoutes);
app.use('/api/v1/interactions', interactionRoutes);

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'gateway'
  });
});

// Error handling (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
```

### 4.2 Modular Route/Controller Pattern

```typescript
// services/gateway/src/routes/canvas.routes.ts
import { Router } from 'express';
import { 
  validateCanvasDefinition,
  validateCanvasId
} from '../middleware/validation';
import {
  getCanvasController,
  createCanvasController,
  updateCanvasController,
  deleteCanvasController
} from '../controllers/canvas.controller';

const router = Router();

router.get('/:id', 
  validateCanvasId,
  getCanvasController
);

router.post('/',
  validateCanvasDefinition,
  createCanvasController
);

router.put('/:id',
  validateCanvasId,
  validateCanvasDefinition,
  updateCanvasController
);

router.delete('/:id',
  validateCanvasId,
  deleteCanvasController
);

export default router;
```

```typescript
// services/gateway/src/controllers/canvas.controller.ts
import { Request, Response, NextFunction } from 'express';
import { CanvasService } from '../services/canvas.service';
import { ApiResponse } from '../types/api.types';

const canvasService = new CanvasService();

export const getCanvasController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const canvasId = req.params.id;
    const canvas = await canvasService.getCanvasById(canvasId);
    
    const response: ApiResponse = {
      success: true,
      data: canvas,
      metadata: {
        timestamp: new Date(),
        requestId: req.id,
        processingTime: Date.now() - req.startTime
      }
    };
    
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const createCanvasController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const canvasData = req.body;
    const createdCanvas = await canvasService.createCanvas(canvasData);
    
    const response: ApiResponse = {
      success: true,
      data: createdCanvas,
      metadata: {
        timestamp: new Date(),
        requestId: req.id,
        processingTime: Date.now() - req.startTime
      }
    };
    
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};
```

### 4.3 Error Handling Middleware

```typescript
// services/gateway/src/middleware/errorHandler.ts
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';
import { logger } from '../utils/logger';

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details
      },
      metadata: {
        timestamp: new Date(),
        requestId: req.id
      }
    });
  } else {
    // Log unexpected errors
    logger.error('Unhandled error:', {
      error: error.message,
      stack: error.stack,
      path: req.path,
      method: req.method,
      requestId: req.id
    });
    
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred'
      },
      metadata: {
        timestamp: new Date(),
        requestId: req.id
      }
    });
  }
};

export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`
    },
    metadata: {
      timestamp: new Date(),
      requestId: req.id
    }
  });
};
```

## 5. DATABASE SCHEMA WITH PRISMA

### 5.1 Prisma Schema Definition

```prisma
// packages/@v3canvas/core/prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
  previewFeatures = ["jsonProtocol"]
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model CanvasDefinition {
  id           String   @id @default(uuid())
  name         String
  jsonData     Json     @db.JsonB
  version      Int      @default(1)
  userId       String?
  isPublic     Boolean  @default(false)
  metadata     Json?    @db.JsonB
  interactions Interaction[]
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  
  @@index([userId])
  @@index([createdAt])
  @@unique([userId, name])
}

model Interaction {
  id                String   @id @default(uuid())
  canvasId          String
  sourceComponentId String
  trigger           String
  actionType        String
  actionPayload     Json     @db.JsonB
  conditions        Json?    @db.JsonB
  success           Boolean?
  executionTime     Int?     // milliseconds
  errorMessage      String?
  canvas            CanvasDefinition @relation(fields: [canvasId], references: [id], onDelete: Cascade)
  createdAt         DateTime @default(now())
  
  @@index([canvasId])
  @@index([createdAt])
}

model UserSession {
  id           String   @id @default(uuid())
  userId       String
  email        String
  name         String?
  preferences  Json     @db.JsonB
  lastActiveAt DateTime @default(now())
  expiresAt    DateTime
  createdAt    DateTime @default(now())
  
  @@index([userId])
  @@index([expiresAt])
}

model StripeTransaction {
  id               String   @id @default(uuid())
  paymentIntentId  String   @unique
  amount           Int
  currency         String   @default("usd")
  status           String
  canvasId         String?
  userId           String?
  metadata         Json?    @db.JsonB
  createdAt        DateTime @default(now())
  
  @@index([canvasId])
  @@index([userId])
  @@index([createdAt])
}
```

### 5.2 Type-Safe Prisma Client

```typescript
// packages/@v3canvas/core/src/database/prisma.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' 
    ? ['query', 'error', 'warn'] 
    : ['error'],
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Type-safe repository pattern
export class CanvasRepository {
  async findById(id: string) {
    return prisma.canvasDefinition.findUnique({
      where: { id },
      include: {
        interactions: {
          orderBy: { createdAt: 'desc' },
          take: 100
        }
      }
    });
  }

  async create(data: {
    name: string;
    jsonData: unknown;
    userId?: string;
    metadata?: unknown;
  }) {
    return prisma.canvasDefinition.create({
      data: {
        name: data.name,
        jsonData: data.jsonData,
        userId: data.userId,
        metadata: data.metadata,
        version: 1
      }
    });
  }

  async logInteraction(data: {
    canvasId: string;
    sourceComponentId: string;
    trigger: string;
    actionType: string;
    actionPayload: unknown;
    success?: boolean;
    executionTime?: number;
    errorMessage?: string;
  }) {
    return prisma.interaction.create({
      data: {
        canvasId: data.canvasId,
        sourceComponentId: data.source