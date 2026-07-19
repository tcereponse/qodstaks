# LLMDOC - Technical Context & Development Standards

## 1. Project Identity & Strategic Context

**Project:** `live_support_chat`
**Date:** 2026-02-19
**Stack:** `nextjs` (Fullstack Monorepo)
**Lead AI Engineer:** Author of LLMDOC Standard

**Strategic Positioning:** This project implements an AI-first, human-fallback customer support SaaS. It distinguishes itself through a hybrid intelligence model where AI handles routine queries and learns from human interventions, creating a self-improving support system. The architecture is designed for enterprise-scale multi-tenancy with real-time capabilities.

**Core Innovation:** The proprietary "Memory System" where human operator responses automatically become training data, creating a continuously evolving, client-specific knowledge base.

## 2. Architectural Mandates & Pentagon Compliance

### 2.1 Canonical Structure Enforcement
```json
{
  "monorepo": true,
  "apps": ["admin-dashboard", "widget-gateway"],
  "packages": ["ui", "shared-types", "convex-helpers"],
  "services": [],
  "rootFiles": ["package.json", "turbo.json", "convex.json"],
  "dbEngine": "convex",
  "authStrategy": "nextauth"
}
```

### 2.2 Pentagon Architecture Implementation

#### **Level 1: Central (Gateway)**
- **Path:** `/apps/admin-dashboard`
- **Components:**
  - Next.js 15 App Router with React Server Components
  - API Routes: `/apps/admin-dashboard/app/api/`
  - Authentication: NextAuth.js with multi-tenant session isolation
  - Edge Middleware: Rate limiting, CORS, security headers
- **Key Files:**
  - `/apps/admin-dashboard/middleware.ts` - Global request handling
  - `/apps/admin-dashboard/app/api/widget/route.ts` - Widget communication endpoint
  - `/apps/admin-dashboard/app/auth/[...nextauth]/route.ts` - Auth configuration

#### **Level 2: Transmission (Events)**
- **Path:** `/packages/convex-helpers`
- **Components:**
  - Convex Subscriptions: Real-time conversation updates
  - Event Bus: Convex mutations for state synchronization
  - Webhook Dispatcher: External service integrations
- **Key Files:**
  - `/packages/convex-helpers/src/events.ts` - Event type definitions and dispatchers
  - `/packages/convex-helpers/src/webhooks.ts` - Stripe, Telegram, Discord integrations
  - `/convex/notifications.ts` - Priority-based notification system

#### **Level 3: Substation (Logic)**
- **Path:** `/convex/`
- **Components:**
  - AI Orchestrator: Message routing logic
  - Memory Manager: Training data storage/retrieval
  - Audio Processor: Upload, transcription, storage pipeline
  - Billing Engine: Stripe integration with metered billing
- **Key Files:**
  - `/convex/aiOrchestrator.ts` - AI/human routing decisions
  - `/convex/memoryManager.ts` - Vector store operations
  - `/convex/audioProcessor.ts` - Whisper API integration
  - `/convex/billing.ts` - Usage tracking and subscription management

#### **Level 4: Microgrid (Data)**
- **Path:** `/convex/schema.ts`
- **Components:**
  - Convex Database: Primary transactional store
  - Vector Store: Pinecone/Weaviate for semantic search
  - File Storage: Cloudflare R2 for audio/screenshots
  - Cache Layer: Redis via Upstash for sessions
- **Key Files:**
  - `/convex/schema.ts` - Complete data model (as defined in blueprint)
  - `/convex/vectorStore.ts` - Memory search operations
  - `/convex/fileStorage.ts` - R2/S3 abstraction layer

#### **Level 5: EndUser (State)**
- **Path:** `/apps/widget-gateway` and client-side
- **Components:**
  - Widget State: React Context + Zustand for conversation state
  - User Session: Browser localStorage + cookies
  - Local Cache: IndexedDB for offline queuing
  - UI State: Component-level state management
- **Key Files:**
  - `/apps/widget-gateway/src/lib/state/conversationStore.ts` - Zustand store
  - `/apps/widget-gateway/src/lib/storage/offlineQueue.ts` - IndexedDB wrapper
  - `/packages/shared-types/src/widget-state.ts` - Shared type definitions

## 3. Operational Rules & Quality Standards

### 3.1 Zero Todo Policy
- All code must be production-ready upon commit
- No `// TODO:` or `// FIXME:` comments allowed
- Unimplemented features must be feature-flagged or removed
- Example of proper implementation:
```typescript
// ❌ FORBIDDEN
function processMessage() {
  // TODO: Implement error handling
  return aiResponse;
}

// ✅ REQUIRED
function processMessage(): Result<AiResponse, AppError> {
  try {
    const response = await aiClient.generate();
    return { success: true, data: response };
  } catch (error) {
    return { 
      success: false, 
      error: new AppError('AI_PROCESSING_FAILED', error) 
    };
  }
}
```

### 3.2 Error Handling as First-Class Citizen
**Error Hierarchy:**
```typescript
// /packages/shared-types/src/errors.ts
export class AppError extends Error {
  constructor(
    public code: ErrorCode,
    public originalError?: unknown,
    public context?: Record<string, unknown>
  ) {
    super(getErrorMessage(code));
    this.name = 'AppError';
  }
}

export type ErrorCode = 
  | 'AI_SERVICE_UNAVAILABLE'
  | 'RATE_LIMIT_EXCEEDED'
  | 'INVALID_WIDGET_CONFIG'
  | 'AUDIO_PROCESSING_FAILED'
  | 'MEMORY_STORE_ERROR';

export function handleError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof Error) return new AppError('UNKNOWN_ERROR', error);
  return new AppError('UNKNOWN_ERROR', new Error(String(error)));
}
```

**Error Recovery Patterns:**
1. **Retry with Exponential Backoff:** For transient failures
2. **Graceful Degradation:** Fallback to simpler functionality
3. **User-Friendly Messages:** Never expose stack traces
4. **Automatic Logging:** All errors logged to monitoring service

### 3.3 Performance Standards
- **Widget Load Time:** < 3 seconds (Lighthouse Performance ≥ 90)
- **API Response:** < 100ms for 95th percentile
- **Real-time Updates:** < 200ms latency
- **Bundle Size:** < 150KB gzipped for widget
- **Memory Usage:** < 50MB for admin dashboard

## 4. Development Protocols & SOP Management

### 4.1 Nexus Protocol Implementation

#### **/SOP/solutions_fournies**
```
Location: /.tiger/SOP/solutions_fournies.md
Purpose: Document implemented solutions and patterns
Update Frequency: After each major feature completion
```

**Current Solutions:**
1. **Multi-tenant Data Isolation:** Implemented via Convex table indexes on `websiteId`
2. **Real-time Subscription Scaling:** Using Convex paginated subscriptions with cursor-based loading
3. **Audio Processing Pipeline:** Web Audio API → R2 upload → Whisper transcription → Convex storage
4. **Memory Vector Search:** Pinecone integration with incremental indexing
5. **Offline Message Queue:** IndexedDB with automatic sync on reconnect

#### **/SOP/erreurs_rencontrees**
```
Location: /.tiger/SOP/erreurs_rencontrees.md
Purpose: Document encountered errors and resolutions
Update Frequency: After each production incident
```

**Error Resolution Protocol:**
1. **Immediate:** Log error with full context
2. **Containment:** Isolate affected functionality
3. **Diagnosis:** Root cause analysis using error codes
4. **Resolution:** Implement fix with regression tests
5. **Documentation:** Update SOP with prevention measures

### 4.2 Skills Integration Protocol
**Reference:** `/.tiger/SKILLS_MAP.md`

**Specialized Task Assignments:**
- **AI/ML Tasks:** `@ai-engineer` - Memory system, prompt engineering
- **Real-time Systems:** `@convex-expert` - Subscription optimization, event handling
- **Audio Processing:** `@audio-specialist` - Web Audio API, Whisper integration
- **Security:** `@security-lead` - Multi-tenant isolation, data encryption
- **Performance:** `@perf-engineer` - Bundle optimization, latency reduction

**Skill Validation Requirements:**
1. Complete assigned training module in `/skills/` directory
2. Pass skill assessment with ≥ 90% score
3. Implement one feature using the skill
4. Peer review by skill owner

### 4.3 Project Memory & Decision Log
**Reference:** `/.tiger/PULSE.md`

**Decision Log Format:**
```markdown
## [YYYY-MM-DD] Decision: [Brief Title]

**Context:** [Why decision was needed]
**Options Considered:** 
1. [Option A] - [Pros/Cons]
2. [Option B] - [Pros/Cons]
**Decision:** [Chosen option with rationale]
**Responsible:** [@username]
**Status:** [Implemented|Pending|Rejected]
**Impact:** [Expected outcome]
```

**Recent Decisions:**
1. **2026-02-18:** Chose Convex over tRPC+Prisma for real-time capabilities
2. **2026-02-17:** Selected Cloudflare R2 over S3 for zero egress costs
3. **2026-02-16:** Implemented Zustand over Redux for widget state management

## 5. Code Standards & Implementation Patterns

### 5.1 TypeScript Strict Compliance
```typescript
// /packages/shared-types/src/index.ts

// Never use 'any' - use explicit types or unknown
export interface Message {
  id: string;
  conversationId: string;
  senderType: 'visitor' | 'ai' | 'human';
  content: string;
  audioUrl?: string; // Optional properties marked with ?
  metadata: {
    isTrainingExample: boolean;
    aiConfidence?: number;
    processingTime?: number;
  };
  createdAt: number;
}

// Use discriminated unions for state management
export type ConversationStatus = 
  | { type: 'active'; assignedTo: string }
  | { type: 'resolved'; resolvedAt: number }
  | { type: 'archived'; archivedAt: number };

// Generic utilities for reusability
export type Result<T, E = AppError> = 
  | { success: true; data: T }
  | { success: false; error: E };
```

### 5.2 React Component Standards
```typescript
// /apps/admin-dashboard/components/conversation/ChatWindow.tsx
import { useConversation } from '@/lib/hooks/useConversation';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

interface ChatWindowProps {
  conversationId: string;
  onClose: () => void;
}

export function ChatWindow({ conversationId, onClose }: ChatWindowProps) {
  const { 
    messages, 
    isLoading, 
    error,
    sendMessage 
  } = useConversation(conversationId);

  if (error) {
    return <ErrorMessage error={error} onRetry={() => window.location.reload()} />;
  }

  return (
    <ErrorBoundary fallback={<ChatWindowFallback />}>
      <div className="flex flex-col h-full">
        <ConversationHeader conversationId={conversationId} onClose={onClose} />
        <MessageList messages={messages} isLoading={isLoading} />
        <MessageInput onSend={sendMessage} disabled={isLoading} />
      </div>
    </ErrorBoundary>
  );
}
```

### 5.3 Convex Function Patterns
```typescript
// /convex/messages.ts
import { mutation, query } from './_generated/server';
import { v } from 'convex/values';
import { handleError } from '../packages/shared-types/src/errors';

export const sendMessage = mutation({
  args: {
    conversationId: v.id('conversations'),
    content: v.string(),
    senderType: v.union(v.literal('visitor'), v.literal('ai'), v.literal('human')),
    audioUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    try {
      // 1. Validate conversation exists and is active
      const conversation = await ctx.db.get(args.conversationId);
      if (!conversation || conversation.status !== 'active') {
        throw new Error('Conversation not found or inactive');
      }

      // 2. Create message record
      const messageId = await ctx.db.insert('messages', {
        conversationId: args.conversationId,
        senderType: args.senderType,
        content: args.content,
        audioUrl: args.audioUrl,
        metadata: {
          isTrainingExample: args.senderType === 'human',
          aiConfidence: null,
          processingTime: null,
        },
        createdAt: Date.now(),
      });

      // 3. Update conversation last message timestamp
      await ctx.db.patch(args.conversationId, {
        lastMessageAt: Date.now(),
      });

      // 4. Trigger AI response if from visitor
      if (args.senderType === 'visitor') {
        await ctx.scheduler.runAfter(0, 'convex/aiOrchestrator:processMessage', {
          conversationId: args.conversationId,
          messageId,
        });
      }

      return { success: true, messageId };
    } catch (error) {
      console.error('Failed to send message:', error);
      return { 
        success: false, 
        error: handleError(error).code 
      };
    }
  },
});
```

### 5.4 AI Integration Patterns
```typescript
// /convex/aiOrchestrator.ts
import { internalAction } from './_generated/server';
import { v } from 'convex/values';
import { ClaudeClient } from '../lib/ai/claude';
import { searchMemories } from './memoryManager';

export const processMessage = internalAction({
  args: {
    conversationId: v.id('conversations'),
    messageId: v.id('messages'),
  },
  handler: async (ctx, args) => {
    // 1. Get conversation context
    const conversation = await ctx.runQuery(
      'conversations:getById',
      { id: args.conversationId }
    );
    
    // 2. Retrieve relevant memories
    const memories = await searchMemories(
      conversation.websiteId,
      args.messageContent,
      3 // top 3 relevant memories
    );

    // 3. Construct AI prompt with context
    const prompt = buildPrompt({
      conversationHistory: await getRecentMessages(args.conversationId),
      websiteContext: conversation.metadata,
      relevantMemories: memories,
      aiSettings: conversation.website.aiSettings,
    });

    // 4. Generate response with fallback
    let response;
    try {
      response = await ClaudeClient.generate(prompt);
    } catch (error) {
      // Fallback to OpenAI
      response = await OpenAIClient.generate(prompt);
    }

    // 5. Save AI response
    await ctx.runMutation('messages:send', {
      conversationId: args.conversationId,
      content: response.content,
      senderType: 'ai',
      metadata: {
        isTrainingExample: false,
        aiConfidence: response.confidence,
        processingTime: response.processingTime,
      },
    });

    // 6. Log for analytics
    await ctx.runMutation('events:create', {
      conversationId: args.conversationId,
      type: 'ai_response_generated',
      data: {
        model: response.model,
        latency: response.processingTime,
        confidence: response.confidence,
      },
      timestamp: Date.now(),
    });
  },
});
```

## 6. Security & Compliance Standards

### 6.1 Multi-tenant Data Isolation
```typescript
// /convex/auth.ts
export const withWebsiteAuth = query({
  args: { websiteId: v.id('websites') },
  handler: async (ctx, args) => {
    // Verify user has access to this website
    const user = await ctx.auth.getUserIdentity();
    if (!user) throw new Error('Not authenticated');
    
    const website = await ctx.db.get(args.websiteId);
    if (!website) throw new Error('Website not found');
    
    // Check if user is owner or has access
    const userRecord = await ctx.db
      .query('users')
      .withIndex('by_email', q => q.eq('email', user.email!))
      .first();
      
    if (!userRecord || !userRecord.websiteIds.includes(args.websiteId)) {
      throw new Error('Unauthorized access to website');
    }
    
    return { user: userRecord, website };
  },
});

// Usage in all website-specific queries
export const getWebsiteConversations = query({
  args: { websiteId: v.id('websites') },
  handler: async (ctx, args) => {
    const { website } = await withWebsiteAuth(ctx, args);
    
    return await ctx.db
      .query('conversations')
      .withIndex('by_website', q => q.eq('websiteId', website._id))
      .collect();
  },
});
```

### 6.2 Data Encryption & Privacy
- **PII Encryption:** All visitor IPs, emails encrypted at rest
- **GDPR Compliance:** Data retention policies (30 days for conversations)
- **SOC2 Ready:** Audit logging for all data access
- **Secure File Uploads:** Signed URLs for R2 uploads with expiration

## 7. Testing & Quality Assurance

### 7.1 Test Pyramid Implementation
```
Level 1: Unit Tests (70%)
  - /apps