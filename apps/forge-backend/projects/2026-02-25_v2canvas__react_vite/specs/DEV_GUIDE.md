# DEV_GUIDE.md - v2canvas Implementation Guide

## 1. SETUP & INITIALIZATION

### Prerequisites
```bash
# System Requirements
Node.js >= 18.17.0
pnpm >= 8.0.0
Docker >= 24.0.0 (for services)
PostgreSQL >= 15.0 (or Docker alternative)

# Install Dependencies
pnpm install
```

### Environment Configuration
```bash
# Root .env.example
NODE_ENV=development
DATABASE_URL="postgresql://user:password@localhost:5432/v2canvas"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
PUSH_SERVICE_URL="http://localhost:3001"
```

### Database Setup
```bash
# From monorepo root
cd packages/canvas-parser
pnpm prisma generate
pnpm prisma db push
pnpm prisma db seed

# For services
cd services/push-notification-service
pnpm prisma migrate deploy
```

### Development Server Startup
```bash
# Start all services (concurrently)
pnpm dev:all

# Or individually
pnpm dev:app          # v2canvas-app (port 3000)
pnpm dev:push         # push-notification-service (port 3001)
pnpm dev:admin        # admin-analytics-service (port 3002)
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
// File Naming
CanvasParser.ts          // PascalCase for classes/services
canvas-parser.ts         // kebab-case for utilities
useCanvasEngine.ts      // camelCase for hooks
CanvasComponent.tsx     // PascalCase for components

// Variable Naming
const canvasComponents: CanvasComponent[] = [];  // descriptive, plural
const userPreferences: UserPreferences = {};      // interface-based
const MAX_RENDER_TIME = 100;                     // CONSTANT_CASE

// Function Naming
function parseCanvasJson(): CanvasData {}        // verb-noun
const handleInteraction = () => {};              // event handlers
const isValidComponent = (comp: any) => {};      // boolean predicates
```

### Component Standards
```typescript
// apps/v2canvas-app/src/enduser/components/canvas/CanvasRenderer.tsx
import React, { memo, useMemo } from 'react';
import { CanvasComponent, ComponentInteraction } from '@v2canvas/canvas-parser';

interface CanvasRendererProps {
  components: CanvasComponent[];
  onInteraction?: (interaction: ComponentInteraction) => void;
  className?: string;
}

export const CanvasRenderer: React.FC<CanvasRendererProps> = memo(({
  components,
  onInteraction,
  className = ''
}) => {
  const renderedComponents = useMemo(() => 
    components.map(component => (
      <CanvasComponentRenderer
        key={component.id}
        component={component}
        onInteraction={onInteraction}
      />
    )),
    [components, onInteraction]
  );

  return (
    <div className={`canvas-renderer ${className}`}>
      {renderedComponents}
    </div>
  );
});

CanvasRenderer.displayName = 'CanvasRenderer';
```

## 3. ARCHITECTURE PATTERNS

### Adding a New Service (Pentagon Level 2-3)
```typescript
// Step 1: Create service in packages/
// packages/analytics-service/src/index.ts
export interface AnalyticsEvent {
  eventType: string;
  userId: string;
  timestamp: Date;
  metadata: Record<string, any>;
}

export class AnalyticsService {
  private static instance: AnalyticsService;
  
  private constructor() {}
  
  static getInstance(): AnalyticsService {
    if (!AnalyticsService.instance) {
      AnalyticsService.instance = new AnalyticsService();
    }
    return AnalyticsService.instance;
  }
  
  trackEvent(event: AnalyticsEvent): void {
    // Implementation
  }
}

// Step 2: Add to workspace
// pnpm-workspace.yaml
packages:
  - 'packages/*'
  - 'packages/analytics-service'  # Add this line

// Step 3: Create gateway integration
// apps/v2canvas-app/src/gateway/analytics-client/AnalyticsClient.ts
import { AnalyticsService } from '@v2canvas/analytics-service';

export const analyticsClient = {
  trackPageView: (userId: string) => {
    AnalyticsService.getInstance().trackEvent({
      eventType: 'page_view',
      userId,
      timestamp: new Date(),
      metadata: { path: window.location.pathname }
    });
  }
};
```

### Implementing a New Canvas Component Type
```typescript
// packages/canvas-parser/src/component-mappings/GlassmorphismCard.ts
import { CanvasComponent, ComponentRenderer } from '../types';

export class GlassmorphismCardRenderer implements ComponentRenderer {
  canRender(component: CanvasComponent): boolean {
    return component.type === 'glassmorphism_card';
  }
  
  render(component: CanvasComponent): React.ReactElement {
    return {
      type: 'div',
      props: {
        className: 'glassmorphism-card',
        style: {
          backdropFilter: 'blur(10px)',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          ...component.styles
        },
        ...component.props
      },
      children: component.children
    };
  }
}

// Register in factory
// packages/canvas-parser/src/ComponentFactory.ts
import { GlassmorphismCardRenderer } from './component-mappings/GlassmorphismCard';

export class ComponentFactory {
  private renderers: ComponentRenderer[] = [
    new GlassmorphismCardRenderer(),
    // ... other renderers
  ];
  
  createComponent(component: CanvasComponent): React.ReactElement {
    const renderer = this.renderers.find(r => r.canRender(component));
    if (!renderer) {
      throw new Error(`No renderer found for component type: ${component.type}`);
    }
    return renderer.render(component);
  }
}
```

### State Management Pattern (Zustand)
```typescript
// apps/v2canvas-app/src/microgrid/store/useCanvasStore.ts
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { CanvasComponent, CanvasState } from '@v2canvas/canvas-parser';

interface CanvasStore {
  components: CanvasComponent[];
  selectedComponent: string | null;
  history: CanvasState[];
  historyIndex: number;
  
  // Actions
  setComponents: (components: CanvasComponent[]) => void;
  selectComponent: (componentId: string | null) => void;
  updateComponent: (componentId: string, updates: Partial<CanvasComponent>) => void;
  undo: () => void;
  redo: () => void;
}

export const useCanvasStore = create<CanvasStore>()(
  devtools(
    persist(
      (set, get) => ({
        components: [],
        selectedComponent: null,
        history: [],
        historyIndex: -1,
        
        setComponents: (components) => {
          const newHistory = [...get().history.slice(0, get().historyIndex + 1), { components }];
          set({
            components,
            history: newHistory,
            historyIndex: newHistory.length - 1
          });
        },
        
        updateComponent: (componentId, updates) => {
          const newComponents = get().components.map(comp =>
            comp.id === componentId ? { ...comp, ...updates } : comp
          );
          get().setComponents(newComponents);
        },
        
        undo: () => {
          const { historyIndex, history } = get();
          if (historyIndex > 0) {
            set({
              components: history[historyIndex - 1].components,
              historyIndex: historyIndex - 1
            });
          }
        },
        
        redo: () => {
          const { historyIndex, history } = get();
          if (historyIndex < history.length - 1) {
            set({
              components: history[historyIndex + 1].components,
              historyIndex: historyIndex + 1
            });
          }
        }
      }),
      {
        name: 'canvas-storage',
        partialize: (state) => ({
          components: state.components,
          history: state.history.slice(-50) // Keep last 50 states
        })
      }
    )
  )
);
```

## 4. SKILLS USAGE

### Creating a New Skill
```typescript
// skills/canvas-optimization-skill/package.json
{
  "name": "@v2canvas/skill-canvas-optimization",
  "version": "1.0.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  },
  "dependencies": {
    "@v2canvas/canvas-parser": "workspace:*"
  }
}

// skills/canvas-optimization-skill/src/index.ts
export interface OptimizationConfig {
  maxComponents: number;
  enableVirtualization: boolean;
  batchUpdates: boolean;
}

export class CanvasOptimizationSkill {
  constructor(private config: OptimizationConfig) {}
  
  optimizeRender(components: CanvasComponent[]): CanvasComponent[] {
    if (components.length > this.config.maxComponents) {
      return this.applyVirtualization(components);
    }
    return components;
  }
  
  private applyVirtualization(components: CanvasComponent[]): CanvasComponent[] {
    // Virtual scrolling implementation
    return components;
  }
}
```

### Using Skills in Components
```typescript
// apps/v2canvas-app/src/enduser/hooks/useCanvasOptimization.ts
import { useMemo } from 'react';
import { CanvasOptimizationSkill } from '@v2canvas/skill-canvas-optimization';
import { useConfig } from '../context/ConfigContext';

export const useCanvasOptimization = () => {
  const { optimizationConfig } = useConfig();
  
  const optimizationSkill = useMemo(() => 
    new CanvasOptimizationSkill(optimizationConfig),
    [optimizationConfig]
  );
  
  const optimizeComponents = (components: CanvasComponent[]) => 
    optimizationSkill.optimizeRender(components);
    
  return { optimizeComponents };
};

// Usage in component
const CanvasView: React.FC = () => {
  const { components } = useCanvasStore();
  const { optimizeComponents } = useCanvasOptimization();
  
  const optimizedComponents = useMemo(() => 
    optimizeComponents(components),
    [components, optimizeComponents]
  );
  
  return <CanvasRenderer components={optimizedComponents} />;
};
```

## 5. DEPLOYMENT & CI/CD

### Pipeline Configuration (.github/workflows/deploy.yml)
```yaml
name: Deploy v2canvas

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
        run: pnpm test:ci
      
      - name: Build packages
        run: pnpm build:all

  deploy-staging:
    needs: test
    if: github.ref == 'refs/heads/staging'
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        run: |
          pnpm vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
        env:
          VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}

  deploy-production:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        run: |
          pnpm vercel --prod --token=${{ secrets.VERCEL_TOKEN }}
        env:
          VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
```

### Docker Configuration for Services
```dockerfile
# services/push-notification-service/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./

EXPOSE 3001
CMD ["node", "dist/index.js"]
```

### Environment-Specific Configuration
```typescript
// apps/v2canvas-app/src/config/environment.ts
export const environment = {
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isStaging: process.env.NODE_ENV === 'staging',
  
  api: {
    canvasParser: process.env.CANVAS_PARSER_URL || 'http://localhost:3003',
    pushService: process.env.PUSH_SERVICE_URL || 'http://localhost:3001',
    adminService: process.env.ADMIN_SERVICE_URL || 'http://localhost:3002'
  },
  
  features: {
    enableAnalytics: process.env.ENABLE_ANALYTICS === 'true',
    enableOfflineMode: process.env.ENABLE_OFFLINE === 'true',
    enablePerformanceMonitoring: process.env.ENABLE_PERF_MONITORING === 'true'
  },
  
  limits: {
    maxCanvasComponents: parseInt(process.env.MAX_CANVAS_COMPONENTS || '10000'),
    maxHistoryStates: parseInt(process.env.MAX_HISTORY_STATES || '100'),
    renderTimeout: parseInt(process.env.RENDER_TIMEOUT_MS || '100')
  }
};
```

## 6. PERFORMANCE OPTIMIZATION

### Canvas Rendering Optimization
```typescript
// apps/v2canvas-app/src/enduser/hooks/useCanvasPerformance.ts
import { useCallback, useRef } from 'react';
import { throttle, debounce } from 'lodash-es';

export const useCanvasPerformance = () => {
  const renderCount = useRef(0);
  const renderTimes = useRef<number[]>([]);
  
  const measureRender = useCallback((componentCount: number) => {
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      renderCount.current++;
      renderTimes.current.push(renderTime);
      
      // Keep only last 100 measurements
      if (renderTimes.current.length > 100) {
        renderTimes.current.shift();
      }
      
      // Log if render time exceeds threshold
      if (renderTime > 100) {
        console.warn(`Slow render detected: ${renderTime}ms for ${componentCount} components`);
      }
      
      return renderTime;
    };
  }, []);
  
  const getAverageRenderTime = useCallback(() => {
    if (renderTimes.current.length === 0) return 0;
    const sum = renderTimes.current.reduce((a, b) => a + b, 0);
    return sum / renderTimes.current.length;
  }, []);
  
  const throttledUpdate = useCallback(
    throttle((updateFn: () => void) => updateFn(), 16), // ~60fps
    []
  );
  
  const debouncedSave = useCallback(
    debounce((saveFn: () => void) => saveFn(), 1000),
    []
  );
  
  return {
    measureRender,
    getAverageRenderTime,
    throttledUpdate,
    debouncedSave,
    renderCount: renderCount.current
  };
};
```

## 7. TESTING STRATEGY

### Component Testing Example
```typescript
// apps/v2canvas-app/src/enduser/components/canvas/__tests__/CanvasRenderer.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { CanvasRenderer } from '../CanvasRenderer';
import { CanvasComponent } from '@v2canvas/canvas-parser';

describe('CanvasRenderer', () => {
  const mockComponents: CanvasComponent[] = [
    {
      id: 'test-1',
      type: 'button',
      props: { text: 'Click me' },
      styles: { color: 'blue' },
      interactions: [
        {
          trigger: 'onClick',
          binding: 'navigate',
          target: '/dashboard'
        }
      ]
    }
  ];
  
  it('renders components correctly', () => {
    render(<CanvasRenderer components={mockComponents} />);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });
  
  it('handles interactions', () => {
    const mockOnInteraction = jest.fn();
    render(
      <CanvasRenderer 
        components={mockComponents} 
        onInteraction={mockOnInteraction}
      />
    );
    
    fireEvent.click(screen.getByText('Click me'));
    expect(mockOnInteraction).toHaveBeenCalledWith(
      expect.objectContaining({
        trigger: 'onClick',
        binding: 'navigate'
      })
    );
  });
  
  it('optimizes re-renders with memo', () => {
    const { rerender } = render(
      <CanvasRenderer components={mockComponents} />
    );
    
    const firstRender = screen.getByText('Click me');
    
    // Re-render with same props
