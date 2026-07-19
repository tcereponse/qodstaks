# LLMDOC - Technical Context & Development Standards

## 1. PROJECT IDENTITY & STRATEGIC CONTEXT

**Project:** LUXE Store E-commerce Platform (Standard Nuclear 2.0)
**Date:** 2026-03-01
**Stack:** React + Vite
**Architecture:** Pentagon 2.0 (5-Level Scalable Architecture)

**Strategic Positioning:** This project transforms Canvas JSON designs into a production-grade, multi-tenant e-commerce platform with real-time capabilities. The competitive advantage lies in the zero-latency canvas-to-code pipeline that maintains pixel-perfect fidelity while delivering enterprise-grade commerce functionality.

## 2. ARCHITECTURAL MANDATES

### 2.1 Pentagon Architecture Compliance
All code must be organized according to the 5-level Pentagon structure:

```
src/
├── Level1_CentralController/     # Gateway, Auth, Rate Limiting
├── Level2_TransmissionNetwork/   # WebSockets, Events, Notifications
├── Level3_Substation/            # Business Logic, AI Services
├── Level4_IndustrialSupply/      # Data Access, Caching, Storage
└── Level5_EndUser/               # Frontend UI, State Management
```

**Critical Rules:**
- Level 1 cannot import from Level 3-5 (downward dependency only)
- Level 5 cannot contain business logic (UI only)
- Cross-level communication must use defined interfaces
- Each level must have clear type definitions in its own `types/` directory

### 2.2 Canvas-First Development Protocol
All UI components must implement the CanvasAutoStyler pattern:

```typescript
// MANDATORY: Every Canvas component must include
interface CanvasComponentProps {
  canvasSpec: CanvasComponent;
  interactionBindings?: InteractionMap;
  styleOverrides?: CSSProperties;
}

// Example implementation
const CanvasCard: React.FC<CanvasComponentProps> = ({ 
  canvasSpec, 
  interactionBindings,
  styleOverrides 
}) => {
  // 1. Apply pixel-perfect styles from canvasSpec
  // 2. Bind interactions from interactionBindings
  // 3. Merge with styleOverrides
  // 4. Implement fallback for missing canvas properties
}
```

## 3. OPERATIONAL RULES

### 3.1 Zero-TODO Policy
- All code must be production-ready
- No `// TODO:` comments allowed
- Unimplemented features must be stubbed with proper error handling
- All imports must resolve to actual files

### 3.2 Error Handling Standards
**Frontend Errors:**
```typescript
// Use error boundaries for React components
class CanvasErrorBoundary extends React.Component {
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log to error tracking service
    // Show user-friendly fallback UI
    // Preserve canvas state for recovery
  }
}

// API Error handling
const handleApiError = (error: ApiError) => {
  switch (error.code) {
    case 'NETWORK_ERROR':
      return showNetworkErrorToast();
    case 'VALIDATION_ERROR':
      return showValidationErrors(error.details);
    case 'AUTH_ERROR':
      return redirectToLogin();
    default:
      return showGenericError(error.message);
  }
};
```

**Backend Errors:**
```typescript
// Structured error responses
interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, any>;
    requestId: string;
    timestamp: string;
  };
  meta: {
    version: string;
    documentation: string;
  };
}

// Error middleware
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  const errorId = generateErrorId();
  logError(errorId, err, req);
  
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
      requestId: errorId,
      timestamp: new Date().toISOString()
    }
  });
});
```

### 3.3 Performance Requirements
- **UI Interactions:** < 100ms response time
- **API Responses:** < 200ms for 95th percentile
- **Bundle Size:** < 500KB initial load (gzipped)
- **Memory Usage:** < 50MB baseline
- **Canvas Rendering:** < 16ms per frame (60fps)

## 4. NEXUS PROTOCOL - SOP MANAGEMENT

### 4.1 `/SOP/solutions_fournies`
**Canvas Rendering Solution:**
```typescript
// Solution: CanvasAutoStyler Component
// Problem: Need pixel-perfect Canvas-to-React rendering
// Implementation: 
const CanvasAutoStyler: React.FC<CanvasAutoStylerProps> = ({ spec }) => {
  const styles = useMemo(() => {
    return {
      position: 'absolute' as const,
      left: `${spec.x}px`,
      top: `${spec.y}px`,
      width: `${spec.width}px`,
      height: `${spec.height}px`,
      zIndex: spec.zIndex || 1,
      ...spec.styles,
      boxSizing: 'border-box' as const
    };
  }, [spec]);

  const interactions = useMemo(() => {
    return spec.interactions?.reduce((acc, interaction) => {
      acc[interaction.trigger] = createInteractionHandler(interaction);
      return acc;
    }, {} as InteractionHandlers);
  }, [spec.interactions]);

  return <div style={styles} {...interactions}>{spec.children}</div>;
};
```

**Real-time Inventory Solution:**
```typescript
// Solution: WebSocket Sync Engine with Optimistic UI
// Problem: Need real-time inventory updates without page refresh
// Implementation:
const useInventorySync = (productId: string) => {
  const [stock, setStock] = useState(0);
  const ws = useWebSocket();
  
  useEffect(() => {
    const unsubscribe = ws.subscribe(`inventory:${productId}`, (update) => {
      // Apply CRDT merge for consistency
      setStock(update.stock);
      
      // Show notification if stock is low
      if (update.stock < 10) {
        showLowStockNotification(productId, update.stock);
      }
    });
    
    return unsubscribe;
  }, [productId, ws]);
  
  return stock;
};
```

### 4.2 `/SOP/erreurs_rencontrees`
**Error: Canvas Interaction Binding Failures**
- **Symptoms:** Click events not firing, navigation broken
- **Root Cause:** Missing interaction mapping in CanvasRenderer
- **Solution:** Implement InteractionMapper service with fallbacks
- **Prevention:** Unit tests for all interaction types

**Error: Memory Leak in Real-time Connections**
- **Symptoms:** Browser memory grows over time, performance degrades
- **Root Cause:** WebSocket connections not properly cleaned up
- **Solution:** Implement connection lifecycle management
- **Prevention:** Memory profiling in development mode

## 5. SKILLS INTEGRATION

### 5.1 Required Skills (Reference `.tiger/SKILLS_MAP.md`)
- **Canvas Rendering:** Pixel-perfect CSS mapping, interaction binding
- **Real-time Systems:** WebSocket management, CRDT synchronization
- **E-commerce:** Shopping cart logic, payment processing, inventory management
- **Performance Optimization:** Bundle splitting, lazy loading, memoization
- **Error Handling:** Structured errors, recovery strategies, monitoring

### 5.2 Skill Implementation Examples
```typescript
// Canvas Rendering Skill
export class CanvasRenderer {
  private static instance: CanvasRenderer;
  
  static getInstance(): CanvasRenderer {
    if (!CanvasRenderer.instance) {
      CanvasRenderer.instance = new CanvasRenderer();
    }
    return CanvasRenderer.instance;
  }
  
  renderComponent(spec: CanvasSpec): React.ReactElement {
    // Implement canvas-to-React conversion
    // Handle all component types defined in Canvas JSON
    // Apply styles with pixel-perfect accuracy
    // Bind interactions to appropriate handlers
  }
}

// Real-time Skill
export class WebSocketManager {
  private connections: Map<string, WebSocket> = new Map();
  
  subscribe(channel: string, handler: (data: any) => void): () => void {
    // Establish WebSocket connection
    // Handle reconnection logic
    // Clean up on unsubscribe
  }
}
```

## 6. PROJECT MEMORY & DECISION LOG

### 6.1 Key Architectural Decisions (Reference `.tiger/PULSE.md`)
1. **Canvas JSON Schema:** Adopted extended Canvas spec with interaction bindings
2. **State Management:** Chose Zustand over Redux for simplicity and performance
3. **Real-time Protocol:** Selected Socket.IO for bidirectional communication
4. **Payment Processor:** Integrated Stripe for global payment support
5. **File Storage:** Used Cloudflare R2 for cost-effective media storage

### 6.2 Performance Optimizations Implemented
- **Code Splitting:** Route-based lazy loading
- **Image Optimization:** WebP format with lazy loading
- **Cache Strategy:** Service Worker for offline PWA support
- **Bundle Analysis:** Regular size monitoring with source-map-explorer

## 7. COORDINATE & RENDERING PROTOCOLS

### 7.1 Environment-Based Configuration
```typescript
// Environment detection
const getEnvironmentConfig = () => {
  if (import.meta.env.PROD) {
    return {
      apiUrl: 'https://api.luxe-store.com',
      wsUrl: 'wss://ws.luxe-store.com',
      enableAnalytics: true,
      logLevel: 'error'
    };
  }
  
  return {
    apiUrl: 'http://localhost:3000',
    wsUrl: 'ws://localhost:3001',
    enableAnalytics: false,
    logLevel: 'debug'
  };
};

// Canvas rendering based on environment
const renderCanvas = (spec: CanvasSpec) => {
  const env = getEnvironmentConfig();
  
  if (env.logLevel === 'debug') {
    console.log('[CanvasRender] Rendering:', spec);
  }
  
  // Development: Show bounding boxes
  if (!import.meta.env.PROD) {
    spec.styles = {
      ...spec.styles,
      outline: '1px dashed #ccc'
    };
  }
  
  return CanvasRenderer.getInstance().renderComponent(spec);
};
```

### 7.2 Responsive Design Strategy
```typescript
// Canvas responsive adaptation
const adaptCanvasForViewport = (
  canvasSpec: CanvasSpec,
  viewport: { width: number; height: number }
): CanvasSpec => {
  const breakpoints = {
    mobile: 640,
    tablet: 1024,
    desktop: 1280
  };
  
  let adaptedSpec = { ...canvasSpec };
  
  if (viewport.width < breakpoints.mobile) {
    // Mobile adaptations
    adaptedSpec.styles = {
      ...adaptedSpec.styles,
      fontSize: '14px',
      padding: '8px'
    };
    
    // Stack vertically if needed
    if (canvasSpec.layout === 'row') {
      adaptedSpec.layout = 'column';
    }
  }
  
  return adaptedSpec;
};
```

## 8. DEVELOPMENT WORKFLOW

### 8.1 Git Commit Standards
```
feat: Add CanvasAutoStyler component
fix: Resolve memory leak in WebSocket connections
docs: Update LLMDOC with new protocols
style: Format code with prettier
refactor: Optimize canvas rendering performance
test: Add unit tests for InteractionMapper
chore: Update dependencies
```

### 8.2 Code Review Checklist
- [ ] Pentagon architecture compliance
- [ ] Canvas rendering fidelity
- [ ] Error handling implemented
- [ ] Performance considerations
- [ ] TypeScript strict mode compliance
- [ ] Test coverage adequate
- [ ] Documentation updated

## 9. SECURITY PROTOCOLS

### 9.1 Authentication & Authorization
```typescript
// JWT validation middleware
const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    throw new AuthError('No authentication token provided');
  }
  
  try {
    const payload = await verifyJWT(token);
    req.user = payload;
    next();
  } catch (error) {
    throw new AuthError('Invalid authentication token');
  }
};

// Role-based access control
const requireRole = (role: UserRole) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user?.roles?.includes(role)) {
      throw new ForbiddenError('Insufficient permissions');
    }
    next();
  };
};
```

### 9.2 Data Validation
```typescript
// Zod schema validation
const productSchema = z.object({
  name: z.string().min(1).max(255),
  price: z.number().positive(),
  sku: z.string().optional(),
  stock: z.number().int().min(0),
  images: z.array(z.string().url()).max(10)
});

const validateProduct = (data: unknown) => {
  try {
    return productSchema.parse(data);
  } catch (error) {
    throw new ValidationError('Invalid product data', error.errors);
  }
};
```

## 10. MONITORING & OBSERVABILITY

### 10.1 Key Metrics to Track
- **Canvas Render Time:** Time to render canvas components
- **API Response Time:** P95 latency for all endpoints
- **WebSocket Connectivity:** Connection success rate
- **Error Rate:** Percentage of failed requests
- **User Engagement:** Session duration, conversion rate

### 10.2 Logging Standards
```typescript
// Structured logging
const logger = {
  info: (message: string, meta?: Record<string, any>) => {
    console.log(JSON.stringify({
      level: 'info',
      message,
      timestamp: new Date().toISOString(),
      ...meta
    }));
  },
  
  error: (error: Error, meta?: Record<string, any>) => {
    console.error(JSON.stringify({
      level: 'error',
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      ...meta
    }));
  }
};
```

---

**Document Status:** Active  
**Last Updated:** 2026-03-01  
**Next Review:** 2026-04-01  
**Compliance:** Pentagon 2.0 Architecture ✓ Canvas-First Development ✓ Zero-TODO Policy ✓