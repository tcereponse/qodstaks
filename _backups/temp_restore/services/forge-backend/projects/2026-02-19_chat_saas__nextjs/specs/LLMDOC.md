# LLMDOC - Technical Context & Development Standards

## 1. Project Overview & Strategic Context

**Project:** `chat_saas`  
**Date:** 2026-02-19  
**Stack:** Next.js, Convex, React, TypeScript  
**Architecture:** Pentagon 5-Level Enterprise Model  
**Status:** MVP Development Phase

### 1.1. Core Problem & Solution
Traditional customer support is reactive, slow, and expensive. Our solution provides an AI-first human fallback system that delivers sub-100ms responses with seamless human escalation, creating a continuous training loop where every human response improves future AI performance.

### 1.2. Technical Vision
Build a scalable, real-time chat platform that:
1. Processes AI responses in <100ms
2. Supports 10,000 concurrent conversations
3. Maintains <500MB memory footprint per instance
4. Provides 99.9% widget uptime
5. Enables seamless human-AI handoff

## 2. Architectural Framework

### 2.1. Pentagon Architecture Compliance

**STRICT RULE:** All components must map to one of the five levels. No cross-level dependencies allowed.

#### Level 1: Central (Gateway)
- **Path:** `/apps/gateway`
- **Purpose:** Entry point, authentication, routing
- **Components:**
  - `GatewayController`: API routing with rate limiting
  - `AuthManager`: JWT validation and session management
  - `SecurityFilter`: XSS/SQL injection protection
  - `LoadBalancer`: Traffic distribution to Transmission nodes

#### Level 2: Transmission (Events)
- **Path:** `/apps/transmission`
- **Purpose:** Real-time event distribution
- **Components:**
  - `EventBus`: WebSocket connections with pub/sub
  - `MessageRouter`: Route messages to conversations
  - `NotificationDispatcher`: Push notifications
  - `WebhookEmitter`: External system integrations

#### Level 3: Substation (Logic)
- **Path:** `/apps/substation`
- **Purpose:** Business logic processing
- **Components:**
  - `AIPipeline`: Message → AI processing → Response
  - `MemoryManager`: Create/retrieve training memories
  - `ConversationOrchestrator`: Manage conversation flow
  - `AudioProcessor`: Handle audio recording/transcription

#### Level 4: Microgrid (Data)
- **Path:** `/apps/microgrid`
- **Purpose:** Data persistence and retrieval
- **Components:**
  - `ConversationStore`: Messages, sessions, metadata
  - `MemoryRepository`: Training data storage
  - `UserProfileCache`: Cached user data
  - `WebsiteConfigStore`: Per-site AI settings

#### Level 5: EndUser (State)
- **Path:** `/apps/widget`
- **Purpose:** Client-side state management
- **Components:**
  - `WidgetState`: Chat bubble state management
  - `SessionTracker`: User session data collection
  - `AudioRecorder`: Client-side audio capture
  - `ContextCollector`: Page metadata collection

### 2.2. Monorepo Structure Enforcement

```bash
chat_saas/
├── apps/
│   ├── widget/                 # Level 5: EndUser
│   ├── admin-dashboard/        # Admin interface
│   ├── gateway/                # Level 1: Central
│   ├── transmission/           # Level 2: Transmission
│   ├── substation/            # Level 3: Substation
│   └── microgrid/             # Level 4: Microgrid
├── packages/
│   ├── shared/                # Shared utilities
│   ├── types/                 # TypeScript definitions
│   └── ui/                    # Reusable UI components
├── services/                  # External service integrations
└── convex/                    # Database schemas and functions
```

## 3. Development Standards

### 3.1. TypeScript Standards

**STRICT RULE:** No `any` types allowed. Use proper interfaces and generics.

```typescript
// ✅ CORRECT: Proper typing with interfaces
interface ConversationMetadata {
  url: string;
  userAgent: string;
  ip?: string;
  referrer?: string;
  screenResolution?: string;
  timezone: string;
}

// ✅ CORRECT: Using generics for reusability
class Repository<T extends { id: string }> {
  async findById(id: string): Promise<T | null> {
    // Implementation
  }
}

// ❌ FORBIDDEN: Using 'any'
const processData = (data: any) => { /* Never do this */ }
```

### 3.2. React Component Standards

**STRICT RULE:** Functional components only. Use hooks properly.

```typescript
// ✅ CORRECT: Functional component with proper hooks
const ConversationList: React.FC<ConversationListProps> = ({ websiteId }) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Use useCallback for event handlers
  const handleSelect = useCallback((conversationId: string) => {
    // Handler logic
  }, []);
  
  // Use useMemo for expensive calculations
  const activeConversations = useMemo(() => {
    return conversations.filter(c => c.status === 'active');
  }, [conversations]);
  
  useEffect(() => {
    const loadConversations = async () => {
      try {
        const data = await fetchConversations(websiteId);
        setConversations(data);
      } catch (error) {
        console.error('Failed to load conversations:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadConversations();
  }, [websiteId]);
  
  if (loading) {
    return <LoadingSpinner />;
  }
  
  return (
    <div className="space-y-4">
      {activeConversations.map(conversation => (
        <ConversationCard
          key={conversation.id}
          conversation={conversation}
          onSelect={handleSelect}
        />
      ))}
    </div>
  );
};
```

### 3.3. Error Handling Standards

**STRICT RULE:** All async operations must have proper error handling.

```typescript
// ✅ CORRECT: Comprehensive error handling
class AIPipeline {
  async processMessage(message: Message): Promise<ProcessResult> {
    try {
      // Validate input
      if (!message.content?.trim()) {
        throw new ValidationError('Message content cannot be empty');
      }
      
      // Process with timeout
      const result = await Promise.race([
        this.aiService.generateResponse(message),
        new Promise((_, reject) => 
          setTimeout(() => reject(new TimeoutError('AI response timeout')), 5000)
        )
      ]);
      
      return {
        success: true,
        data: result,
        timestamp: Date.now()
      };
      
    } catch (error) {
      // Log error with context
      console.error('AI Pipeline Error:', {
        error,
        messageId: message.id,
        timestamp: Date.now()
      });
      
      // Return structured error
      return {
        success: false,
        error: this.normalizeError(error),
        fallbackToHuman: error instanceof TimeoutError
      };
    }
  }
  
  private normalizeError(error: unknown): PipelineError {
    if (error instanceof ValidationError) {
      return { type: 'validation', message: error.message };
    }
    if (error instanceof TimeoutError) {
      return { type: 'timeout', message: 'AI service timeout' };
    }
    return { type: 'unknown', message: 'Internal server error' };
  }
}
```

### 3.4. Performance Standards

**STRICT RULE:** All operations must meet latency requirements.

```typescript
// ✅ CORRECT: Performance-optimized implementation
class MessageRouter {
  private readonly messageCache = new Map<string, CachedMessage>();
  private readonly cacheTTL = 30000; // 30 seconds
  
  async routeMessage(message: IncomingMessage): Promise<RoutingResult> {
    const startTime = performance.now();
    
    // Check cache first
    const cacheKey = this.generateCacheKey(message);
    const cached = this.messageCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.cacheTTL) {
      return {
        ...cached.result,
        cached: true,
        processingTimeMs: performance.now() - startTime
      };
    }
    
    // Process new message
    const result = await this.processNewMessage(message);
    
    // Cache result
    this.messageCache.set(cacheKey, {
      result,
      timestamp: Date.now()
    });
    
    // Clean old cache entries
    this.cleanCache();
    
    return {
      ...result,
      cached: false,
      processingTimeMs: performance.now() - startTime
    };
  }
  
  private cleanCache(): void {
    const now = Date.now();
    for (const [key, value] of this.messageCache.entries()) {
      if (now - value.timestamp > this.cacheTTL) {
        this.messageCache.delete(key);
      }
    }
  }
}
```

## 4. Data Layer Standards

### 4.1. Convex Schema Standards

**STRICT RULE:** All tables must have proper indexes and validation.

```typescript
// convex/schema.ts
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  conversations: defineTable({
    websiteId: v.id('websites'),
    userId: v.optional(v.string()),
    sessionId: v.string(),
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
    assignedTo: v.optional(v.id('users')),
    aiConfidenceScore: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
  .index('by_website_status', ['websiteId', 'status', 'createdAt'])
  .index('by_session', ['sessionId'])
  .index('by_assigned', ['assignedTo', 'status']),
  
  messages: defineTable({
    conversationId: v.id('conversations'),
    senderType: v.union(
      v.literal('user'),
      v.literal('ai'),
      v.literal('human')
    ),
    content: v.string(),
    audioUrl: v.optional(v.string()),
    transcription: v.optional(v.string()),
    metadata: v.object({
      isTrainingData: v.boolean(),
      aiConfidence: v.optional(v.number()),
      responseTimeMs: v.optional(v.number()),
      modelUsed: v.optional(v.string()),
    }),
    createdAt: v.number(),
    indexedAt: v.optional(v.number()),
  })
  .index('by_conversation', ['conversationId', 'createdAt'])
  .index('by_training_data', ['metadata.isTrainingData', 'createdAt']),
});
```

### 4.2. Query Optimization Standards

```typescript
// convex/conversations.ts
import { query } from './_generated/server';

export const getActiveConversations = query({
  args: { websiteId: v.id('websites'), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    // Use index for efficient querying
    const conversations = await ctx.db
      .query('conversations')
      .withIndex('by_website_status', q => 
        q.eq('websiteId', args.websiteId).eq('status', 'active')
      )
      .order('desc')
      .take(args.limit || 50);
    
    // Eager load related messages
    const conversationsWithMessages = await Promise.all(
      conversations.map(async (conv) => {
        const messages = await ctx.db
          .query('messages')
          .withIndex('by_conversation', q => q.eq('conversationId', conv._id))
          .order('asc')
          .take(100); // Limit message history
        
        return {
          ...conv,
          messages
        };
      })
    );
    
    return conversationsWithMessages;
  },
});
```

## 5. Security Standards

### 5.1. Authentication & Authorization

```typescript
// packages/shared/auth.ts
export class AuthManager {
  private readonly jwtSecret: string;
  
  constructor() {
    this.jwtSecret = process.env.JWT_SECRET;
    if (!this.jwtSecret) {
      throw new Error('JWT_SECRET environment variable is required');
    }
  }
  
  async validateApiKey(apiKey: string): Promise<Website | null> {
    try {
      // Use parameterized query to prevent injection
      const website = await db.websites.findUnique({
        where: { apiKey },
        select: {
          id: true,
          domain: true,
          userId: true,
          aiSettings: true,
          customizations: true
        }
      });
      
      if (!website) {
        throw new AuthenticationError('Invalid API key');
      }
      
      return website;
    } catch (error) {
      console.error('API key validation failed:', error);
      return null;
    }
  }
  
  async generateWidgetToken(websiteId: string): Promise<string> {
    const payload = {
      websiteId,
      exp: Math.floor(Date.now() / 1000) + (60 * 60), // 1 hour expiry
      iat: Math.floor(Date.now() / 1000)
    };
    
    return jwt.sign(payload, this.jwtSecret, { algorithm: 'HS256' });
  }
  
  verifyWidgetToken(token: string): WidgetTokenPayload | null {
    try {
      return jwt.verify(token, this.jwtSecret) as WidgetTokenPayload;
    } catch (error) {
      console.error('Token verification failed:', error);
      return null;
    }
  }
}
```

### 5.2. Input Validation

```typescript
// packages/shared/validation.ts
import { z } from 'zod';

export const messageSchema = z.object({
  content: z.string()
    .min(1, 'Message cannot be empty')
    .max(5000, 'Message too long')
    .trim(),
  conversationId: z.string().uuid('Invalid conversation ID'),
  metadata: z.object({
    url: z.string().url('Invalid URL'),
    userAgent: z.string().min(1, 'User agent required'),
    screenResolution: z.string().optional(),
    timezone: z.string().min(1, 'Timezone required'),
  }).strict(),
  audioUrl: z.string().url('Invalid audio URL').optional(),
});

export const validateMessage = (data: unknown): ValidationResult => {
  try {
    const validated = messageSchema.parse(data);
    return { success: true, data: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        errors: error.errors.map(err => ({
          path: err.path.join('.'),
          message: err.message
        }))
      };
    }
    return {
      success: false,
      errors: [{ path: 'unknown', message: 'Validation failed' }]
    };
  }
};
```

## 6. Testing Standards

### 6.1. Unit Test Structure

```typescript
// __tests__/ai-pipeline.test.ts
import { AIPipeline } from '../apps/substation/ai-pipeline';
import { Message } from '../packages/types';

describe('AIPipeline', () => {
  let pipeline: AIPipeline;
  
  beforeEach(() => {
    pipeline = new AIPipeline();
  });
  
  describe('processMessage', () => {
    it('should process valid message successfully', async () => {
      const message: Message = {
        id: 'test-123',
        content: 'Hello, how can I help you?',
        conversationId: 'conv-123',
        senderType: 'user',
        createdAt: Date.now()
      };
      
      const result = await pipeline.processMessage(message);
      
      expect(result.success).toBe(true);
      expect(result.data).toHaveProperty('response');
      expect(result.data.responseTimeMs).toBeLessThan(100);
    });
    
    it('should handle empty message content', async () => {
      const message: Message = {
        id: 'test-124',
        content: '',
        conversationId: 'conv-123',
        senderType: 'user',
        createdAt: Date.now()
      };
      
      const result = await pipeline.processMessage(message);
      
      expect(result.success).toBe(false);
      expect(result.error.type).toBe('validation');
    });
    
    it('should timeout after 5 seconds', async () => {
      const message: Message = {
        id: 'test-125',
        content: 'Test message',
        conversationId: 'conv-123',
        senderType: 'user',
        createdAt: Date.now()
      };
      
      // Mock slow AI service
      jest.spyOn(pipeline['aiService'], 'generateResponse')
        .mockImplementation(() => new Promise(resolve => 
          setTimeout(() => resolve('response'), 6000)
        ));
      
      const result = await pipeline.processMessage(message);
      
      expect(result.success).toBe(false);
      expect(result.error.type).toBe('timeout');
      expect(result.fallbackToHuman).toBe(true);
    });
  });
});
```

### 6.2. Integration Test Structure

```typescript
// __tests__/integration/conversation-flow.test.ts
import { TestEnvironment } from '../test-utils';
import { ConversationOrchestrator } from '../../apps/substation/conversation-orchestrator';

describe('Conversation Flow Integration', () => {
  let env: TestEnvironment;
  let orchestrator: ConversationOrchestrator;
  
  beforeAll(async () => {
    env = await TestEnvironment.setup();
    orchestrator = new ConversationOrchestrator(env.db);
  });
  
  afterAll(async () => {
    await env.cleanup();
  });
  
  it('should create conversation and handle message flow', async () => {
    // Create test website
    const website = await env