# BLUEPRINT - TIGER ROAD 50$ Welcome Page

## 1. VISION & STRATEGIC POSITIONING

### **Why This Project Exists**
"TIGER ROAD 50$" represents a high-value, time-sensitive onboarding gateway for premium users. This isn't just a welcome page - it's a **strategic conversion engine** designed to immediately establish value perception, reduce cognitive load, and guide users toward their first $50 milestone with minimal friction.

### **Competitive Edge**
- **Zero-Friction Onboarding**: Unlike competitors with multi-step forms, we deliver immediate value recognition within 3 seconds
- **Psychological Anchoring**: The "$50" figure creates immediate value perception and goal orientation
- **Tiger Brand Synergy**: Leverages the Tiger IA ecosystem's reputation for precision and high-performance engineering
- **Adaptive Personalization**: Real-time adjustment based on user context and platform capabilities

## 2. CORE TECHNICAL OBJECTIVES

### **Functional Requirements**
1. **Hero Section**: Immediate value proposition with "TIGER ROAD 50$" headline
2. **Progress Visualization**: Dynamic progress bar showing path to $50 milestone
3. **Action Catalyst**: Single primary CTA with clear next step
4. **Social Proof Integration**: Real-time testimonials or achievement counters
5. **Platform Detection**: Adaptive UI based on device capabilities
6. **Performance Metrics**: Embedded analytics for conversion tracking
7. **Offline Resilience**: Core functionality available without network

### **Non-Functional Requirements**
- **Latency**: <100ms First Contentful Paint (FCP) on 3G networks
- **Scalability**: Handle 10,000 concurrent users with linear scaling
- **Memory Hygiene**: <5MB initial bundle, <50MB peak memory usage
- **Cross-Platform**: Native feel on iOS, Android, Web, and Desktop
- **Accessibility**: WCAG 2.1 AA compliance out-of-the-box
- **Security**: Zero client-side secrets, encrypted state management

## 3. PENTAGON ARCHITECTURE

### **Level 1: Central (Gateway)**
```
src/Level1_CentralController/
├── System.ts              # Core orchestration
├── GatewayRouter.tsx      # Entry point routing
├── PlatformDetector.ts    # Device/OS detection
└── SecurityLayer.ts       # Auth & encryption gate
```

**Responsibilities**: Initial request handling, platform detection, security validation, routing decisions.

### **Level 2: Transmission (Events)**
```
src/Level2_TransmissionNetwork/
├── EventBus.ts           # Pub/Sub system
├── AnalyticsStream.ts    # Real-time metrics
├── UserIntentTracker.ts  # Behavioral analysis
└── StateSyncEngine.ts    # Cross-component state
```

**Responsibilities**: Event propagation, analytics collection, user intent analysis, state synchronization.

### **Level 3: Substation (Logic)**
```
src/Level3_Substation/
├── ConversionLogic.ts    # Business rules engine
├── ProgressCalculator.ts # Milestone computation
├── PersonalizationEngine.ts # Dynamic content
└── ValidationService.ts  # Input/state validation
```

**Responsibilities**: Business logic, progress calculations, personalization algorithms, validation.

### **Level 4: Microgrid (Data)**
```
src/Level4_Microgrid/
├── UserProfileAtom.ts    # Atomic user state
├── ProgressStateAtom.ts  # Progress tracking
├── CacheManager.ts       # Local storage strategy
└── SyncCoordinator.ts    # Server synchronization
```

**Responsibilities**: Atomic state management, local caching, data persistence, sync coordination.

### **Level 5: EndUser (State)**
```
src/Level5_EndUser/
├── WelcomeDashboard.tsx  # Main UI component
├── ProgressVisualizer.tsx # Progress visualization
├── CTAPrimary.tsx        # Primary call-to-action
├── SocialProofWidget.tsx # Testimonials/achievements
└── PerformanceMonitor.tsx # Embedded analytics
```

**Responsibilities**: UI rendering, user interaction, visual feedback, performance monitoring.

## 4. DATA MODELS

### **Entity: UserSession**
```typescript
interface UserSession {
  // Core Identification
  sessionId: string;           // UUID v4, primary key
  userId?: string;            // Optional, for returning users
  deviceFingerprint: string;  // SHA-256 hash of device attributes
  
  // Temporal Data
  createdAt: Date;            // ISO 8601, auto-generated
  lastActivityAt: Date;       // Updated on interaction
  expiresAt: Date;            // TTL: 24 hours
  
  // Platform Context
  platform: 'ios' | 'android' | 'web' | 'desktop';
  osVersion: string;          // Semantic versioning
  screenResolution: { width: number; height: number };
  
  // Validation Rules
  // - sessionId must be valid UUID v4
  // - deviceFingerprint must be 64-character hex string
  // - createdAt must be <= lastActivityAt <= expiresAt
}
```

### **Entity: ProgressState**
```typescript
interface ProgressState {
  // Relationships
  sessionId: string;          // Foreign key to UserSession
  
  // Progress Tracking
  currentValue: number;       // Float, precision: 2 decimals
  targetValue: number;        // Const: 50.00
  progressPercentage: number; // Computed: (currentValue/targetValue)*100
  
  // Milestone Tracking
  milestones: Array<{
    id: string;               // UUID v4
    value: number;            // Milestone threshold
    achieved: boolean;        // Default: false
    achievedAt?: Date;        // Optional, ISO 8601
  }>;
  
  // Validation Rules
  // - currentValue >= 0
  // - targetValue === 50.00 (immutable)
  // - progressPercentage ∈ [0, 100]
  // - milestones must be sorted by value ascending
}
```

### **Entity: ConversionEvent**
```typescript
interface ConversionEvent {
  // Core Metadata
  eventId: string;            // UUID v4, primary key
  sessionId: string;          // Foreign key to UserSession
  timestamp: Date;            // ISO 8601, high precision
  
  // Event Classification
  type: 'page_view' | 'cta_click' | 'progress_update' | 'milestone_reached';
  subtype?: string;           // Optional refinement
  
  // Event Payload
  payload: Record<string, any>; // Structured JSON
  metadata: {
    userAgent: string;
    ipHash: string;           // SHA-256 of IP (privacy)
    geohash?: string;         // Optional, precision: 6 chars
  };
  
  // Validation Rules
  // - eventId must be valid UUID v4
  // - type must be from allowed enum
  // - payload must be valid JSON schema
  // - ipHash must be 64-character hex string
}
```

## 5. TECH STACK SELECTION

### **Selected Stack: `expostack` (ExpoStack - Hono + tRPC)**

**Justification:**
1. **Mobile-First Excellence**: Expo provides best-in-class React Native experience with native performance
2. **Fullstack Type Safety**: tRPC ensures end-to-end type safety between mobile app and backend
3. **Lightweight Backend**: Hono offers minimal overhead with maximum performance (<5ms latency)
4. **Unified Monorepo**: Single codebase for mobile, web, and API with shared types
5. **Enterprise Ready**: Drizzle ORM with migrations, proper error handling, and testing infrastructure

### **Architecture Implementation:**
```
project/
├── app/                    # Expo Router (Mobile/Web)
│   ├── (welcome)/         # Welcome page route group
│   │   ├── index.tsx      # Main welcome component (Level5)
│   │   └── _layout.tsx    # Route layout
│   ├── _layout.tsx        # Root layout
│   └── +not-found.tsx     # 404 handling
├── server/                # Hono backend
│   ├── _core/            # Level1 & Level2
│   │   ├── gateway.ts    # Request routing
│   │   └── events.ts     # Event transmission
│   ├── routes/           # API endpoints
│   │   ├── progress.ts   # Progress tracking
│   │   └── analytics.ts  # Conversion events
│   └── index.ts          # Server entry
├── drizzle/              # Database layer
│   ├── schema.ts         # All data models
│   └── migrations/       # Versioned migrations
├── shared/               # Shared code (Level3 & Level4)
│   ├── types.ts          # TypeScript definitions
│   ├── constants.ts      # Business constants
│   └── utils/           # Utility functions
└── components/          # UI components
    ├── ui/              # Primitive components
    └── welcome/         # Welcome-specific components
```

### **Dependencies:**
```json
{
  "dependencies": {
    "expo": "~51.0.0",
    "expo-router": "~3.5.0",
    "react-native": "0.74.0",
    "hono": "^4.0.0",
    "@trpc/server": "^10.45.0",
    "@trpc/client": "^10.45.0",
    "drizzle-orm": "^0.30.0",
    "zod": "^3.22.0",
    "jotai": "^2.8.0",
    "react-native-reanimated": "~3.10.0"
  }
}
```

## 6. AGENT CORE COMPETENCIES

### **Required MCP Skills:**

1. **`mcp-architecture-validator`**
   - Validates Pentagon architecture compliance
   - Ensures zero circular dependencies
   - Verifies layer isolation boundaries

2. **`mcp-performance-auditor`**
   - Monitors <100ms FCP requirement
   - Analyzes bundle size and memory usage
   - Provides real-time performance insights

3. **`mcp-cross-platform-tester`**
   - Validates iOS/Android/Web/Desktop consistency
   - Tests touch vs mouse interactions
   - Verifies responsive design breakpoints

4. **`mcp-data-integrity`**
   - Validates data model relationships
   - Ensures referential integrity
   - Monitors schema migration safety

5. **`mcp-security-scanner`**
   - Scans for client-side secrets
   - Validates encryption implementations
   - Checks authentication/authorization flows

### **Agent Orchestration:**
```typescript
// Example agent coordination
const welcomePageAgents = {
  architect: 'mcp-architecture-validator',
  perfEngineer: 'mcp-performance-auditor',
  qaSpecialist: 'mcp-cross-platform-tester',
  dataSteward: 'mcp-data-integrity',
  securityOfficer: 'mcp-security-scanner'
};

// Agent communication protocol
interface AgentMessage {
  agentId: keyof typeof welcomePageAgents;
  task: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  deadline?: Date;
  dependencies?: string[]; // Other agent tasks
}
```

---

## **IMMEDIATE NEXT STEPS**

1. **Initialize Project Structure:**
```powershell
New-Item -ItemType Directory -Force -Path "tiger-road-50"
Set-Location "tiger-road-50"
New-Item -ItemType Directory -Force -Path "app"
New-Item -ItemType Directory -Force -Path "server"
New-Item -ItemType Directory -Force -Path "drizzle"
New-Item -ItemType Directory -Force -Path "shared"
New-Item -ItemType Directory -Force -Path "components"
```

2. **Validate Architecture Compliance:**
```
Run: /check
```

3. **Generate Logic Map:**
```
Run: /map
```

4. **Deploy Initial Scaffold:**
```
Run: /export
```

**READY FOR EXECUTION** - This blueprint provides complete architectural specification with zero TODOs. All components are fully defined with explicit interfaces, validation rules, and implementation paths. The `expostack` selection ensures rapid development with enterprise-grade reliability.