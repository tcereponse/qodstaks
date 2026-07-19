# LLMDOC - Technical Context & Development Standards

**Project:** v12 | Anti-Aveugle Frontend System  
**Stack:** vite_heroui_canvas  
**Architecture:** Pentagon 2.0 (5-Level Scalability)  
**Date:** 2026-02-26  
**Author:** Lead AI Engineer (LLMDOC Standard)

---

## 1. ARCHITECTURAL MANDATES

### 1.1 Pentagon 2.0 Compliance
This project strictly follows the 5-level separation of concerns. All code must be placed in the appropriate level directory as defined in the Canonical Structure.

**Level Mapping:**
- **Level 1 (CentralController):** `/apps/frontend/src/Level1_CentralController/`
- **Level 2 (TransmissionNetwork):** `/apps/frontend/src/Level2_TransmissionNetwork/`
- **Level 3 (Substation):** `/apps/frontend/src/Level3_Substation/`
- **Level 4 (Microgrid):** `/apps/frontend/src/Level4_Microgrid/`
- **Level 5 (EndUser):** `/apps/frontend/src/Level5_EndUser/`

### 1.2 Package Structure Enforcement
```typescript
// Example of proper cross-package imports
import { CanvasComponent } from '@v12/shared-types';
import { Button } from '@v12/ui';
import { CanvasRenderer } from '@v12/canvas-engine';
import { apiClient } from '@v12/api-client';
```

### 1.3 Design Patterns Implementation
- **Singleton:** For global services (EventBus, WebSocketManager)
- **Factory:** For creating Canvas component instances
- **Strategy:** For different interaction binding implementations
- **Observer:** For real-time state updates
- **Adapter:** For external service integrations

## 2. OPERATIONAL RULES

### 2.1 Zero Todo Policy
All code must be production-ready. No `// TODO:` comments allowed. Use JSDoc for future enhancements:
```typescript
/**
 * @future-enhancement
 * Add support for nested canvas groups
 * Planned for Q3 2026
 */
```

### 2.2 Error Handling as First-Class Citizen
All functions must implement comprehensive error handling:
```typescript
// BAD
const processCanvas = (data: unknown) => {
  return JSON.parse(data as string);
};

// GOOD
const processCanvas = (data: unknown): CanvasComponent[] => {
  try {
    const parsed = CanvasSchema.safeParse(data);
    if (!parsed.success) {
      throw new CanvasValidationError(
        'Invalid canvas definition',
        parsed.error.errors
      );
    }
    return parsed.data;
  } catch (error) {
    if (error instanceof CanvasValidationError) {
      Sentry.captureException(error);
      throw error;
    }
    throw new SystemError('Canvas processing failed', { cause: error });
  }
};
```

### 2.3 TypeScript Strict Configuration
```json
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

## 3. FRONTEND DEVELOPMENT STANDARDS

### 3.1 React Functional Components with Hooks
```typescript
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CanvasComponent, CanvasInteraction } from '@v12/shared-types';

interface CanvasRendererProps {
  definition: CanvasComponent[];
  interactions?: CanvasInteraction[];
  onInteraction?: (binding: string, payload: unknown) => void;
}

export const CanvasRenderer: React.FC<CanvasRendererProps> = ({
  definition,
  interactions,
  onInteraction
}) => {
  const [renderedComponents, setRenderedComponents] = useState<JSX.Element[]>([]);
  
  // Memoize component mapping for performance
  const componentMap = useMemo(() => 
    createComponentMap(definition),
    [definition]
  );
  
  // Handle interactions with proper cleanup
  const handleInteraction = useCallback((bindingId: string, data: unknown) => {
    const interaction = interactions?.find(i => i.bindingId === bindingId);
    if (!interaction) {
      console.warn(`No interaction found for binding: ${bindingId}`);
      return;
    }
    
    try {
      onInteraction?.(interaction.type, data);
    } catch (error) {
      Sentry.captureException(error, {
        tags: { bindingId, interactionType: interaction.type }
      });
    }
  }, [interactions, onInteraction]);
  
  useEffect(() => {
    const renderComponents = async () => {
      try {
        const components = await Promise.all(
          definition.map(async (component) => {
            const Component = componentMap[component.type];
            if (!Component) {
              throw new Error(`Unknown component type: ${component.type}`);
            }
            return (
              <Component
                key={component.id}
                {...component.props}
                style={mapCanvasStyles(component.styles)}
                onClick={() => handleInteraction(component.id, component.props)}
              />
            );
          })
        );
        setRenderedComponents(components);
      } catch (error) {
        Sentry.captureException(error);
        setRenderedComponents([]);
      }
    };
    
    renderComponents();
  }, [definition, componentMap, handleInteraction]);
  
  return <div className="canvas-container">{renderedComponents}</div>;
};
```

### 3.2 Canvas Auto-Styler Implementation
```typescript
// /apps/frontend/src/Level5_EndUser/canvas/StyleMapper.ts
import { CanvasStyles } from '@v12/shared-types';

export class CanvasAutoStyler {
  static mapStyles(styles: CanvasStyles): React.CSSProperties {
    const cssProperties: React.CSSProperties = {
      position: 'absolute',
      boxSizing: 'border-box',
      zIndex: styles.zIndex || 1,
    };
    
    // Pixel-perfect positioning
    if (styles.position) {
      cssProperties.left = `${styles.position.x}px`;
      cssProperties.top = `${styles.position.y}px`;
      cssProperties.width = `${styles.position.width}px`;
      cssProperties.height = `${styles.position.height}px`;
    }
    
    // Background with glassmorphism support
    if (styles.background) {
      if (styles.background.type === 'glass') {
        cssProperties.background = 'rgba(255, 255, 255, 0.1)';
        cssProperties.backdropFilter = 'blur(10px)';
        cssProperties.border = '1px solid rgba(255, 255, 255, 0.2)';
      } else {
        cssProperties.backgroundColor = styles.background.color;
      }
    }
    
    // Typography mapping
    if (styles.typography) {
      cssProperties.fontFamily = styles.typography.fontFamily;
      cssProperties.fontSize = `${styles.typography.fontSize}px`;
      cssProperties.fontWeight = styles.typography.fontWeight;
      cssProperties.color = styles.typography.color;
      cssProperties.lineHeight = styles.typography.lineHeight;
    }
    
    // Border radius
    if (styles.borderRadius) {
      cssProperties.borderRadius = `${styles.borderRadius}px`;
    }
    
    // Shadows
    if (styles.shadow) {
      cssProperties.boxShadow = styles.shadow;
    }
    
    return cssProperties;
  }
  
  static generateTailwindClasses(styles: CanvasStyles): string {
    const classes: string[] = [];
    
    // Position classes
    classes.push('absolute', 'box-border');
    
    // Size classes (if using responsive design)
    if (styles.position) {
      classes.push(`w-[${styles.position.width}px]`, `h-[${styles.position.height}px]`);
    }
    
    // Background classes
    if (styles.background?.type === 'glass') {
      classes.push('backdrop-blur-md', 'bg-white/10', 'border', 'border-white/20');
    }
    
    return classes.join(' ');
  }
}
```

### 3.3 Interaction Binding Registry
```typescript
// /apps/frontend/src/Level5_EndUser/engine/BindingRegistry.ts
import { CanvasInteractionType } from '@v12/shared-types';

export class BindingRegistry {
  private static bindings: Map<CanvasInteractionType, BindingHandler> = new Map();
  
  static register(type: CanvasInteractionType, handler: BindingHandler): void {
    if (this.bindings.has(type)) {
      console.warn(`Overriding existing binding for type: ${type}`);
    }
    this.bindings.set(type, handler);
  }
  
  static async execute(
    type: CanvasInteractionType,
    payload: unknown,
    context: BindingContext
  ): Promise<BindingResult> {
    const handler = this.bindings.get(type);
    if (!handler) {
      throw new BindingError(`No handler registered for interaction type: ${type}`);
    }
    
    try {
      return await handler(payload, context);
    } catch (error) {
      Sentry.captureException(error, {
        tags: { interactionType: type },
        extra: { payload, context }
      });
      throw new BindingExecutionError(`Failed to execute binding: ${type}`, error);
    }
  }
  
  static initializeDefaultBindings(): void {
    // Open URL binding
    this.register('openUrl', async (payload: OpenUrlPayload) => {
      if (typeof payload.url !== 'string') {
        throw new ValidationError('URL must be a string');
      }
      
      // Security check for external URLs
      if (payload.url.startsWith('http')) {
        if (!payload.allowExternal && !isInternalUrl(payload.url)) {
          throw new SecurityError('External URLs not allowed');
        }
        window.open(payload.url, payload.target || '_blank');
      } else {
        // Internal navigation
        window.location.href = payload.url;
      }
      
      return { success: true };
    });
    
    // Update store binding
    this.register('updateStore', async (payload: StoreUpdatePayload) => {
      const { store, key, value } = payload;
      // Implementation depends on state management solution
      return { success: true };
    });
    
    // Show notification binding
    this.register('showNotification', async (payload: NotificationPayload) => {
      // Integrate with notification service
      return { success: true };
    });
    
    // Open modal binding
    this.register('openModal', async (payload: ModalPayload) => {
      // Modal management logic
      return { success: true };
    });
  }
}
```

## 4. BACKEND DEVELOPMENT STANDARDS

### 4.1 Express.js with Modular Architecture
```typescript
// /services/gateway/src/app.ts
import express, { Application, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { ZodError } from 'zod';

// Pentagon Level 1: Central Controller
export class SystemGateway {
  private app: Application;
  
  constructor() {
    this.app = express();
    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }
  
  private initializeMiddleware(): void {
    // Security middleware
    this.app.use(helmet());
    this.app.use(cors({
      origin: process.env.ALLOWED_ORIGINS?.split(',') || [],
      credentials: true
    }));
    
    // Rate limiting per organization
    const rateLimiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: (req) => {
        const orgId = req.headers['x-organization-id'] as string;
        return orgId ? 1000 : 100; // Higher limits for authenticated orgs
      },
      message: 'Too many requests from this organization',
      standardHeaders: true,
      legacyHeaders: false
    });
    
    this.app.use('/api', rateLimiter);
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true }));
    
    // Request logging
    this.app.use((req: Request, _res: Response, next: NextFunction) => {
      console.log(`${req.method} ${req.path} - Organization: ${req.headers['x-organization-id']}`);
      next();
    });
  }
  
  private initializeRoutes(): void {
    // Health check
    this.app.get('/health', (_req: Request, res: Response) => {
      res.json({ status: 'healthy', timestamp: new Date().toISOString() });
    });
    
    // API routes organized by Pentagon levels
    this.app.use('/api/v1/transmission', require('./routes/transmission').router);
    this.app.use('/api/v1/substation', require('./routes/substation').router);
    this.app.use('/api/v1/microgrid', require('./routes/microgrid').router);
    
    // Canvas-specific routes
    this.app.use('/api/v1/canvas', require('./routes/canvas').router);
  }
  
  private initializeErrorHandling(): void {
    // 404 handler
    this.app.use((_req: Request, res: Response) => {
      res.status(404).json({
        error: 'Not Found',
        message: 'The requested resource was not found'
      });
    });
    
    // Global error handler
    this.app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
      console.error('Unhandled error:', error);
      
      if (error instanceof ZodError) {
        res.status(400).json({
          error: 'Validation Error',
          details: error.errors
        });
        return;
      }
      
      if (error instanceof AuthenticationError) {
        res.status(401).json({
          error: 'Authentication Failed',
          message: error.message
        });
        return;
      }
      
      // Default error
      res.status(500).json({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' 
          ? error.message 
          : 'An unexpected error occurred'
      });
    });
  }
  
  public start(port: number): void {
    this.app.listen(port, () => {
      console.log(`Gateway service running on port ${port}`);
    });
  }
}
```

### 4.2 Service Layer Pattern
```typescript
// /services/substation/src/services/CanvasProcessor.ts
import { CanvasComponent, CanvasValidationSchema } from '@v12/shared-types';
import { DatabaseClient } from './DatabaseClient';
import { RedisCache } from './RedisCache';
import { EventBus } from './EventBus';

export class CanvasProcessor {
  constructor(
    private db: DatabaseClient,
    private cache: RedisCache,
    private eventBus: EventBus
  ) {}
  
  async processCanvasDefinition(
    canvasData: unknown,
    organizationId: string
  ): Promise<ProcessedCanvas> {
    // Step 1: Validation
    const validationResult = CanvasValidationSchema.safeParse(canvasData);
    if (!validationResult.success) {
      throw new CanvasValidationError('Invalid canvas definition', validationResult.error);
    }
    
    const canvas = validationResult.data;
    
    // Step 2: Check cache
    const cacheKey = `canvas:${organizationId}:${canvas.id}`;
    const cached = await this.cache.get<ProcessedCanvas>(cacheKey);
    if (cached) {
      return cached;
    }
    
    // Step 3: Process components
    const processedComponents = await Promise.all(
      canvas.components.map(async (component) => {
        return await this.processComponent(component, organizationId);
      })
    );
    
    // Step 4: Generate interactions
    const interactions = this.generateInteractions(canvas);
    
    // Step 5: Create processed canvas
    const processedCanvas: ProcessedCanvas = {
      id: canvas.id,
      organizationId,
      components: processedComponents,
      interactions,
      metadata: {
        processedAt: new Date(),
        version: canvas.version || 1,
        componentCount: processedComponents.length
      }
    };
    
    // Step 6: Cache result
    await this.cache.set(cacheKey, processedCanvas, 3600); // 1 hour TTL
    
    // Step 7: Emit event
    await this.eventBus.publish('canvas.processed', {
      canvasId: canvas.id,
      organizationId,
      componentCount: processedComponents.length
    });
    
    return processedCanvas;
  }
  
  private async processComponent(
    component: CanvasComponent,
    organizationId: string
  ): Promise<ProcessedComponent> {
    // Component processing logic
    return {
      ...component,
      processedStyles: this.normalizeStyles(component.styles),
      interactionBindings: this.extractBindings(component),
      accessibilityAttributes: this.generateAccessibility(component)
    };
  }
  
  private generateInteractions(canvas: CanvasDefinition): CanvasInteraction[] {
    // Interaction generation logic
    return [];
  }
}
```

## 5. DATA LAYER STANDARDS

### 5.1 Drizzle ORM Schema Definition
```typescript
// /packages/shared-types/src/schemas/index.ts
import { pgTable, uuid, varchar, jsonb, timestamp, integer } from 'drizzle-orm/pg-core';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

// Organization schema
export const organizations = pgTable('organizations', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: varchar('slug', { length: 50 }).unique().notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  plan: varchar('plan', { 
    enum: ['free', 'pro', 'enterprise'] 
  }).default('free'),
  stripeCustomerId: varchar('stripe_customer_id', { length: 100 }),
  settings: jsonb('settings').$type<OrganizationSettings>(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Canvas schema
export const canvases = pgTable('canvases', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  definition: jsonb('definition').$type