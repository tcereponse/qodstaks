# DEV_GUIDE.md - v7canvas Implementation Guide

## 1. SETUP & INITIALIZATION

### Prerequisites
```bash
# Install Node.js 18+ and pnpm
curl -fsSL https://get.pnpm.io/install.sh | sh
pnpm env use --global 18

# Verify installation
node --version  # Should output v18.x or higher
pnpm --version  # Should output 8.x or higher
```

### Project Setup
```bash
# Clone and install dependencies
git clone <repository-url>
cd v7canvas
pnpm install

# Install development dependencies
pnpm add -D typescript @types/node @types/react @types/react-dom
pnpm add -D eslint prettier @typescript-eslint/parser @typescript-eslint/eslint-plugin

# Initialize TypeScript configuration
npx tsc --init --strict --jsx react-jsx --module esnext --target es2020
```

### Environment Configuration
```bash
# Create environment files
echo "NODE_ENV=development" > .env
echo "CANVAS_API_URL=http://localhost:3000/api" >> .env
echo "ASSET_PREFIX=/assets" >> .env
```

### Development Server
```json
// package.json scripts
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint src --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "format": "prettier --write \"src/**/*.{ts,tsx,css}\"",
    "type-check": "tsc --noEmit"
  }
}
```

## 2. CODE STANDARDS

### TypeScript Configuration
```typescript
// tsconfig.json - Strict Configuration
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "noImplicitAny": true,
    "noImplicitReturns": true,
    "noImplicitThis": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "alwaysStrict": true,
    "exactOptionalPropertyTypes": true,
    "noUncheckedIndexedAccess": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### Naming Conventions
```typescript
// File Naming
// ✅ Correct
CanvasRenderer.tsx
InteractionManager.ts
canvas-parser.util.ts
useCanvasState.ts

// ❌ Incorrect
canvasRenderer.tsx  // PascalCase for components
interaction_manager.ts  // snake_case not allowed
CanvasParserUtil.ts  // Redundant suffix

// Component Naming
interface CanvasComponentProps {}  // Props interface
type CanvasComponentType = 'Button' | 'Card';  // Type alias
const useCanvasState = () => {}  // Custom hook
const CANVAS_CONSTANTS = {}  // Constants
```

### Import Order & Structure
```typescript
// ✅ Correct import order
// 1. External dependencies
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, Button } from '@nextui-org/react';

// 2. Internal modules
import { CanvasComponent } from '../types/canvas.types';
import { parseCanvasStyles } from '../utils/style-mapper';

// 3. Assets & styles
import './CanvasRenderer.css';
import logo from '../assets/logo.svg';

// 4. Type-only imports
import type { CanvasInteraction } from '../types/interaction.types';
```

### Component Standards
```typescript
// Functional Component with TypeScript
interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  elevation?: 'low' | 'medium' | 'high';
  onClick?: () => void;
}

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  elevation = 'medium',
  onClick,
}) => {
  const elevationClasses = {
    low: 'backdrop-blur-sm',
    medium: 'backdrop-blur-md',
    high: 'backdrop-blur-lg',
  };

  return (
    <motion.div
      className={`glass-card ${elevationClasses[elevation]} ${className}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
};

// Prop validation with default values
GlassCard.defaultProps = {
  elevation: 'medium',
  className: '',
};
```

## 3. ARCHITECTURE PATTERNS

### Pentagon Architecture Implementation

#### Level 1: Central (Gateway)
```typescript
// index.html - Application Entry
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <link rel="icon" type="image/svg+xml" href="/vite.svg" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>v7canvas | Premium Canvas Implementation</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>

// main.tsx - Application Bootstrap
import React from 'react';
import ReactDOM from 'react-dom/client';
import { NextUIProvider } from '@nextui-org/react';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './style.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <NextUIProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </NextUIProvider>
  </React.StrictMode>
);
```

#### Level 2: Transmission (Events/Sockets)
```typescript
// src/events/InteractionManager.ts
import { EventEmitter } from 'events';

export enum InteractionTrigger {
  CLICK = 'onClick',
  MOUNT = 'onMount',
  HOVER = 'onHover',
}

export enum InteractionBinding {
  OPEN_URL = 'openUrl',
  SHOW_MODAL = 'showModal',
  UPDATE_STATE = 'updateState',
  NAVIGATE = 'navigate',
}

export interface InteractionPayload {
  target: string;
  data?: Record<string, unknown>;
  metadata?: {
    timestamp: number;
    componentId: string;
  };
}

class InteractionManager extends EventEmitter {
  private static instance: InteractionManager;
  private handlers: Map<string, Function> = new Map();

  private constructor() {
    super();
    this.setMaxListeners(50);
  }

  static getInstance(): InteractionManager {
    if (!InteractionManager.instance) {
      InteractionManager.instance = new InteractionManager();
    }
    return InteractionManager.instance;
  }

  registerHandler(id: string, handler: Function): void {
    this.handlers.set(id, handler);
  }

  unregisterHandler(id: string): void {
    this.handlers.delete(id);
  }

  async triggerInteraction(
    trigger: InteractionTrigger,
    binding: InteractionBinding,
    payload: InteractionPayload
  ): Promise<void> {
    const event = `${trigger}:${binding}`;
    
    // Emit global event
    this.emit(event, payload);
    
    // Execute specific handler if registered
    const handler = this.handlers.get(payload.componentId);
    if (handler) {
      await handler(payload);
    }
    
    // Log interaction
    this.logInteraction(trigger, binding, payload);
  }

  private logInteraction(
    trigger: InteractionTrigger,
    binding: InteractionBinding,
    payload: InteractionPayload
  ): void {
    console.log(`[Interaction] ${trigger} -> ${binding}`, {
      target: payload.target,
      timestamp: Date.now(),
      componentId: payload.componentId,
    });
  }
}

export default InteractionManager.getInstance();
```

#### Level 3: Substation (Business Logic)
```typescript
// src/logic/CanvasParser.ts
import { CanvasComponent, CanvasStyle, CanvasInteraction } from '../types/canvas.types';

export class CanvasParser {
  private canvasData: Record<string, unknown>;

  constructor(canvasData: Record<string, unknown>) {
    this.canvasData = canvasData;
  }

  parseComponents(): CanvasComponent[] {
    const components = this.canvasData.components as CanvasComponent[];
    
    return components.map((component, index) => ({
      ...component,
      id: component.id || `component-${index}`,
      props: this.normalizeProps(component.props),
      styles: this.normalizeStyles(component.styles),
      interactions: this.normalizeInteractions(component.interactions),
    }));
  }

  private normalizeProps(props: Record<string, unknown>): Record<string, unknown> {
    return {
      ...props,
      children: props.children || '',
      className: this.generateClassName(props),
    };
  }

  private normalizeStyles(styles: CanvasStyle): CanvasStyle {
    return {
      ...styles,
      // Convert Canvas-specific styles to CSS-compatible
      backdropFilter: styles.backdropFilter || 'blur(10px)',
      background: styles.background || this.generateGlassEffect(styles),
      borderRadius: this.normalizeBorderRadius(styles.borderRadius),
    };
  }

  private normalizeInteractions(
    interactions?: CanvasInteraction[]
  ): CanvasInteraction[] {
    if (!interactions) return [];
    
    return interactions.map(interaction => ({
      ...interaction,
      binding: this.normalizeBinding(interaction.binding),
    }));
  }

  private generateGlassEffect(styles: CanvasStyle): string {
    const opacity = styles.opacity || 0.2;
    return `linear-gradient(135deg, rgba(255, 255, 255, ${opacity}) 0%, rgba(255, 255, 255, 0.1) 100%)`;
  }
}
```

#### Level 4: Microgrid (Data/Persistence)
```typescript
// src/data/CanvasStore.ts
import { CanvasComponent } from '../types/canvas.types';

interface CanvasStoreState {
  components: Map<string, CanvasComponent>;
  selectedComponent: string | null;
  interactionHistory: Array<{
    componentId: string;
    action: string;
    timestamp: number;
  }>;
}

class CanvasStore {
  private state: CanvasStoreState = {
    components: new Map(),
    selectedComponent: null,
    interactionHistory: [],
  };

  private subscribers: Set<(state: CanvasStoreState) => void> = new Set();

  setComponents(components: CanvasComponent[]): void {
    const componentMap = new Map(
      components.map(comp => [comp.id, comp])
    );
    
    this.state = {
      ...this.state,
      components: componentMap,
    };
    
    this.notifySubscribers();
  }

  getComponent(id: string): CanvasComponent | undefined {
    return this.state.components.get(id);
  }

  updateComponent(id: string, updates: Partial<CanvasComponent>): void {
    const component = this.state.components.get(id);
    if (!component) return;

    const updatedComponent = {
      ...component,
      ...updates,
    };

    this.state.components.set(id, updatedComponent);
    this.notifySubscribers();
  }

  logInteraction(componentId: string, action: string): void {
    this.state.interactionHistory.push({
      componentId,
      action,
      timestamp: Date.now(),
    });

    // Keep only last 100 interactions
    if (this.state.interactionHistory.length > 100) {
      this.state.interactionHistory.shift();
    }

    this.notifySubscribers();
  }

  subscribe(callback: (state: CanvasStoreState) => void): () => void {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  private notifySubscribers(): void {
    this.subscribers.forEach(callback => callback(this.state));
  }
}

export default new CanvasStore();
```

#### Level 5: EndUser (Frontend State)
```typescript
// src/components/CanvasRenderer.tsx
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CanvasComponent } from '../types/canvas.types';
import CanvasButton from './CanvasButton';
import GlassCard from './GlassCard';
import { useCanvasInteractions } from '../hooks/useCanvasInteractions';
import './CanvasRenderer.css';

interface CanvasRendererProps {
  canvasData: Record<string, unknown>;
  onInteraction?: (componentId: string, action: string) => void;
}

const CanvasRenderer: React.FC<CanvasRendererProps> = ({
  canvasData,
  onInteraction,
}) => {
  const [components, setComponents] = useState<CanvasComponent[]>([]);
  const { bindInteraction } = useCanvasInteractions(onInteraction);

  useEffect(() => {
    // Parse canvas data on mount
    const parser = new CanvasParser(canvasData);
    const parsedComponents = parser.parseComponents();
    setComponents(parsedComponents);
  }, [canvasData]);

  const renderComponent = (component: CanvasComponent) => {
    switch (component.type) {
      case 'Button':
        return (
          <CanvasButton
            key={component.id}
            {...component.props}
            style={component.styles}
            onClick={() => bindInteraction(component, 'onClick')}
          />
        );
      
      case 'Card':
        return (
          <GlassCard
            key={component.id}
            {...component.props}
            style={component.styles}
            elevation="medium"
          >
            {component.props.children}
          </GlassCard>
        );
      
      default:
        return (
          <motion.div
            key={component.id}
            style={component.styles}
            className="canvas-component"
          >
            {component.props.children}
          </motion.div>
        );
    }
  };

  return (
    <AnimatePresence>
      <div className="canvas-renderer">
        {components.map(renderComponent)}
      </div>
    </AnimatePresence>
  );
};

export default CanvasRenderer;
```

### Adding New Features

#### 1. Adding a New Component Type
```typescript
// 1. Define component type in types
// src/types/canvas.types.ts
export type CanvasComponentType = 
  | 'Button' 
  | 'Card' 
  | 'Input' 
  | 'Text'
  | 'Slider';  // New component type

// 2. Create component implementation
// src/components/CanvasSlider.tsx
import React from 'react';
import { Slider } from '@nextui-org/react';
import { CanvasComponentProps } from '../types/canvas.types';

const CanvasSlider: React.FC<CanvasComponentProps> = ({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  ...props
}) => {
  return (
    <Slider
      value={value}
      onChange={onChange}
      minValue={min}
      maxValue={max}
      step={step}
      {...props}
    />
  );
};

// 3. Update CanvasRenderer to handle new type
case 'Slider':
  return (
    <CanvasSlider
      key={component.id}
      {...component.props}
      style={component.styles}
    />
  );
```

#### 2. Adding a New Service
```typescript
// 1. Create service in appropriate Pentagon level
// src/services/AnalyticsService.ts (Level 2: Transmission)
import { InteractionPayload } from '../events/InteractionManager';

export class AnalyticsService {
  private endpoint: string;
  private sessionId: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
    this.sessionId = this.generateSessionId();
  }

  trackInteraction(payload: InteractionPayload): void {
    const data = {
      sessionId: this.sessionId,
      componentId: payload.componentId,
      action: payload.target,
      timestamp: Date.now(),
      userAgent: navigator.userAgent,
    };

    // Send to analytics endpoint
    fetch(`${this.endpoint}/interactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).catch(console.error);
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// 2. Integrate with InteractionManager
// src/events/InteractionManager.ts
import { AnalyticsService } from '../services/AnalyticsService';

class InteractionManager extends EventEmitter {
  private analytics: AnalyticsService;

  constructor() {
    super();
    this.analytics = new AnalyticsService(process.env.ANALYTICS_ENDPOINT!);
  }

  async triggerInteraction(...args): Promise<void> {
    // ... existing code
    this.analytics.trackInteraction(payload);
  }
}
```

## 4. SKILLS USAGE

### Creating Custom Hooks
```typescript
// src/hooks/useCanvasInteractions.ts
import { useEffect, useCallback } from 'react';
import { CanvasComponent } from '../types/canvas.types';
import interactionManager from '../events/InteractionManager';

export const useCanvasInteractions = (
  onInteraction?: (componentId: string, action: string) => void
) => {
  const bindInteraction = useCallback(
    (component: CanvasComponent, trigger: string) => {
      if (!component.interactions) return;

      const interaction = component.interactions.find(
        i => i.trigger === trigger
      );

      if (interaction) {
        // Execute interaction
        interactionManager.triggerInteraction(
          trigger,
          interaction.binding,
          {
            target: interaction.target,
            componentId: component.id,
            data: interaction.payload,
          }
        );

        // Call callback if provided
        onInteraction?.(component.id, interaction.binding);
      }
    },
    [onInteraction]
  );

  // Register global interaction handlers
  useEffect(() => {
    const handleModalOpen