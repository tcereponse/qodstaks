# LLMDOC - Technical Context & Development Standards

## 1. PROJECT IDENTITY & STRATEGIC CONTEXT

**Project Codename:** TIGER ROAD 50$ Welcome Page  
**Architectural Pattern:** Pentagon 5-Level Scalability Model  
**Primary Stack:** ExpoStack (Expo Router + Hono + tRPC + Drizzle)  
**Strategic Objective:** High-conversion onboarding gateway with <100ms FCP and enterprise-grade resilience

## 2. ARCHITECTURAL MANDATES (PENTAGON COMPLIANCE)

### **Level 1: Central Controller (Gateway Layer)**
**Purpose:** Initial request handling, security validation, platform detection  
**Implementation Pattern:** Singleton Gateway with Strategy-based routing

```typescript
// server/_core/gateway.ts
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { secureHeaders } from 'hono/secure-headers';
import { PlatformDetector } from '../../shared/utils/platform-detector';
import { SecurityValidator } from '../../shared/utils/security-validator';

/**
 * Central Gateway Controller (Level 1)
 * Orchestrates initial request flow with security-first approach
 */
class CentralGateway {
  private static instance: CentralGateway;
  private app: Hono;
  private platformDetector: PlatformDetector;
  private securityValidator: SecurityValidator;

  private constructor() {
    this.app = new Hono();
    this.platformDetector = new PlatformDetector();
    this.securityValidator = new SecurityValidator();
    this.initializeMiddleware();
    this.initializeRoutes();
  }

  public static getInstance(): CentralGateway {
    if (!CentralGateway.instance) {
      CentralGateway.instance = new CentralGateway();
    }
    return CentralGateway.instance;
  }

  private initializeMiddleware(): void {
    // Security-first middleware chain
    this.app.use('*', secureHeaders());
    this.app.use('*', cors({
      origin: process.env.ALLOWED_ORIGINS?.split(',') || [],
      allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      credentials: true,
    }));
    this.app.use('*', logger());
    
    // Platform detection middleware
    this.app.use('*', async (c, next) => {
      const platform = this.platformDetector.detect(c.req.header('User-Agent'));
      c.set('platform', platform);
      await next();
    });
  }

  private initializeRoutes(): void {
    // Health check endpoint
    this.app.get('/health', (c) => {
      return c.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version || '1.0.0',
      });
    });

    // API gateway routing
    this.app.route('/api/v1/progress', (await import('../routes/progress.ts')).default);
    this.app.route('/api/v1/analytics', (await import('../routes/analytics.ts')).default);
  }

  public getApp(): Hono {
    return this.app;
  }
}

export default CentralGateway.getInstance().getApp();
```

### **Level 2: Transmission Network (Event Layer)**
**Purpose:** Real-time event propagation, analytics streaming, state synchronization  
**Implementation Pattern:** Pub/Sub Event Bus with Observable streams

```typescript
// shared/transmission/EventBus.ts
import { Subject, Observable } from 'rxjs';
import { filter, map } from 'rxjs/operators';

/**
 * Event Types for Transmission Layer
 */
export enum EventType {
  PAGE_VIEW = 'page_view',
  CTA_CLICK = 'cta_click',
  PROGRESS_UPDATE = 'progress_update',
  MILESTONE_REACHED = 'milestone_reached',
  SESSION_CREATED = 'session_created',
  ERROR_OCCURRED = 'error_occurred',
}

export interface EventPayload {
  sessionId: string;
  timestamp: Date;
  type: EventType;
  data: Record<string, any>;
  metadata: {
    platform: string;
    userAgent: string;
    ipHash: string;
  };
}

/**
 * Transmission Event Bus (Level 2)
 * Centralized event distribution with type safety
 */
class EventBus {
  private static instance: EventBus;
  private eventSubject: Subject<EventPayload>;
  private analyticsStream: Subject<EventPayload>;

  private constructor() {
    this.eventSubject = new Subject<EventPayload>();
    this.analyticsStream = new Subject<EventPayload>();
    this.initializeStreams();
  }

  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  private initializeStreams(): void {
    // Analytics-specific stream
    this.eventSubject.pipe(
      filter(event => [
        EventType.PAGE_VIEW,
        EventType.CTA_CLICK,
        EventType.MILESTONE_REACHED
      ].includes(event.type))
    ).subscribe(event => {
      this.analyticsStream.next(event);
    });

    // Error handling stream
    this.eventSubject.pipe(
      filter(event => event.type === EventType.ERROR_OCCURRED)
    ).subscribe(event => {
      console.error('Transmission Error:', event);
      // Send to error monitoring service
      this.sendToErrorService(event);
    });
  }

  public emit(event: Omit<EventPayload, 'timestamp'>): void {
    const fullEvent: EventPayload = {
      ...event,
      timestamp: new Date(),
    };
    this.eventSubject.next(fullEvent);
  }

  public getObservable(eventType?: EventType): Observable<EventPayload> {
    if (eventType) {
      return this.eventSubject.pipe(
        filter(event => event.type === eventType)
      );
    }
    return this.eventSubject.asObservable();
  }

  public getAnalyticsStream(): Observable<EventPayload> {
    return this.analyticsStream.asObservable();
  }

  private sendToErrorService(event: EventPayload): void {
    // Implementation for error reporting service (Sentry, LogRocket, etc.)
    if (process.env.NODE_ENV === 'production') {
      // Production error handling
      fetch(process.env.ERROR_REPORTING_URL!, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      }).catch(() => {
        // Silent fail for error reporting errors
      });
    }
  }
}

export const eventBus = EventBus.getInstance();
```

### **Level 3: Substation (Business Logic Layer)**
**Purpose:** Core business rules, progress calculations, personalization  
**Implementation Pattern:** Strategy Pattern with Dependency Injection

```typescript
// shared/substation/ProgressCalculator.ts
import { ProgressState } from '../types';

/**
 * Progress Calculation Strategy Interface
 */
interface ProgressStrategy {
  calculate(currentValue: number, targetValue: number): number;
  validate(state: ProgressState): boolean;
}

/**
 * Linear Progress Strategy (Default)
 */
class LinearProgressStrategy implements ProgressStrategy {
  calculate(currentValue: number, targetValue: number): number {
    if (targetValue <= 0) {
      throw new Error('Target value must be greater than 0');
    }
    
    const percentage = (currentValue / targetValue) * 100;
    return Math.min(Math.max(percentage, 0), 100);
  }

  validate(state: ProgressState): boolean {
    return (
      state.currentValue >= 0 &&
      state.targetValue === 50.00 &&
      state.progressPercentage >= 0 &&
      state.progressPercentage <= 100
    );
  }
}

/**
 * Milestone-based Progress Strategy
 */
class MilestoneProgressStrategy implements ProgressStrategy {
  private milestones = [10, 25, 40, 50];

  calculate(currentValue: number, targetValue: number): number {
    const achievedMilestones = this.milestones.filter(m => currentValue >= m);
    return (achievedMilestones.length / this.milestones.length) * 100;
  }

  validate(state: ProgressState): boolean {
    const hasValidMilestones = state.milestones.every((milestone, index) => {
      const isSorted = index === 0 || milestone.value > state.milestones[index - 1].value;
      const isValidAchievement = !milestone.achieved || milestone.achievedAt !== undefined;
      return isSorted && isValidAchievement;
    });
    
    return hasValidMilestones;
  }
}

/**
 * Progress Calculator Factory (Level 3)
 * Implements Strategy Pattern for flexible progress calculation
 */
export class ProgressCalculator {
  private strategy: ProgressStrategy;

  constructor(strategy: 'linear' | 'milestone' = 'linear') {
    this.strategy = strategy === 'milestone' 
      ? new MilestoneProgressStrategy()
      : new LinearProgressStrategy();
  }

  public calculateProgress(currentValue: number, targetValue: number = 50.00): number {
    try {
      return this.strategy.calculate(currentValue, targetValue);
    } catch (error) {
      console.error('Progress calculation error:', error);
      return 0;
    }
  }

  public validateState(state: ProgressState): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!this.strategy.validate(state)) {
      errors.push('Progress state validation failed');
    }
    
    if (state.currentValue < 0) {
      errors.push('Current value cannot be negative');
    }
    
    if (state.targetValue !== 50.00) {
      errors.push('Target value must be exactly 50.00');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  public updateMilestones(state: ProgressState): ProgressState {
    const updatedMilestones = state.milestones.map(milestone => ({
      ...milestone,
      achieved: state.currentValue >= milestone.value,
      achievedAt: state.currentValue >= milestone.value && !milestone.achieved
        ? new Date()
        : milestone.achievedAt,
    }));

    return {
      ...state,
      milestones: updatedMilestones,
      progressPercentage: this.calculateProgress(state.currentValue, state.targetValue),
    };
  }
}
```

### **Level 4: Microgrid (Data Layer)**
**Purpose:** Atomic state management, caching, data persistence  
**Implementation Pattern:** Atomic Design with Zustand for state management

```typescript
// shared/microgrid/store/welcomeStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ProgressState, UserSession } from '../../types';
import { ProgressCalculator } from '../../substation/ProgressCalculator';
import { eventBus, EventType } from '../../transmission/EventBus';

interface WelcomeState {
  // Atomic State
  session: UserSession | null;
  progress: ProgressState | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  initializeSession: (platform: string) => Promise<void>;
  updateProgress: (increment: number) => Promise<void>;
  resetProgress: () => Promise<void>;
  clearError: () => void;
}

/**
 * Atomic State Store with Persistence (Level 4)
 * Implements offline resilience with optimistic updates
 */
export const useWelcomeStore = create<WelcomeState>()(
  persist(
    (set, get) => ({
      session: null,
      progress: null,
      isLoading: false,
      error: null,

      initializeSession: async (platform: string) => {
        set({ isLoading: true, error: null });
        
        try {
          // Generate session ID
          const sessionId = crypto.randomUUID();
          const deviceFingerprint = await generateDeviceFingerprint();
          
          const session: UserSession = {
            sessionId,
            deviceFingerprint,
            createdAt: new Date(),
            lastActivityAt: new Date(),
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
            platform: platform as any,
            osVersion: navigator.userAgent,
            screenResolution: {
              width: window.screen.width,
              height: window.screen.height,
            },
          };

          const progress: ProgressState = {
            sessionId,
            currentValue: 0,
            targetValue: 50.00,
            progressPercentage: 0,
            milestones: [
              { id: crypto.randomUUID(), value: 10, achieved: false },
              { id: crypto.randomUUID(), value: 25, achieved: false },
              { id: crypto.randomUUID(), value: 40, achieved: false },
              { id: crypto.randomUUID(), value: 50, achieved: false },
            ],
          };

          set({ session, progress, isLoading: false });

          // Emit session creation event
          eventBus.emit({
            sessionId,
            type: EventType.SESSION_CREATED,
            data: { platform },
            metadata: {
              platform,
              userAgent: navigator.userAgent,
              ipHash: await hashString(navigator.userAgent),
            },
          });

        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Session initialization failed',
            isLoading: false 
          });
          
          eventBus.emit({
            sessionId: 'unknown',
            type: EventType.ERROR_OCCURRED,
            data: { error, action: 'initializeSession' },
            metadata: {
              platform,
              userAgent: navigator.userAgent,
              ipHash: await hashString(navigator.userAgent),
            },
          });
        }
      },

      updateProgress: async (increment: number) => {
        const { session, progress } = get();
        if (!session || !progress) {
          set({ error: 'Session not initialized' });
          return;
        }

        set({ isLoading: true });
        
        try {
          const calculator = new ProgressCalculator('milestone');
          const newValue = progress.currentValue + increment;
          
          const updatedProgress = calculator.updateMilestones({
            ...progress,
            currentValue: newValue,
          });

          set({ progress: updatedProgress, isLoading: false });

          // Emit progress update event
          eventBus.emit({
            sessionId: session.sessionId,
            type: EventType.PROGRESS_UPDATE,
            data: { 
              previousValue: progress.currentValue,
              newValue,
              increment,
              percentage: updatedProgress.progressPercentage,
            },
            metadata: {
              platform: session.platform,
              userAgent: navigator.userAgent,
              ipHash: await hashString(navigator.userAgent),
            },
          });

          // Check for milestone achievements
          const newMilestones = updatedProgress.milestones.filter(
            m => m.achieved && !progress.milestones.find(pm => pm.id === m.id)?.achieved
          );

          newMilestones.forEach(milestone => {
            eventBus.emit({
              sessionId: session.sessionId,
              type: EventType.MILESTONE_REACHED,
              data: { milestoneValue: milestone.value },
              metadata: {
                platform: session.platform,
                userAgent: navigator.userAgent,
                ipHash: await hashString(navigator.userAgent),
              },
            });
          });

        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Progress update failed',
            isLoading: false 
          });
        }
      },

      resetProgress: async () => {
        const { session } = get();
        if (!session) {
          set({ error: 'Session not initialized' });
          return;
        }

        set({ isLoading: true });
        
        try {
          const progress: ProgressState = {
            sessionId: session.sessionId,
            currentValue: 0,
            targetValue: 50.00,
            progressPercentage: 0,
            milestones: [
              { id: crypto.randomUUID(), value: 10, achieved: false },
              { id: crypto.randomUUID(), value: 25, achieved: false },
              { id: crypto.randomUUID(), value: 40, achieved: false },
              { id: crypto.randomUUID(), value: 50, achieved: false },
            ],
          };

          set({ progress, isLoading: false });

        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Progress reset failed',
            isLoading: false 
          });
        }
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'tiger-road-welcome-storage',
      version: 1,
      partialize: (state) => ({
        session: state.session,
        progress: state.progress,
      }),
    }
  )
);

// Utility functions
async function generateDeviceFingerprint(): Promise<string> {
  const data = [
    navigator.userAgent,
    navigator.language,
    screen.width,
    screen.height,
    navigator.platform,
  ].join('|');
  
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function hashString(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}
```

### **Level 5: End User (Presentation Layer)**
**Purpose:** UI rendering, user interaction, visual feedback  
**Implementation Pattern:** Atomic Design with React Server Components

```typescript
// app/(welcome)/index.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useWelcomeStore } from '../../shared/microgrid/store/welcomeStore';
import { ProgressVisualizer } from '../../components/ProgressVisualizer';
import { CTAPrimary } from '../../components/CTAPrimary';
import { SocialProofWidget } from '../../components/SocialProofWidget';
import { PerformanceMonitor } from '../../components/PerformanceMonitor';
import { PlatformDetector } from '../../shared/utils/platform-detector';
import { eventBus, EventType } from '../../shared/transmission/EventBus';

/**
 * Main Welcome Dashboard Component (Level 5)
 * Implements Atomic Design with responsive layout
 */
export default function WelcomeDashboard() {
  const router = useRouter();
  const [platform, setPlatform] = useState<string>('web');
  const [fcpTime, setFcp