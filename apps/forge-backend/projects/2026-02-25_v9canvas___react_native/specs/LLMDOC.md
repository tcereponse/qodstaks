# LLMDOC - Technical Context & Development Standards
**Project:** v9canvas_ | **Stack:** React Native Monorepo | **Date:** 2026-02-25
**Author:** Lead AI Engineer | **Status:** Active Development

---

## 1. ARCHITECTURAL MANDATES & COMPLIANCE

### 1.1 Pentagon Architecture 2.0 Implementation
The system strictly follows the 5-level scalability model with clear separation of concerns:

```typescript
// Pentagon Level Mapping to Canonical Structure
const ARCHITECTURE_MAP = {
  LEVEL_1_CENTRAL_CONTROLLER: {
    services: ['gateway'],
    packages: ['shared'],
    responsibilities: ['Auth', 'Routing', 'Rate Limiting', 'Monitoring']
  },
  LEVEL_2_TRANSMISSION_NETWORK: {
    services: ['realtime', 'notification'],
    packages: ['interaction-engine'],
    responsibilities: ['WebSockets', 'Event Bus', 'Push Notifications']
  },
  LEVEL_3_SUBSTATION: {
    services: ['canvas-processor', 'payment', 'media'],
    packages: ['canvas-parser'],
    responsibilities: ['Business Logic', 'Workflow Orchestration', 'Service Coordination']
  },
  LEVEL_4_MICROGRID: {
    services: [], // Embedded in services
    packages: ['shared'],
    responsibilities: ['Data Persistence', 'Caching', 'File Storage']
  },
  LEVEL_5_ENDUSER: {
    apps: ['web', 'mobile', 'admin'],
    packages: ['ui', 'sdk'],
    responsibilities: ['UI Components', 'State Management', 'User Interactions']
  }
} as const;
```

### 1.2 Clean Architecture Boundaries
```
apps/
├── web/                    # Level 5: React Web App
├── mobile/                 # Level 5: React Native App
└── admin/                  # Level 5: Admin Dashboard

packages/
├── ui/                     # Level 5: Shared UI Components
├── shared/                 # Levels 1-4: Shared Types & Utilities
├── canvas-parser/          # Level 3: Canvas Processing Logic
├── interaction-engine/     # Level 2: Event & Interaction Mapping
└── sdk/                    # Level 5: Third-party Integration SDK

services/
├── gateway/                # Level 1: API Gateway & Auth
├── realtime/               # Level 2: WebSocket Server
├── canvas-processor/       # Level 3: Canvas Transformation Service
├── payment/                # Level 3: Payment Processing
├── media/                  # Level 3: Media Processing
└── notification/           # Level 2: Notification Service
```

## 2. CORE TECHNICAL IMPLEMENTATION

### 2.1 Canvas Auto-Styler & Renderer (MANDATORY IMPLEMENTATION)

```typescript
// packages/canvas-parser/src/CanvasAutoStyler.ts
import { StyleSheet, Dimensions } from 'react-native';

/**
 * Converts Canvas JSON styles to React Native styles with pixel-perfect fidelity
 * Implements absolute positioning, backdrop filters, and automated interaction bindings
 */
export class CanvasAutoStyler {
  private static instance: CanvasAutoStyler;
  
  private constructor() {}
  
  public static getInstance(): CanvasAutoStyler {
    if (!CanvasAutoStyler.instance) {
      CanvasAutoStyler.instance = new CanvasAutoStyler();
    }
    return CanvasAutoStyler.instance;
  }
  
  /**
   * Convert canvas styles to React Native StyleSheet
   */
  public createStyles(canvasStyles: CanvasStyleSpec): Record<string, any> {
    return StyleSheet.create({
      container: {
        position: 'absolute' as const,
        left: canvasStyles.x || 0,
        top: canvasStyles.y || 0,
        width: canvasStyles.width,
        height: canvasStyles.height,
        zIndex: canvasStyles.zIndex || 0,
        ...this.processEffects(canvasStyles.effects),
        ...this.processBorders(canvasStyles.borders),
        ...this.processShadows(canvasStyles.shadows),
      },
      // Additional style mappings...
    });
  }
  
  /**
   * Bind canvas interactions to React Native handlers
   */
  public bindInteractions(
    interactions: CanvasInteraction[],
    componentRef: React.RefObject<any>
  ): Record<string, () => void> {
    const handlers: Record<string, () => void> = {};
    
    interactions.forEach(interaction => {
      switch (interaction.type) {
        case 'openUrl':
          handlers.onPress = () => this.handleOpenUrl(interaction.target);
          break;
        case 'navigate':
          handlers.onPress = () => this.handleNavigation(interaction.target);
          break;
        case 'submit':
          handlers.onSubmit = () => this.handleFormSubmit(interaction.target);
          break;
        // Additional interaction types...
      }
    });
    
    return handlers;
  }
  
  private handleOpenUrl(url: string): void {
    // Implement platform-specific URL opening
    if (window && window.open) {
      window.open(url, '_blank');
    } else {
      // React Native implementation
      Linking.openURL(url).catch(err => 
        console.error('Failed to open URL:', err)
      );
    }
  }
  
  private processEffects(effects?: CanvasEffects): Record<string, any> {
    if (!effects) return {};
    
    return {
      opacity: effects.opacity,
      backgroundColor: effects.background,
      backdropFilter: effects.backdropBlur ? `blur(${effects.backdropBlur}px)` : undefined,
      // Additional effect processing...
    };
  }
}

// Type definitions for Canvas specifications
interface CanvasStyleSpec {
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex?: number;
  effects?: CanvasEffects;
  borders?: CanvasBorders;
  shadows?: CanvasShadows;
}

interface CanvasInteraction {
  type: 'openUrl' | 'navigate' | 'submit' | 'custom';
  target: string;
  conditions?: Record<string, any>;
}
```

### 2.2 Pentagon Level 1: Central Controller Implementation

```typescript
// services/gateway/src/AuthGateway.ts
import { Clerk } from '@clerk/backend';
import { RateLimiterMemory } from 'rate-limiter-flexible';

/**
 * Singleton Authentication Gateway implementing Strategy pattern
 * Handles multi-tenant authentication and authorization
 */
export class AuthGateway {
  private static instance: AuthGateway;
  private clerk: Clerk;
  private rateLimiter: RateLimiterMemory;
  
  private constructor() {
    this.clerk = new Clerk({
      secretKey: process.env.CLERK_SECRET_KEY!,
    });
    
    this.rateLimiter = new RateLimiterMemory({
      points: 100, // 100 requests
      duration: 60, // per 60 seconds
    });
  }
  
  public static getInstance(): AuthGateway {
    if (!AuthGateway.instance) {
      AuthGateway.instance = new AuthGateway();
    }
    return AuthGateway.instance;
  }
  
  /**
   * Authenticate request with rate limiting
   */
  public async authenticateRequest(
    request: Request,
    tenantId?: string
  ): Promise<AuthResult> {
    try {
      // Rate limiting check
      await this.rateLimiter.consume(request.ip);
      
      // Clerk authentication
      const session = await this.clerk.sessions.verify(
        request.headers.get('authorization') || ''
      );
      
      if (!session) {
        throw new AuthenticationError('Invalid session');
      }
      
      // Multi-tenant isolation
      if (tenantId) {
        await this.validateTenantAccess(session.userId, tenantId);
      }
      
      return {
        userId: session.userId,
        tenantId: tenantId || this.extractTenantId(session),
        permissions: await this.getUserPermissions(session.userId),
      };
    } catch (error) {
      if (error instanceof Error) {
        console.error('Authentication failed:', error.message);
      }
      throw new AuthenticationError('Authentication failed');
    }
  }
  
  private async validateTenantAccess(
    userId: string,
    tenantId: string
  ): Promise<void> {
    // Implement tenant access validation logic
    const hasAccess = await this.checkTenantMembership(userId, tenantId);
    
    if (!hasAccess) {
      throw new AuthorizationError('User does not have access to this tenant');
    }
  }
}

// Factory pattern for different authentication strategies
export class AuthStrategyFactory {
  public static createStrategy(type: AuthType): AuthStrategy {
    switch (type) {
      case 'jwt':
        return new JWTStrategy();
      case 'session':
        return new SessionStrategy();
      case 'apiKey':
        return new ApiKeyStrategy();
      default:
        throw new Error(`Unsupported auth strategy: ${type}`);
    }
  }
}
```

### 2.3 Pentagon Level 3: Canvas Processor Service

```typescript
// services/canvas-processor/src/CanvasProcessor.ts
import { PrismaClient } from '@prisma/client';
import { Redis } from 'ioredis';

/**
 * Core business logic for canvas processing
 * Implements Factory pattern for different canvas types
 */
export class CanvasProcessor {
  private prisma: PrismaClient;
  private redis: Redis;
  private parserFactory: CanvasParserFactory;
  
  constructor() {
    this.prisma = new PrismaClient();
    this.redis = new Redis(process.env.REDIS_URL!);
    this.parserFactory = new CanvasParserFactory();
  }
  
  /**
   * Process canvas JSON into component tree with caching
   */
  public async processCanvas(
    canvasSpec: CanvasSpec,
    tenantId: string
  ): Promise<ComponentTree> {
    const cacheKey = `canvas:${tenantId}:${canvasSpec.id}`;
    
    // Check cache first
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }
    
    try {
      // Parse canvas based on type
      const parser = this.parserFactory.createParser(canvasSpec.type);
      const componentTree = await parser.parse(canvasSpec);
      
      // Apply interaction mappings
      const interactionEngine = new InteractionEngine();
      const enhancedTree = await interactionEngine.bindInteractions(
        componentTree,
        canvasSpec.interactions
      );
      
      // Cache result
      await this.redis.setex(
        cacheKey,
        300, // 5 minutes TTL
        JSON.stringify(enhancedTree)
      );
      
      // Store in database
      await this.prisma.canvasProject.update({
        where: { id: canvasSpec.id, tenantId },
        data: {
          spec: canvasSpec,
          previewUrl: await this.generatePreview(enhancedTree),
          lastModified: new Date(),
        },
      });
      
      return enhancedTree;
    } catch (error) {
      console.error('Canvas processing failed:', error);
      throw new CanvasProcessingError(
        'Failed to process canvas',
        { canvasId: canvasSpec.id, tenantId }
      );
    }
  }
  
  /**
   * Factory for different canvas parsers
   */
  private class CanvasParserFactory {
    public createParser(type: CanvasType): CanvasParser {
      switch (type) {
        case 'react-native':
          return new ReactNativeParser();
        case 'web':
          return new WebComponentParser();
        case 'legacy':
          return new LegacyCanvasParser();
        default:
          throw new Error(`Unsupported canvas type: ${type}`);
      }
    }
  }
}
```

### 2.4 React Native Component Implementation

```typescript
// apps/mobile/src/components/CanvasRenderer.tsx
import React, { useMemo, useCallback } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { CanvasAutoStyler } from '@v9canvas/canvas-parser';
import { useNavigation } from '@react-navigation/native';

interface CanvasRendererProps {
  canvasSpec: CanvasSpec;
  onInteraction?: (interaction: CanvasInteraction) => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Main canvas renderer component for React Native
 * Implements pixel-perfect fidelity with automated interaction binding
 */
export const CanvasRenderer: React.FC<CanvasRendererProps> = ({
  canvasSpec,
  onInteraction,
  style,
}) => {
  const navigation = useNavigation();
  const styler = useMemo(() => CanvasAutoStyler.getInstance(), []);
  
  // Process styles and interactions
  const { styles, handlers } = useMemo(() => {
    const canvasStyles = styler.createStyles(canvasSpec.styles);
    const interactionHandlers = styler.bindInteractions(
      canvasSpec.interactions,
      { navigation, onInteraction }
    );
    
    return { styles: canvasStyles, handlers: interactionHandlers };
  }, [canvasSpec, styler, navigation, onInteraction]);
  
  // Render canvas elements
  const renderElements = useCallback(() => {
    return canvasSpec.elements.map((element, index) => {
      const elementStyles = styler.createStyles(element.styles);
      const elementHandlers = styler.bindInteractions(
        element.interactions,
        { navigation, onInteraction }
      );
      
      switch (element.type) {
        case 'button':
          return (
            <TouchableOpacity
              key={element.id || index}
              style={[styles.container, elementStyles.container]}
              onPress={elementHandlers.onPress}
              activeOpacity={0.8}
            >
              <Text style={elementStyles.text}>{element.content}</Text>
            </TouchableOpacity>
          );
        
        case 'container':
          return (
            <View
              key={element.id || index}
              style={[styles.container, elementStyles.container]}
            >
              {renderElements(element.children || [])}
            </View>
          );
        
        case 'image':
          return (
            <Image
              key={element.id || index}
              source={{ uri: element.source }}
              style={[styles.container, elementStyles.container]}
              resizeMode="contain"
            />
          );
        
        // Additional element types...
        
        default:
          console.warn(`Unsupported element type: ${element.type}`);
          return null;
      }
    });
  }, [canvasSpec.elements, styler, styles, navigation, onInteraction]);
  
  return (
    <View style={[styles.container, style]}>
      {renderElements()}
    </View>
  );
};

// Prop validation
CanvasRenderer.propTypes = {
  canvasSpec: PropTypes.shape({
    id: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    elements: PropTypes.array.isRequired,
    styles: PropTypes.object.isRequired,
    interactions: PropTypes.array.isRequired,
  }).isRequired,
  onInteraction: PropTypes.func,
  style: ViewPropTypes.style,
};

CanvasRenderer.defaultProps = {
  onInteraction: () => {},
  style: {},
};
```

## 3. ERROR HANDLING & OPERATIONAL RULES

### 3.1 Zero-TODO Policy Implementation

```typescript
// packages/shared/src/errors/AppError.ts
/**
 * Base application error class with proper error code taxonomy
 * All errors must extend this class - NO generic Error instances allowed
 */
export abstract class AppError extends Error {
  public readonly code: string;
  public readonly context: Record<string, any>;
  public readonly timestamp: Date;
  public readonly isOperational: boolean;
  
  constructor(
    message: string,
    code: string,
    context: Record<string, any> = {},
    isOperational: boolean = true
  ) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.context = context;
    this.timestamp = new Date();
    this.isOperational = isOperational;
    
    // Capture stack trace
    Error.captureStackTrace(this, this.constructor);
  }
  
  public toJSON(): Record<string, any> {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      context: this.context,
      timestamp: this.timestamp.toISOString(),
      stack: this.stack,
    };
  }
}

// Specific error types
export class AuthenticationError extends AppError {
  constructor(message: string, context: Record<string, any> = {}) {
    super(message, 'AUTH_001', context, true);
  }
}

export class CanvasProcessingError extends AppError {
  constructor(message: string, context: Record<string, any> = {}) {
    super(message, 'CANVAS_003', context, true);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, context: Record<string, any> = {}) {
    super(message, 'VALIDATION_002', context, true);
  }
}

// Error boundary for React components
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: AppError }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log to error monitoring service
    console.error('ErrorBoundary caught error:', error, errorInfo);
    
    // Send to error tracking service
    if (error instanceof AppError) {
      this.logError(error);
    } else {
      this.logError(new AppError(error.message, 'UNKNOWN_ERROR'));
    }
  }
  
  private logError(error: AppError): void {
    // Implement error logging logic
    errorMonitoringService.captureException(error);
  }
  
  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} />;
    }
    
    return this.props.children;
  }
}
```

### 3.2 Global Error Handling Middleware

```typescript
// services/gateway/src/middleware/errorHandler.ts
import { Request, Response, NextFunction } from 'express';
import { AppError } from '@v9canvas/shared';

/**
 * Global error handling middleware
 * Ensures consistent error responses across all services
 */
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log error for monitoring
  console.error('Global error handler:', {
    error: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString(),
  });
  
  // Handle AppError instances
  if (error instanceof AppError) {
    return res.status(this.getStatusCode(error.code)).json({
      success: false,
      error: {
        code: error.code,
        message: