# BLUEPRINT - CHAT SAAS

## 1. VISION & STRATEGIC POSITIONING

### Why This Exists
Traditional customer support is reactive, slow, and expensive. Businesses struggle with:
- 24/7 coverage requirements
- Inconsistent response quality
- High operational costs
- Missed conversion opportunities

### Competitive Edge
**AI-First Human Fallback**: Unlike pure AI chatbots or traditional human-only support, we implement:
1. **Instant AI Response**: Sub-100ms initial reply with contextual understanding
2. **Human Escalation**: Seamless handoff when AI confidence drops below threshold
3. **Memory Training Loop**: Every human response becomes training data for future AI improvements
4. **Context-Aware Widget**: Real-time page context, user behavior, and session history

### Target Market
- **Primary**: SaaS companies (10-500 employees)
- **Secondary**: E-commerce stores with high-ticket items
- **Tertiary**: Content creators needing community support

## 2. CORE TECHNICAL OBJECTIVES

### Functional Requirements (MVP)
1. **Widget Integration**
   - TypeScript SDK (React + Vanilla)
   - Customizable bubble (colors, avatar, text)
   - Automatic context capture (URL, events, metadata)

2. **Admin Dashboard**
   - Real-time conversation monitoring
   - User session details (URL, events, metadata)
   - AI settings per website (tone, rules, context)
   - Memory management interface

3. **AI + Human Pipeline**
   - Message → AI processing → Response (sub-100ms)
   - Human fallback with notification system
   - Memory creation from human responses
   - Context-aware response generation

4. **Audio Support**
   - Client-side audio recording
   - Upload to R2/Cloudflare
   - Transcription via AI API
   - Synchronized audio + text display

5. **Scheduled Jobs**
   - Memory consolidation
   - Notification delivery
   - Webhook processing
   - System cleanup

### Non-Functional Requirements
- **Latency**: <100ms for AI responses, <50ms for real-time updates
- **Scalability**: Support 10,000 concurrent conversations
- **Memory Hygiene**: <500MB memory footprint per instance
- **Cross-platform**: Desktop + mobile responsive
- **Security**: Zero exposed secrets, XSS protection, input validation
- **Reliability**: 99.9% uptime for widget, 99.5% for admin

## 3. PENTAGON ARCHITECTURE (Enterprise 5-Level)

### Level 1: Central (Gateway)
**Purpose**: Entry point, routing, authentication
**Components**:
- `GatewayController`: API routing, rate limiting
- `AuthManager`: JWT validation, session management
- `LoadBalancer`: Traffic distribution across Transmission nodes
- `SecurityFilter`: XSS/SQL injection protection

### Level 2: Transmission (Events)
**Purpose**: Real-time event distribution
**Components**:
- `EventBus`: WebSocket connections, pub/sub
- `MessageRouter`: Route messages to appropriate conversations
- `NotificationDispatcher`: Push notifications to admin/users
- `WebhookEmitter`: External system integrations

### Level 3: Substation (Logic)
**Purpose**: Business logic processing
**Components**:
- `AIPipeline`: Message → AI processing → Response
- `MemoryManager`: Create/retrieve memories from human responses
- `ConversationOrchestrator`: Manage conversation flow
- `AudioProcessor`: Handle audio recording/transcription

### Level 4: Microgrid (Data)
**Purpose**: Data persistence and retrieval
**Components**:
- `ConversationStore`: Messages, sessions, metadata
- `MemoryRepository`: Training data from human responses
- `UserProfileCache`: Cached user data for performance
- `WebsiteConfigStore`: Per-site AI settings, customization

### Level 5: EndUser (State)
**Purpose**: Client-side state management
**Components**:
- `WidgetState`: Chat bubble state, visibility
- `SessionTracker`: User session data
- `AudioRecorder`: Client-side audio capture
- `ContextCollector`: Page metadata, events, screenshots

## 4. DATA MODELS (Convex Schemas)

### Core Entities

```typescript
// convex/schema.ts
export const users = defineTable({
  // User (admin) of the SaaS
  name: v.string(),
  email: v.string(),
  stripeCustomerId: v.optional(v.string()),
  subscriptionTier: v.union(
    v.literal('free'),
    v.literal('pro'),
    v.literal('enterprise')
  ),
  createdAt: v.number(),
  lastActiveAt: v.number(),
});

export const websites = defineTable({
  // Websites where widget is installed
  userId: v.id('users'),
  domain: v.string(),
  apiKey: v.string(), // For widget authentication
  aiSettings: v.object({
    tone: v.union(
      v.literal('friendly'),
      v.literal('professional'),
      v.literal('casual')
    ),
    instructions: v.string(),
    contextWindow: v.number(), // How much conversation history to include
    autoRespond: v.boolean(),
    confidenceThreshold: v.number(), // When to escalate to human
  }),
  customizations: v.object({
    primaryColor: v.string(),
    avatarUrl: v.optional(v.string()),
    welcomeMessage: v.string(),
    offlineMessage: v.string(),
  }),
  createdAt: v.number(),
});

export const conversations = defineTable({
  // Chat conversations
  websiteId: v.id('websites'),
  userId: v.optional(v.string()), // End user ID (anonymous or logged in)
  sessionId: v.string(), // Unique session identifier
  metadata: v.object({
    url: v.string(),
    userAgent: v.string(),
    ip: v.optional(v.string()),
    referrer: v.optional(v.string()),
    screenResolution: v.optional(v.string()),
    timezone: v.string(),
  }),
  status: v.union(
    v.literal('active'),
    v.literal('resolved'),
    v.literal('archived')
  ),
  assignedTo: v.optional(v.id('users')), // Human agent assigned
  aiConfidenceScore: v.optional(v.number()), // Last AI confidence
  createdAt: v.number(),
  updatedAt: v.number(),
});

export const messages = defineTable({
  // Individual messages in conversations
  conversationId: v.id('conversations'),
  senderType: v.union(
    v.literal('user'),
    v.literal('ai'),
    v.literal('human')
  ),
  content: v.string(),
  audioUrl: v.optional(v.string()), // For audio messages
  transcription: v.optional(v.string()),
  metadata: v.object({
    isTrainingData: v.boolean(), // If this should be used for AI training
    aiConfidence: v.optional(v.number()),
    responseTimeMs: v.optional(v.number()),
    modelUsed: v.optional(v.string()),
  }),
  createdAt: v.number(),
  indexedAt: v.optional(v.number()), // For vector search
});

export const memories = defineTable({
  // Training data from human responses
  websiteId: v.id('websites'),
  originalMessage: v.string(),
  humanResponse: v.string(),
  context: v.object({
    url: v.string(),
    userMetadata: v.any(),
    conversationHistory: v.array(v.string()),
  }),
  usageCount: v.number(), // How many times used for training
  lastUsedAt: v.number(),
  createdAt: v.number(),
});

export const notifications = defineTable({
  // System notifications
  userId: v.id('users'),
  type: v.union(
    v.literal('new_conversation'),
    v.literal('human_escalation'),
    v.literal('subscription'),
    v.literal('system')
  ),
  title: v.string(),
  message: v.string(),
  data: v.any(), // Additional context
  channels: v.array(v.string()), // ['email', 'telegram', 'discord']
  status: v.union(
    v.literal('pending'),
    v.literal('sent'),
    v.literal('failed')
  ),
  createdAt: v.number(),
  sentAt: v.optional(v.number()),
});

export const audioUploads = defineTable({
  // Audio file management
  conversationId: v.id('conversations'),
  messageId: v.id('messages'),
  url: v.string(),
  storageProvider: v.union(v.literal('r2'), v.literal('s3')),
  transcriptionStatus: v.union(
    v.literal('pending'),
    v.literal('processing'),
    v.literal('completed'),
    v.literal('failed')
  ),
  transcriptionText: v.optional(v.string()),
  durationMs: v.number(),
  fileSize: v.number(),
  createdAt: v.number(),
});
```

### Indexes for Performance
```typescript
// convex/schema.ts - Index definitions
export const indexes = {
  conversations: [
    ['websiteId', 'status', 'createdAt'], // For admin dashboard
    ['websiteId', 'sessionId'], // For widget lookups
    ['assignedTo', 'status'], // For agent assignment
  ],
  messages: [
    ['conversationId', 'createdAt'], // Message history
    ['createdAt'], // Cleanup jobs
    ['senderType', 'createdAt'], // Analytics
  ],
  memories: [
    ['websiteId', 'lastUsedAt'], // Memory retrieval
    ['usageCount', 'createdAt'], // Popular memories
  ],
};
```

## 5. TECH STACK SELECTION

### Primary Stack: **Next.js (App Router)**
**Justification**:
1. **Fullstack Capabilities**: Built-in API routes, server components
2. **TypeScript Native**: Perfect for enterprise TypeScript requirements
3. **Real-time Ready**: Easy WebSocket integration
4. **Production Proven**: Vercel deployment, automatic scaling
5. **Admin Dashboard**: Perfect for complex SaaS interfaces

### Backend: **Convex**
**Why Convex over traditional backend**:
1. **Real-time by Default**: Built-in WebSocket connections
2. **Scheduled Functions**: Native cron job support
3. **Type-safe Database**: Automatic TypeScript generation
4. **Serverless Scale**: Automatic scaling per usage
5. **Simplified Architecture**: Single platform for data + functions

### Complementary Technologies:
- **UI**: Tailwind CSS + shadcn/ui (consistent, accessible components)
- **State Management**: Zustand (lightweight, TypeScript friendly)
- **Audio Processing**: Web Audio API + Opus encoding
- **AI Integration**: Claude API + OpenClaw MCP
- **File Storage**: Cloudflare R2 (S3 compatible, zero egress fees)
- **Payments**: Stripe (SaaS subscriptions)
- **Notifications**: Resend (email), Telegram Bot API, Discord Webhooks

### Stack Architecture:
```
┌─────────────────────────────────────────────────────────────┐
│                     Next.js (App Router)                    │
├──────────────┬────────────────┬─────────────────────────────┤
│   Admin App  │   Widget SDK   │        API Routes          │
│  (Dashboard) │ (TypeScript)   │  (Webhooks, Integrations)  │
└──────────────┴────────────────┴─────────────────────────────┘
                              │
                    ┌─────────▼─────────┐
                    │      Convex       │
                    ├───────────────────┤
                    │  Database + Functions │
                    │  Real-time + Schedulers│
                    └───────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
┌───────▼──────┐    ┌────────▼────────┐    ┌───────▼──────┐
│   Claude AI  │    │   Cloudflare R2 │    │    Stripe    │
│   OpenClaw   │    │   (Audio/Files) │    │ (Payments)   │
└──────────────┘    └─────────────────┘    └──────────────┘
```

## 6. AGENT CORE COMPETENCIES (MCP Skills Required)

### From Available Skills:
1. **react-best-practices** ✅
   - Next.js App Router optimization
   - Server Components vs Client Components strategy
   - Performance patterns (code splitting, image optimization)

2. **frontend-design** ✅
   - Admin dashboard UI/UX
   - Widget customization system
   - Responsive design for mobile/desktop

3. **multi-agent-patterns** ✅
   - AI + Human coordination system
   - Memory training pipeline
   - Conversation orchestration logic

4. **react-native-skills** ❌ (Not needed - web-only)
5. **receiving-code-review** ✅
   - Security audit implementation
   - Performance optimization reviews
   - Architecture consistency checks

### Additional Required Competencies:
6. **real-time-systems** (WebSocket management, connection pooling)
7. **audio-processing** (Web Audio API, Opus encoding, streaming)
8. **ai-integration** (Prompt engineering, context management, confidence scoring)
9. **saas-operations** (Multi-tenant architecture, billing logic, rate limiting)
10. **security-hardening** (API key validation, input sanitization, XSS prevention)

### Skill Implementation Plan:
```typescript
// Example: Multi-agent pattern implementation
class ConversationOrchestrator {
  async processMessage(message: Message): Promise<Response> {
    // Step 1: Check memory cache
    const memory = await this.memoryManager.findRelevantMemory(message);
    
    // Step 2: AI processing with memory context
    const aiResponse = await this.aiPipeline.generateResponse(message, memory);
    
    // Step 3: Confidence check
    if (aiResponse.confidence < this.confidenceThreshold) {
      // Step 4: Human escalation
      await this.notificationManager.notifyHuman(message.conversationId);
      return { type: 'human_pending', message: 'Agent will respond shortly' };
    }
    
    // Step 5: Store for potential training
    if (aiResponse.confidence > 0.9) {
      await this.memoryManager.queueForTraining(message, aiResponse);
    }
    
    return aiResponse;
  }
}
```

## 7. DEPLOYMENT & SCALING STRATEGY

### Infrastructure:
- **Primary**: Vercel (Next.js) + Convex (Backend)
- **Secondary**: Cloudflare (R2, CDN, DDoS protection)
- **Monitoring**: Vercel Analytics + Convex Dashboard
- **Logging**: Structured logs to Cloudflare Workers

### Scaling Triggers:
1. **< 100 conversations**: Single instance
2. **100-1000 conversations**: Auto-scale Convex functions
3. **> 1000 conversations**: Database sharding by website ID
4. **> 10,000 conversations**: Regional deployment (US/EU/APAC)

### Cost Optimization:
- **Free Tier**: 3 websites, 100 messages/month
- **Pro Tier**: $29/month - 10 websites, 1000 messages/month
- **Enterprise**: Custom pricing - Unlimited, SLA guarantees

## 8. SECURITY PROTOCOLS

### Data Protection:
1. **API Keys**: Hashed storage, never exposed to frontend
2. **User Data**: End-to-end encryption for sensitive metadata
3. **File Uploads**: Signed URLs with expiration
4. **Webhook Verification**: HMAC signatures

### Access Control:
1. **Widget**: Domain validation via API key
2. **Admin**: JWT + 2FA optional
3. **Database**: Row-level security in Convex
4. **Functions**: Permission validation per call

### Compliance:
- **GDPR**: Data export/deletion tools
- **CCPA**: Privacy controls
- **SOC2**: Planned for Enterprise tier

---

**NEXT STEP**: Execute `/check` to validate this blueprint against existing project structure, then proceed to Phase 1 implementation with detailed task breakdown.