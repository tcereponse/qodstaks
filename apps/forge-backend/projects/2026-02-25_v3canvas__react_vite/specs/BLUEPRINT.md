# BLUEPRINT - v3canvas (Standard Nuclear 2.0)

## 1. VISION & STRATEGIC POSITIONING

**Project Identity**: v3canvas is an elite frontend engineering system that transforms JSON Canvas UI definitions into production-ready React applications with pixel-perfect fidelity. It bridges the gap between visual design tools and functional code implementation.

**Competitive Edge**:
- **Zero-Translation Design**: Direct 1:1 mapping from Canvas JSON to React components
- **Enterprise-Grade Interactions**: Full implementation of complex interaction patterns (navigation, state updates, API calls)
- **Nuclear Architecture**: Pentagon 2.0 structure ensures scalability from prototype to enterprise deployment
- **Design System First**: Built on shadcn/ui with strict Tailwind CSS adherence

## 2. CORE TECHNICAL OBJECTIVES

### Functional Requirements:
1. **Canvas JSON Parser**: Convert Canvas UI definitions to React components
2. **Interaction Engine**: Implement all triggers (onClick, onMount) and bindings (navigate, updateStore, openUrl)
3. **Pixel-Perfect Rendering**: Absolute fidelity to Canvas styles (positions, gradients, effects)
4. **Component Library Integration**: Full shadcn/ui component system
5. **User-Confirmed Features**: Stripe, Push Notifications, Realtime, Admin UI

### Non-Functional Requirements:
- **Latency**: <100ms for component rendering
- **Scalability**: Support 10,000+ concurrent Canvas definitions
- **Memory Hygiene**: <5MB memory footprint per Canvas instance
- **Cross-Platform**: Web-first with mobile-responsive design

## 3. PENTAGON ARCHITECTURE 2.0

### Level 1: Gateway (UI/API)
```
src/gateway/
├── canvas-parser/           # JSON Canvas → React AST
├── api-client/             # External service integrations
├── router/                 # React Router + interaction navigation
└── error-boundary/         # Graceful error handling
```

### Level 2: Transmission (Events/Sockets)
```
src/transmission/
├── event-bus/              # Pub/Sub for component interactions
├── websocket-manager/      # Realtime updates (Socket.io)
├── notification-service/   # Push notification handlers
└── stripe-webhook/         # Payment event processing
```

### Level 3: Substation (Business Logic)
```
src/substation/
├── interaction-engine/     # Trigger/binding execution
├── state-manager/          # Global + local state (Zustand)
├── validation-service/     # Canvas JSON validation
└── feature-flags/          # Conditional feature enabling
```

### Level 4: Microgrid (Data/Persistence)
```
src/microgrid/
├── canvas-store/           # Canvas definitions persistence
├── user-preferences/       # UI customization storage
├── session-manager/        # User session handling
└── cache-layer/            # Performance optimization
```

### Level 5: EndUser (Frontend State)
```
src/enduser/
├── components/             # Generated + custom components
├── hooks/                 # React hooks for Canvas interactions
├── contexts/              # React contexts for state sharing
└── pages/                 # Application routes/pages
```

## 4. NUCLEAR DOCUMENTATION PILLARS

### `.tiger/LLMDOC/INTERFACE_CONTRACTS.md`
```typescript
// Canvas Component Interface
interface CanvasComponent {
  type: string;
  props: Record<string, any>;
  styles: CSSProperties;
  interactions?: Array<{
    trigger: 'onClick' | 'onMount' | 'onHover' | 'onSubmit';
    binding: 'navigate' | 'updateStore' | 'showNotification' | 'openUrl' | 'callApi';
    target: string;
    payload?: any;
  }>;
}

// API Response Contracts
interface CanvasParseResponse {
  success: boolean;
  components: ReactElement[];
  warnings: string[];
  metadata: {
    renderTime: number;
    componentCount: number;
    interactionCount: number;
  };
}
```

### `.tiger/LLMDOC/DATA_SCHEMA.md`
```sql
-- Canvas Definitions
CREATE TABLE canvas_definitions (
  id UUID PRIMARY KEY,
  json_data JSONB NOT NULL,
  version INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  metadata JSONB
);

-- User Interactions Log
CREATE TABLE interaction_logs (
  id UUID PRIMARY KEY,
  canvas_id UUID REFERENCES canvas_definitions(id),
  user_id UUID,
  trigger_type VARCHAR(50),
  binding_type VARCHAR(50),
  target VARCHAR(500),
  timestamp TIMESTAMP DEFAULT NOW(),
  success BOOLEAN
);

-- Stripe Transactions
CREATE TABLE stripe_transactions (
  id UUID PRIMARY KEY,
  payment_intent_id VARCHAR(100),
  amount INTEGER,
  currency VARCHAR(3),
  status VARCHAR(20),
  canvas_id UUID,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### `.tiger/LLMDOC/UI_ATOMIC_CATALOG.md`
```
Design Tokens:
- Colors: #0f172a (background), #e2e8f0 (text), rgba(255,255,255,0.1) (glass)
- Typography: 16px regular, 14px small
- Spacing: 8px base unit, 128px large padding
- Effects: backdrop-filter: blur(10px), linear-gradient(135deg, rgba(255,255,255,0.1), #0f172a)

Component Mapping:
- Canvas Button → shadcn/ui Button + custom styles
- Position absolute → React portal + positioning context
- Gradient backgrounds → Tailwind CSS gradient utilities
```

### `.tiger/LLMDOC/DECISION_LOG.md`
```
Decision 001: Selected shadcn/ui over MUI
- Rationale: Better Tailwind integration, more customizable, closer to design system requirements
- Trade-off: Larger initial setup, but better long-term maintainability

Decision 002: Zustand over Redux
- Rationale: Simpler API, better TypeScript support, smaller bundle size
- Trade-off: Less middleware ecosystem

Decision 003: Socket.io over WebSocket native
- Rationale: Built-in reconnection, rooms, fallback to HTTP long-polling
- Trade-off: Additional 45KB bundle size
```

### `.tiger/LLMDOC/VALIDATION_CHECKLIST.md`
```
✅ All Canvas JSON properties mapped to React props
✅ All interactions have corresponding event handlers
✅ Styles match Canvas definitions within 1px tolerance
✅ Gradient backgrounds render identically
✅ Backdrop-filter effects work in supported browsers
✅ Position absolute elements maintain z-index hierarchy
✅ All user-confirmed features implemented
✅ No console errors in development mode
✅ Bundle size < 200KB gzipped
```

## 5. DATA MODELS

### Canvas Definition Model
```typescript
interface CanvasDefinition {
  id: string;
  name: string;
  components: CanvasComponent[];
  styles: {
    viewportWidth: number;
    viewportHeight: number;
    backgroundColor: string;
    backgroundImage?: string;
  };
  interactions: CanvasInteraction[];
  metadata: {
    version: string;
    createdAt: Date;
    lastModified: Date;
    author: string;
  };
}

interface CanvasInteraction {
  id: string;
  sourceComponentId: string;
  trigger: InteractionTrigger;
  action: InteractionAction;
  conditions?: InteractionCondition[];
}

type InteractionTrigger = 
  | 'click'
  | 'hover'
  | 'focus'
  | 'mount'
  | 'unmount'
  | 'formSubmit'
  | 'timer';

type InteractionAction = 
  | { type: 'navigate'; path: string }
  | { type: 'updateState'; key: string; value: any }
  | { type: 'openUrl'; url: string }
  | { type: 'showModal'; modalId: string }
  | { type: 'apiCall'; endpoint: string; method: string }
  | { type: 'stripeCheckout'; priceId: string };
```

### User Session Model
```typescript
interface UserSession {
  id: string;
  email: string;
  name: string;
  preferences: {
    theme: 'light' | 'dark' | 'system';
    notifications: {
      push: boolean;
      email: boolean;
      sound: boolean;
    };
    canvasDefaults: {
      autoSave: boolean;
      gridSnap: boolean;
      showHelpers: boolean;
    };
  };
  subscription?: {
    plan: 'free' | 'pro' | 'enterprise';
    status: 'active' | 'canceled' | 'past_due';
    currentPeriodEnd: Date;
    stripeCustomerId: string;
  };
}
```

## 6. TECH STACK SELECTION

### Decision Matrix:
| Stack Option | Canvas Fidelity | Interaction Support | Bundle Size | Learning Curve | Score |
|--------------|----------------|---------------------|-------------|----------------|-------|
| React (Vite) | 9/10 | 10/10 | 8/10 | 7/10 | **34/40** |
| Next.js | 8/10 | 9/10 | 7/10 | 8/10 | 32/40 |
| T3 Stack | 7/10 | 8/10 | 6/10 | 6/10 | 27/40 |

**Selected Stack**: React (Vite) - `react-vite`

**Justification**:
1. **Optimal for Canvas Rendering**: Vite's fast HMR enables real-time Canvas preview
2. **Interaction Flexibility**: Pure React allows custom interaction engine without framework constraints
3. **Bundle Optimization**: Vite's tree-shaking crucial for dynamic component loading
4. **Development Experience**: Instant feedback loop for design fidelity validation

### Core Dependencies:
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0",
    "lucide-react": "^0.309.0",
    "@radix-ui/react-slot": "^1.0.0",
    "zustand": "^4.4.0",
    "react-router-dom": "^6.20.0",
    "socket.io-client": "^4.7.0",
    "@stripe/stripe-js": "^2.1.0",
    "web-push": "^3.6.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.0.0",
    "tailwindcss": "^3.3.0",
    "autoprefixer": "^10.4.0",
    "typescript": "^5.2.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0"
  }
}
```

## 7. IMPLEMENTATION BLUEPRINT

### File Structure:
```
src/
├── App.tsx
├── main.tsx
├── index.css
├── vite-env.d.ts
├── gateway/
│   ├── canvas-parser/
│   │   ├── CanvasParser.ts
│   │   ├── StyleMapper.ts
│   │   └── InteractionMapper.ts
│   ├── api-client/
│   │   ├── stripe/
│   │   │   ├── StripeProvider.tsx
│   │   │   ├── checkout.ts
│   │   │   └── webhooks.ts
│   │   └── push-notifications/
│   │       ├── PushService.ts
│   │       └── NotificationHandler.tsx
│   └── router/
│       ├── AppRouter.tsx
│       └── interaction-navigation.ts
├── transmission/
│   ├── event-bus/
│   │   ├── EventBus.ts
│   │   └── events.ts
│   ├── websocket-manager/
│   │   ├── SocketManager.ts
│   │   └── realtime-events.ts
│   └── notification-service/
│       ├── NotificationCenter.tsx
│       └── toast.ts
├── substation/
│   ├── interaction-engine/
│   │   ├── InteractionEngine.ts
│   │   ├── triggers/
│   │   └── bindings/
│   ├── state-manager/
│   │   ├── store/
│   │   │   ├── canvasStore.ts
│   │   │   ├── userStore.ts
│   │   │   └── notificationStore.ts
│   │   └── providers/
│   │       └── StoreProvider.tsx
│   └── validation-service/
│       ├── CanvasValidator.ts
│       └── schema.ts
├── microgrid/
│   ├── canvas-store/
│   │   ├── CanvasRepository.ts
│   │   └── localStorage.ts
│   ├── user-preferences/
│   │   └── PreferencesManager.ts
│   └── cache-layer/
│       └── CanvasCache.ts
├── enduser/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   └── ... (shadcn components)
│   │   ├── canvas/
│   │   │   ├── CanvasRenderer.tsx
│   │   │   ├── CanvasComponent.tsx
│   │   │   └── GlassButton.tsx
│   │   └── admin/
│   │       ├── AdminDashboard.tsx
│   │       ├── UserManager.tsx
│   │       └── AnalyticsPanel.tsx
│   ├── hooks/
│   │   ├── useCanvas.ts
│   │   ├── useInteraction.ts
│   │   └── useRealtime.ts
│   ├── contexts/
│   │   ├── CanvasContext.tsx
│   │   └── InteractionContext.tsx
│   └── pages/
│       ├── HomePage.tsx
│       ├── CanvasEditor.tsx
│       ├── AdminPage.tsx
│       └── BillingPage.tsx
└── types/
    ├── canvas.ts
    ├── interactions.ts
    └── api.ts
```

### Key Implementation Files:

**`src/enduser/components/canvas/GlassButton.tsx`**:
```tsx
import React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useInteraction } from '@/hooks/useInteraction';

interface GlassButtonProps {
  children: React.ReactNode;
  styles: {
    backgroundColor: string;
    color: string;
    fontSize: string;
    fontWeight: string;
    textAlign: string;
    padding: string;
    margin: string;
    borderRadius: string;
    width: string;
    height: string;
    position: 'absolute' | 'relative' | 'fixed';
    top: string;
    left: string;
    zIndex: number;
    opacity: number;
    boxShadow: string;
    backdropFilter: string;
    background: string;
  };
  interactions?: Array<{
    trigger: string;
    binding: string;
    target: string;
  }>;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  children,
  styles,
  interactions = []
}) => {
  const { executeInteraction } = useInteraction();

  const handleClick = () => {
    const clickInteraction = interactions.find(i => i.trigger === 'onClick');
    if (clickInteraction) {
      executeInteraction(clickInteraction.binding, clickInteraction.target);
    }
  };

  const style = {
    backgroundColor: styles.backgroundColor,
    color: styles.color,
    fontSize: styles.fontSize,
    fontWeight: styles.fontWeight,
    textAlign: styles.textAlign as any,
    padding: styles.padding,
    margin: styles.margin,
    borderRadius: styles.borderRadius,
    width: styles.width,
    height: styles.height,
    position: styles.position,
    top: styles.top,
    left: styles.left,
    zIndex: styles.zIndex,
    opacity: styles.opacity,
    boxShadow: styles.boxShadow,
    backdropFilter: styles.backdropFilter,
    background: styles.background
  };

  return (
    <Button
      variant="ghost"
      className={cn(
        "glass-effect",
        styles.position === 'absolute' && "absolute",
        styles.position === 'fixed' && "fixed"
      )}
      style={style}
      onClick={handleClick}
    >
      {children}
    </Button>
  );
};
```

**`src/substation/interaction-engine/InteractionEngine.ts`**:
```typescript
import { navigate } from '@/gateway/router/interaction-navigation';
import { showNotification } from '@/transmission/notification-service/toast';
import { updateCanvasStore } from '@/substation/state-manager/store/canvasStore';
import { stripeCheckout } from '@/gateway/api-client/stripe/checkout';

export class InteractionEngine {
  static async execute(
    binding: string,
    target: string,
    payload?: any
  ): Promise<boolean> {
    try {
      switch (binding) {
        case 'navigate':
          navigate(target);
          return true;

        case 'updateStore':
          updateCanvasStore(target, payload);
          return true;

        case 'showNotification':
          showNotification(target, payload);
          return true;

        case 'openUrl':
          window.open(target, '_blank');
          return true;

        case 'stripeCheckout':
          await stripeCheckout(target);
          return true;

        case 'callApi':
          const response = await fetch(target, payload);
          return response.ok;

        default:
          console.warn(`Unknown binding: ${binding}`);
          return false;
      }
    } catch (error) {
      console.error(`Interaction failed: ${binding} -> ${target}`, error);
      return false;
    }
  }
}
```

**`src/transmission/websocket-manager/SocketManager.ts`**:
```typescript
import { io, Socket } from 'socket.io-client';

class SocketManager {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.socket = io(url, {
        transports: ['websocket', 'poll