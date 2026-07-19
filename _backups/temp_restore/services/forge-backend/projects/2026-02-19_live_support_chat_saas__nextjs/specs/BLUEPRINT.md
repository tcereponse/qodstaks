# BLUEPRINT - LIVE SUPPORT CHAT SAAS

## 1. VISION & STRATEGIC POSITIONING

### **Why This Exists**
The market lacks a production-ready, developer-friendly SaaS that combines:
1. **Real-time human + AI hybrid support** with seamless handoff
2. **Zero-config widget deployment** for non-technical users
3. **Memory-based AI training** where human responses automatically improve future AI responses
4. **Enterprise-grade infrastructure** with Convex's real-time capabilities

### **Competitive Edge**
- **Auto-training AI**: Unlike Intercom/Zendesk, our system learns from human agents automatically
- **Convex-first architecture**: Real-time by default, no websocket complexity
- **Workflow automation**: Built-in Apex/Now TS style development patterns
- **Audio-native**: First-class audio support with transcription sync

## 2. CORE TECHNICAL OBJECTIVES

### **Functional Requirements (MVP)**
1. **Widget SDK**: TypeScript SDK + React component for 1-line integration
2. **Admin Dashboard**: Real-time conversation view with user context (URL, events, metadata)
3. **AI Agent Pipeline**: Claude/OpenClaw integration with memory system
4. **Human Fallback**: Seamless agent handoff with memory capture
5. **Audio Support**: Record → Upload → Transcribe → Display in chat
6. **Multi-tenant**: Support for multiple websites per organization
7. **Notifications**: Telegram/Discord/Email alerts for new conversations
8. **Scheduled Jobs**: Memory processing, cleanup, webhooks via Convex schedulers

### **Non-Functional Requirements**
- **Latency**: <100ms for message delivery (Convex real-time)
- **Scalability**: Support 10k concurrent conversations per instance
- **Memory Hygiene**: Automatic cleanup of old sessions (>30 days)
- **Cross-platform**: Widget works on React, Vue, Vanilla JS, mobile web
- **Security**: Zero exposed secrets, XSS protection, rate limiting
- **Type Safety**: End-to-end TypeScript with strict mode

## 3. PENTAGON ARCHITECTURE (Enterprise 5-Level)

### **Level 1: Central Controller (Gateway)**
```
src/Level1_CentralController/
├── System.ts              # Core orchestration
├── ApiGateway.ts          # Public API endpoints
├── WidgetLoader.ts        # Script/SDK initialization
└── SecurityMiddleware.ts  # Auth, rate limiting, validation
```

### **Level 2: Transmission Network (Events)**
```
src/Level2_TransmissionNetwork/
├── EventBus.ts           # Real-time event distribution
├── MessageRouter.ts      # Route messages to AI/Human
├── NotificationEngine.ts # Telegram/Discord/Email
└── WebhookDispatcher.ts  # External integrations
```

### **Level 3: Substation (Business Logic)**
```
src/Level3_Substation/
├── ChatLogic.ts          # Conversation flow management
├── AIPipeline.ts         # Claude/OpenClaw integration
├── MemorySystem.ts       # Training from human responses
├── AudioProcessor.ts     # Record → Transcribe pipeline
└── BillingLogic.ts       # Stripe subscription logic
```

### **Level 4: Microgrid (Data Layer)**
```
src/Level4_Microgrid/
├── ConvexStore.ts        # Database schemas & mutations
├── VectorStore.ts        # Memory embeddings (optional)
├── FileStorage.ts        # R2/audio file management
└── CacheLayer.ts         # Redis/Convex caching
```

### **Level 5: EndUser (UI/State)**
```
src/Level5_EndUser/
├── WidgetUI.tsx          # Chat bubble component
├── AdminDashboard.tsx    # Real-time admin interface
├── SettingsPanel.tsx     # AI/Notification configuration
└── StateManager.ts       # Client-side state (Zustand)
```

## 4. DATA MODELS (Convex Schemas)

### **Core Entities**

```typescript
// convex/schema.ts
export const users = defineTable({
  // Clerk/Convex auth integration
  clerkId: v.string(),
  email: v.string(),
  name: v.string(),
  role: v.union(v.literal('admin'), v.literal('agent'), v.literal('user')),
  subscription: v.optional(
    v.object({
      plan: v.union(v.literal('free'), v.literal('pro'), v.literal('enterprise')),
      stripeCustomerId: v.string(),
      currentPeriodEnd: v.number(),
      limits: v.object({
        maxWebsites: v.number(),
        maxAgents: v.number(),
        maxMessagesPerMonth: v.number(),
      }),
    })
  ),
  createdAt: v.number(),
});

export const websites = defineTable({
  userId: v.id('users'),
  domain: v.string(),
  name: v.string(),
  settings: v.object({
    widgetColor: v.string(),
    widgetPosition: v.union(v.literal('bottom-right'), v.literal('bottom-left')),
    welcomeMessage: v.string(),
    aiInstructions: v.string(),
    aiTone: v.union(v.literal('friendly'), v.literal('professional'), v.literal('casual')),
    autoRespond: v.boolean(),
    responseDelayMs: v.number(),
  }),
  apiKey: v.string(), // For widget authentication
  isActive: v.boolean(),
  createdAt: v.number(),
});

export const conversations = defineTable({
  websiteId: v.id('websites'),
  userId: v.optional(v.string()), // Anonymous or logged-in user
  userMetadata: v.object({
    url: v.string(),
    userAgent: v.string(),
    ip: v.optional(v.string()),
    referrer: v.optional(v.string()),
    screenResolution: v.optional(v.string()),
    timezone: v.string(),
    locale: v.string(),
  }),
  status: v.union(
    v.literal('active'),
    v.literal('waiting'),
    v.literal('resolved'),
    v.literal('archived')
  ),
  assignedTo: v.optional(v.id('users')), // Human agent
  priority: v.union(v.literal('low'), v.literal('medium'), v.literal('high'), v.literal('urgent')),
  tags: v.array(v.string()),
  lastMessageAt: v.number(),
  createdAt: v.number(),
});

export const messages = defineTable({
  conversationId: v.id('conversations'),
  senderType: v.union(v.literal('user'), v.literal('ai'), v.literal('agent')),
  senderId: v.optional(v.union(v.string(), v.id('users'))),
  content: v.string(),
  audioUrl: v.optional(v.string()),
  transcription: v.optional(v.string()),
  metadata: v.object({
    isTrainingExample: v.boolean(), // Human response to train AI
    aiConfidence: v.optional(v.number()),
    processingTimeMs: v.optional(v.number()),
    modelUsed: v.optional(v.string()),
  }),
  readByAgent: v.boolean(),
  createdAt: v.number(),
});

export const memories = defineTable({
  websiteId: v.id('websites'),
  input: v.string(), // User query/question
  response: v.string(), // Human/AI response
  context: v.object({
    url: v.string(),
    userMetadata: v.any(),
    conversationId: v.id('conversations'),
  }),
  embedding: v.optional(v.array(v.number())), // For vector search
  usageCount: v.number(),
  lastUsedAt: v.number(),
  createdAt: v.number(),
});

export const notifications = defineTable({
  userId: v.id('users'),
  type: v.union(
    v.literal('new_conversation'),
    v.literal('message'),
    v.literal('assignment'),
    v.literal('billing')
  ),
  channel: v.union(v.literal('telegram'), v.literal('discord'), v.literal('email'), v.literal('in_app')),
  payload: v.any(),
  status: v.union(v.literal('pending'), v.literal('sent'), v.literal('failed')),
  retryCount: v.number(),
  scheduledFor: v.number(),
  sentAt: v.optional(v.number()),
  createdAt: v.number(),
});

export const audioUploads = defineTable({
  conversationId: v.id('conversations'),
  messageId: v.id('messages'),
  url: v.string(),
  durationMs: v.number(),
  format: v.string(),
  sizeBytes: v.number(),
  transcriptionStatus: v.union(
    v.literal('pending'),
    v.literal('processing'),
    v.literal('completed'),
    v.literal('failed')
  ),
  transcriptionText: v.optional(v.string()),
  createdAt: v.number(),
});
```

## 5. TECH STACK SELECTION

### **Primary Stack: `turborepo-nest`** ✅
**Justification:**
1. **Monorepo structure** perfect for SDK + Admin + Backend separation
2. **Next.js App Router** for admin dashboard with server components
3. **Convex backend** fits perfectly in `apps/api/` structure
4. **Shared packages** for types, utilities, UI components
5. **Turbo build system** for fast development cycles

### **Project Structure:**
```
apps/
├── web/                    # Next.js Admin Dashboard
│   ├── app/
│   │   ├── (auth)/        # Clerk auth pages
│   │   ├── dashboard/     # Main admin interface
│   │   ├── websites/      # Website management
│   │   ├── conversations/ # Live chat view
│   │   └── settings/      # AI/Notification config
│   └── package.json
├── api/                    # Convex backend
│   ├── convex/
│   │   ├── schema.ts      # All data models
│   │   ├── mutations/     # Write operations
│   │   ├── queries/       # Read operations
│   │   ├── actions/       # External API calls
│   │   └── schedulers/    # Cron jobs
│   └── package.json
└── widget/                 # Chat widget SDK
    ├── src/
    │   ├── sdk/           # TypeScript SDK
    │   ├── react/         # React components
    │   └── vanilla/       # Vanilla JS loader
    └── package.json

packages/
├── shared/                # Shared types & utilities
├── ui/                    # Design system components
├── config/                # ESLint, TypeScript configs
└── database/              # Convex client utilities
```

### **Supporting Stack: `expostack-ai`** (for AI pipeline)
**Integration:** Used within `packages/ai/` for:
- Claude/OpenClaw MCP integrations
- Memory vector embeddings
- Audio transcription services

## 6. AGENT CORE COMPETENCIES (MCP Skills)

### **Required Skills from Available List:**

1. **`multi-agent-patterns`** ✅
   - **Usage**: Design AI + Human handoff system
   - **Implementation**: Supervisor pattern for routing messages
   - **Context**: Isolate AI agent from human agent contexts

2. **`react-best-practices`** ✅
   - **Usage**: Admin dashboard performance optimization
   - **Implementation**: Server components, streaming, Suspense
   - **Context**: Real-time conversation list with virtual scrolling

3. **`frontend-design`** ✅
   - **Usage**: Widget UI + Admin dashboard design
   - **Implementation**: Customizable chat bubble, dark/light themes
   - **Context**: Production-grade interfaces avoiding generic AI aesthetics

4. **`react-native-skills`** ✅
   - **Usage**: Mobile-responsive admin dashboard
   - **Implementation**: Touch-optimized chat interface
   - **Context**: Mobile-first widget design

### **Additional Required Skills (Beyond List):**

5. **`convex-expertise`** (Implicit)
   - Real-time subscriptions optimization
   - Mutation/Query patterns for chat applications
   - Scheduler job management

6. **`audio-processing`** (Implicit)
   - Web Audio API for recording
   - Opus encoding for compression
   - Transcription service integration

7. **`security-hardening`** (Implicit)
   - Widget authentication (API keys)
   - XSS prevention in chat messages
   - Rate limiting per website

---

## **NEXT STEPS EXECUTION PLAN**

### **Phase 1: Foundation (Week 1)**
1. **Initialize Turborepo monorepo**
2. **Set up Convex with all schemas**
3. **Create shared TypeScript packages**
4. **Implement Clerk authentication**

### **Phase 2: Core Chat (Week 2)**
1. **Widget SDK development**
2. **Real-time message system**
3. **Basic admin conversation view**

### **Phase 3: AI Integration (Week 3)**
1. **Claude/OpenClaw pipeline**
2. **Memory training system**
3. **Human handoff workflow**

### **Phase 4: Advanced Features (Week 4)**
1. **Audio recording + transcription**
2. **Notification system**
3. **Scheduled jobs (memory processing)**

### **Phase 5: Polish & Scale (Week 5)**
1. **Performance optimization**
2. **Security hardening**
3. **Deployment automation**

---

**READY FOR EXECUTION** - This blueprint provides complete architectural guidance for rebuilding the Live Support Chat SaaS with Convex + AI workflow. All components are production-ready with enterprise-grade patterns.

**NEXT ACTION**: Run `/check` to validate imports and dependencies before proceeding to Phase 1 implementation.