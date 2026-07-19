# BLUEPRINT - LIVE SUPPORT CHAT

## 1. VISION & STRATEGIC POSITIONING

**Why This Exists:** Traditional customer support is slow, expensive, and inconsistent. Businesses struggle with 24/7 coverage while maintaining quality. This SaaS bridges the gap by providing an **AI-first, human-fallback** support system that learns from human interactions, creating a continuously improving support experience.

**Competitive Edge:**
1. **Hybrid Intelligence:** AI handles 80% of queries instantly; humans intervene only when needed, with their responses training the AI.
2. **Context-Aware Support:** Captures full user context (URL, screenshots, events) for personalized responses.
3. **Zero-Code Integration:** Simple script tag or React SDK for any website.
4. **Memory System:** Human responses become training data, creating a proprietary knowledge base per client.
5. **Real-time Admin Dashboard:** Live monitoring with full context visibility.

**Target Market:** SaaS companies, e-commerce stores, content creators, and any digital business needing scalable customer support.

## 2. CORE TECHNICAL OBJECTIVES

### Functional Requirements:
1. **Widget System:** Embeddable chat bubble with customizable appearance
2. **Real-time Messaging:** Sub-100ms message delivery between widget and admin
3. **Context Capture:** Automatic URL, event tracking, and screenshot capture
4. **AI Agent Pipeline:** Claude/OpenAI integration with conversation-aware responses
5. **Human Fallback:** Seamless handoff to human operators
6. **Memory Training:** Automatic saving of human responses as training data
7. **Admin Dashboard:** Live chat monitoring, user context viewing, AI settings
8. **Multi-tenant Support:** Separate data/configuration per website/client
9. **Audio Support:** Record, upload, transcribe, and display audio messages
10. **Scheduled Jobs:** Memory processing, notifications, cleanup tasks

### Non-Functional Requirements:
- **Latency:** <100ms for real-time messaging
- **Scalability:** Support 10,000+ concurrent conversations
- **Availability:** 99.9% uptime SLA
- **Security:** SOC2 compliance-ready architecture
- **Memory Hygiene:** Automatic cleanup of old conversations/data
- **Cross-platform:** Desktop + mobile responsive UI
- **Performance:** <3s initial widget load time

## 3. PENTAGON ARCHITECTURE (Enterprise 5-Level)

### Level 1: Central (Gateway)
- **Admin Dashboard:** Next.js App Router with real-time updates
- **Widget Gateway:** Edge-optimized API endpoints for widget communication
- **Authentication:** NextAuth.js with multi-tenant isolation
- **API Gateway:** Rate limiting, request validation, security headers

### Level 2: Transmission (Events)
- **Real-time Engine:** Convex subscriptions for live updates
- **Event Bus:** Convex mutations for state changes
- **Webhook Dispatcher:** External integrations (Stripe, Telegram, Discord)
- **Notification Queue:** Priority-based notification delivery

### Level 3: Substation (Logic)
- **AI Orchestrator:** Routes messages to AI/human based on rules
- **Memory Manager:** Stores/retrieves training examples
- **Conversation Router:** Multi-tenant conversation isolation
- **Audio Processor:** Handles upload, transcription, storage
- **Billing Engine:** Stripe integration with usage tracking

### Level 4: Microgrid (Data)
- **Convex Database:** Primary data store with real-time capabilities
- **Vector Store:** Pinecone/Weaviate for semantic memory search
- **File Storage:** R2/S3 for audio files and screenshots
- **Cache Layer:** Redis for session data and rate limiting

### Level 5: EndUser (State)
- **Widget State:** Client-side conversation state
- **User Session:** Browser session management
- **Local Cache:** Offline message queuing
- **UI State:** React state management across components

## 4. DATA MODELS (Convex Schema)

### Core Entities:

```typescript
// convex/schema.ts
export const users = defineTable({
  // System users (admin/operators)
  name: v.string(),
  email: v.string(),
  role: v.union(v.literal('admin'), v.literal('operator'), v.literal('owner')),
  websiteIds: v.array(v.id('websites')),
  stripeCustomerId: v.optional(v.string()),
  subscriptionTier: v.union(
    v.literal('free'),
    v.literal('pro'),
    v.literal('enterprise')
  ),
  createdAt: v.number(),
});

export const websites = defineTable({
  // Client websites using the widget
  ownerId: v.id('users'),
  domain: v.string(),
  name: v.string(),
  widgetConfig: v.object({
    primaryColor: v.string(),
    welcomeMessage: v.string(),
    avatarUrl: v.optional(v.string()),
    position: v.union(v.literal('bottom-right'), v.literal('bottom-left')),
  }),
  aiSettings: v.object({
    model: v.string(),
    temperature: v.number(),
    systemPrompt: v.string(),
    tone: v.string(),
  }),
  isActive: v.boolean(),
  createdAt: v.number(),
});

export const conversations = defineTable({
  // Chat conversations
  websiteId: v.id('websites'),
  visitorId: v.string(), // Anonymous or logged-in user ID
  status: v.union(
    v.literal('active'),
    v.literal('resolved'),
    v.literal('archived')
  ),
  metadata: v.object({
    url: v.string(),
    userAgent: v.string(),
    ip: v.optional(v.string()),
    country: v.optional(v.string()),
    referrer: v.optional(v.string()),
  }),
  assignedTo: v.optional(v.id('users')),
  lastMessageAt: v.number(),
  createdAt: v.number(),
});

export const messages = defineTable({
  // Individual messages
  conversationId: v.id('conversations'),
  senderType: v.union(
    v.literal('visitor'),
    v.literal('ai'),
    v.literal('human')
  ),
  content: v.string(),
  audioUrl: v.optional(v.string()),
  transcription: v.optional(v.string()),
  metadata: v.object({
    isTrainingExample: v.boolean(), // Human response saved as training
    aiConfidence: v.optional(v.number()),
    processingTime: v.optional(v.number()),
  }),
  createdAt: v.number(),
});

export const memories = defineTable({
  // Training examples from human responses
  websiteId: v.id('websites'),
  question: v.string(),
  answer: v.string(),
  context: v.object({
    url: v.optional(v.string()),
    tags: v.array(v.string()),
  }),
  usedCount: v.number(),
  lastUsedAt: v.number(),
  createdAt: v.number(),
});

export const events = defineTable({
  // User interaction events
  conversationId: v.id('conversations'),
  type: v.string(),
  data: v.any(),
  timestamp: v.number(),
});

export const notifications = defineTable({
  // System notifications
  userId: v.id('users'),
  type: v.union(
    v.literal('new_conversation'),
    v.literal('human_assistance'),
    v.literal('subscription')
  ),
  data: v.any(),
  channel: v.union(
    v.literal('email'),
    v.literal('telegram'),
    v.literal('discord')
  ),
  status: v.union(v.literal('pending'), v.literal('sent'), v.literal('failed')),
  sentAt: v.optional(v.number()),
  createdAt: v.number(),
});
```

## 5. TECH STACK SELECTION

**Primary Stack:** `nextjs` (Fullstack)
- **Justification:** 
  - App Router provides excellent real-time capabilities with Server Components
  - Built-in API routes for widget communication
  - Excellent TypeScript support aligns with strict typing requirements
  - Vercel deployment provides edge optimization for global widget delivery
  - Strong ecosystem for authentication, UI components, and state management

**Supporting Technologies:**
- **Backend:** Convex (real-time database + functions + schedulers)
- **AI:** Claude API + OpenAI for fallback
- **Audio:** Web Audio API + OpenAI Whisper
- **Storage:** Cloudflare R2 for files
- **Payments:** Stripe with usage-based billing
- **Notifications:** Resend (email), Telegram Bot API, Discord Webhooks
- **UI:** shadcn/ui + Tailwind CSS
- **Testing:** Vitest + Playwright
- **Monitoring:** Sentry + Logtail

**Why Not Other Stacks:**
- `t3-stack`: Excellent but Convex replaces tRPC+Prisma needs
- `turborepo-nest`: Overkill for this scope; Next.js API routes sufficient
- `expostack`: Mobile-first, but this is web-first SaaS

## 6. AGENT CORE COMPETENCIES

### Required Skills (MCP Servers):

1. **react-best-practices** (Critical)
   - Optimize Next.js App Router patterns
   - Implement React Server Components efficiently
   - Manage real-time state with Convex subscriptions
   - Optimize widget bundle size

2. **frontend-design** (Critical)
   - Design polished admin dashboard
   - Create customizable widget UI
   - Implement responsive chat interfaces
   - Design audio visualization components

3. **multi-agent-patterns** (Critical)
   - Design AI-human handoff system
   - Implement memory training pipeline
   - Create conversation routing logic
   - Coordinate scheduled jobs (Convex schedulers)

4. **coding-agent** (Supporting)
   - Generate TypeScript types from Convex schema
   - Implement AI integration patterns
   - Create audio processing pipeline
   - Generate test suites

### Skill Application Matrix:

| Module | Primary Skill | Secondary Skill |
|--------|---------------|-----------------|
| Widget SDK | react-best-practices | frontend-design |
| Admin Dashboard | frontend-design | react-best-practices |
| AI Pipeline | multi-agent-patterns | coding-agent |
| Real-time Engine | react-best-practices | multi-agent-patterns |
| Audio System | coding-agent | frontend-design |
| Scheduled Jobs | multi-agent-patterns | coding-agent |

## 7. IMPLEMENTATION PHASES

### Phase 1: Foundation (Week 1-2)
- Convex schema and database setup
- Next.js project with authentication
- Basic widget with real-time messaging
- Simple admin conversation list

### Phase 2: Core Features (Week 3-4)
- AI integration with Claude/OpenAI
- Human fallback system
- Context capture (URL, events)
- Memory training system

### Phase 3: Polish (Week 5-6)
- Audio recording/transcription
- Notification system
- Stripe integration
- Advanced admin features

### Phase 4: Scale (Week 7-8)
- Performance optimization
- Multi-tenant isolation
- Analytics dashboard
- API rate limiting

## 8. SECURITY CONSIDERATIONS

1. **Data Isolation:** Strict multi-tenant data separation at database level
2. **Input Validation:** Zod validation on all API endpoints
3. **Rate Limiting:** Per-website and per-IP rate limits
4. **Secret Management:** Environment variables only, never in client code
5. **XSS Prevention:** Sanitize all user-generated content
6. **CORS:** Strict origin validation for widget API
7. **Audit Logging:** All admin actions logged

## 9. DEPLOYMENT ARCHITECTURE

```
Vercel (Edge) → Cloudflare (CDN)
    ↓
Next.js App (Admin)
    ↓
Convex (Backend)
    ↑
Widget Clients → Edge API Routes
    ↓
R2 (Files)   Stripe   AI APIs
```

## 10. SUCCESS METRICS

- **Technical:** <100ms message latency, <3s widget load time
- **Business:** 80% AI resolution rate, 30% reduction in human support time
- **User:** <2min average response time, >4.5/5 satisfaction score

---

**NEXT STEP:** Begin with `/list` to load project context, then proceed to Phase 1 implementation with detailed file-by-file code generation following the Apex workflow methodology.