# DEV_GUIDE.md - Live Support Chat

## 1. SETUP & INITIALIZATION

### Prerequisites
```bash
# System Requirements
Node.js 20+ | pnpm 9+ | Git 2.40+

# Install dependencies
pnpm install

# Environment Setup
cp .env.example .env.local
# Fill required values:
# - CONVEX_DEPLOY_KEY
# - OPENAI_API_KEY
# - ANTHROPIC_API_KEY (optional)
# - PINECONE_API_KEY (optional)
# - STRIPE_SECRET_KEY
```

### Database Initialization
```bash
# Initialize Convex development environment
pnpm convex dev

# Run schema migrations (if schema changes)
pnpm convex:push

# Seed development data
pnpm db:seed
```

### Development Servers
```bash
# Start all services in development mode
pnpm dev
# → Admin Dashboard: http://localhost:3000
# → Widget Gateway: http://localhost:3001
# → Convex Backend: http://localhost:3002

# Start specific services
pnpm dev:admin    # Admin dashboard only
pnpm dev:widget   # Widget gateway only
pnpm dev:convex   # Convex backend only
```

## 2. CODE STANDARDS

### TypeScript Configuration
```json
// tsconfig.json (root)
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### Naming Conventions
```typescript
// File Naming
components/WidgetChatBubble.tsx      // PascalCase for components
hooks/useConversationState.ts        // camelCase for hooks
lib/utils/format-timestamp.ts        // kebab-case for utilities
types/conversation.types.ts          // kebab-case for types

// Variable Naming
const visitorSession = {};           // Descriptive camelCase
const MAX_RETRY_COUNT = 3;           // UPPER_SNAKE_CASE for constants
type ConversationStatus = 'active' | 'resolved'; // PascalCase for types
interface IMessagePayload {}         // I-prefix for interfaces (optional)
```

### Import Order & Structure
```typescript
// 1. External dependencies
import React from 'react';
import { useQuery } from 'convex/react';

// 2. Internal modules
import { api } from '@/convex/_generated/api';

// 3. Relative imports
import { MessageBubble } from './MessageBubble';
import type { Message } from '../types';

// 4. CSS/Assets
import styles from './Chat.module.css';
```

### Error Handling Pattern
```typescript
// Always use typed errors
export class WidgetError extends Error {
  constructor(
    message: string,
    public code: 'WIDGET_INIT_FAILED' | 'NETWORK_ERROR' | 'AUTH_REQUIRED',
    public details?: unknown
  ) {
    super(message);
    this.name = 'WidgetError';
  }
}

// Usage pattern
try {
  await initializeWidget();
} catch (error) {
  if (error instanceof WidgetError) {
    // Handle specific widget errors
    logger.error(`WidgetError ${error.code}:`, error.details);
  } else {
    // Unexpected errors
    logger.error('Unexpected error:', error);
    throw new WidgetError(
      'Failed to initialize widget',
      'WIDGET_INIT_FAILED',
      error
    );
  }
}
```

## 3. ARCHITECTURE PATTERNS

### Adding a New Service (Level 3: Substation)
```typescript
// 1. Define the service interface
// packages/core/src/services/audio-processor/types.ts
export interface AudioProcessor {
  transcribe(audioBuffer: ArrayBuffer): Promise<TranscriptionResult>;
  compress(audioBuffer: ArrayBuffer, quality: AudioQuality): Promise<ArrayBuffer>;
  validateFormat(audioBuffer: ArrayBuffer): boolean;
}

// 2. Implement the service
// packages/core/src/services/audio-processor/impl.ts
export class WebAudioProcessor implements AudioProcessor {
  async transcribe(audioBuffer: ArrayBuffer): Promise<TranscriptionResult> {
    // Implementation using OpenAI Whisper API
  }
}

// 3. Register in dependency injection
// packages/core/src/container.ts
container.register<AudioProcessor>('AudioProcessor', {
  useClass: WebAudioProcessor
});

// 4. Create Convex mutation/action
// apps/convex/audio.ts
export const transcribeAudio = mutation({
  args: { audioId: v.id('audioFiles') },
  handler: async (ctx, args) => {
    const audioProcessor = container.resolve<AudioProcessor>('AudioProcessor');
    const result = await audioProcessor.transcribe(audioBuffer);
    await ctx.db.patch(args.audioId, { transcription: result.text });
  }
});
```

### Adding a New Feature Module
```bash
# Feature: Audio Messaging Support
# Follow this directory structure:
packages/
├── audio/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── hooks/         # Custom hooks
│   │   ├── services/      # Business logic
│   │   ├── types/         # TypeScript definitions
│   │   └── index.ts       # Public API
│   ├── package.json       # Module dependencies
│   └── tsconfig.json     # Module-specific config
```

### Real-time Event Pattern
```typescript
// 1. Define event schema
// packages/events/src/schemas/message.schema.ts
export const MessageSentSchema = z.object({
  conversationId: z.string(),
  messageId: z.string(),
  content: z.string(),
  senderType: z.enum(['visitor', 'operator', 'ai']),
  timestamp: z.number()
});

// 2. Create event emitter
// packages/events/src/emitters/message.emitter.ts
export class MessageEmitter {
  constructor(private convex: ConvexClient) {}
  
  async emitMessageSent(payload: z.infer<typeof MessageSentSchema>) {
    await this.convex.mutation(api.events.messageSent, payload);
  }
}

// 3. Subscribe to events
// apps/admin/components/ChatMonitor.tsx
const messages = useQuery(api.events.subscribeToMessages, {
  websiteId: currentWebsiteId
});

useEffect(() => {
  if (messages) {
    // Update UI in real-time
  }
}, [messages]);
```

## 4. SKILLS USAGE

### Skills Directory Structure
```bash
skills/
├── ai-orchestration/          # AI response generation
│   ├── intent-classifier/     # Classify user intent
│   ├── response-generator/    # Generate AI responses
│   └── fallback-detector/    # Detect when human needed
├── memory-management/         # Training data handling
│   ├── example-extractor/    # Extract training examples
│   ├── vector-embedder/      # Create embeddings
│   └── similarity-search/    # Find similar conversations
└── audio-processing/         # Audio message handling
    ├── transcriber/          # Speech-to-text
    ├── compressor/           # Audio compression
    └── validator/           # Format validation
```

### Creating a New Skill
```typescript
// skills/ai-orchestration/tone-adjuster/skill.ts
export interface ToneAdjusterSkill {
  name: 'tone-adjuster';
  description: 'Adjusts AI response tone based on conversation context';
  
  execute(context: SkillContext): Promise<SkillResult>;
}

export class ProfessionalToneAdjuster implements ToneAdjusterSkill {
  async execute(context: SkillContext): Promise<SkillResult> {
    const { message, conversationHistory, websiteSettings } = context;
    
    // Adjust tone based on website settings
    const tone = websiteSettings.aiSettings.tone;
    const adjustedMessage = this.adjustTone(message, tone);
    
    return {
      success: true,
      output: adjustedMessage,
      metadata: { adjustedTone: tone }
    };
  }
  
  private adjustTone(message: string, tone: string): string {
    // Implementation logic
  }
}

// Register the skill
// skills/registry.ts
export const skillRegistry = new SkillRegistry();
skillRegistry.register('tone-adjuster', new ProfessionalToneAdjuster());
```

### Using Skills in Business Logic
```typescript
// apps/convex/aiOrchestrator.ts
export const generateAIResponse = mutation({
  args: { conversationId: v.id('conversations'), message: v.string() },
  handler: async (ctx, args) => {
    // 1. Get conversation context
    const conversation = await ctx.db.get(args.conversationId);
    
    // 2. Execute skill pipeline
    const skills = skillRegistry.getPipeline('ai-response');
    
    const context: SkillContext = {
      message: args.message,
      conversationHistory: conversation.messages,
      websiteSettings: conversation.website.aiSettings
    };
    
    let result = { message: args.message };
    for (const skill of skills) {
      const skillResult = await skill.execute({ ...context, ...result });
      if (!skillResult.success) {
        throw new Error(`Skill ${skill.name} failed`);
      }
      result = { ...result, ...skillResult.output };
    }
    
    // 3. Return final response
    return result.message;
  }
});
```

## 5. DEPLOYMENT & CI/CD

### Environment Configuration
```bash
# Environment-specific files
.env.production      # Production values (never commit)
.env.staging        # Staging environment
.env.development    # Local development

# Required variables per environment
CONVEX_DEPLOY_KEY=           # Convex deployment key
OPENAI_API_KEY=              # OpenAI API key
DATABASE_URL=                # Primary database
REDIS_URL=                   # Redis cache
S3_ENDPOINT=                 # File storage
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
STRIPE_SECRET_KEY=           # Billing
```

### Deployment Pipeline
```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push:
    branches: [main, staging]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - run: pnpm install
      - run: pnpm test
      - run: pnpm type-check
      - run: pnpm lint

  deploy-staging:
    if: github.ref == 'refs/heads/staging'
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: pnpm deploy:staging
      - run: pnpm convex:deploy --env staging

  deploy-production:
    if: github.ref == 'refs/heads/main'
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: pnpm deploy:production
      - run: pnpm convex:deploy --env production
      - run: pnpm db:migrate:production
```

### Monitoring & Observability
```typescript
// Instrumentation setup
// packages/observability/src/instrumentation.ts
import { metrics, trace } from '@opentelemetry/api';

export function instrumentMutation<T extends AnyMutation>(
  mutation: T,
  name: string
): T {
  return async (ctx, args) => {
    const tracer = trace.getTracer('convex-mutations');
    return tracer.startActiveSpan(`mutation.${name}`, async (span) => {
      try {
        const result = await mutation(ctx, args);
        span.setStatus({ code: SpanStatusCode.OK });
        return result;
      } catch (error) {
        span.setStatus({ 
          code: SpanStatusCode.ERROR, 
          message: error.message 
        });
        span.recordException(error);
        throw error;
      } finally {
        span.end();
      }
    });
  };
}

// Usage in Convex mutations
export const sendMessage = instrumentMutation(
  mutation({
    args: { conversationId: v.id('conversations'), content: v.string() },
    handler: async (ctx, args) => {
      // Mutation logic
    }
  }),
  'sendMessage'
);
```

## 6. SECURITY GUIDELINES

### Authentication & Authorization
```typescript
// Middleware for multi-tenant isolation
// apps/admin/middleware.ts
export async function authMiddleware(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.redirect('/login');
  }
  
  // Verify website access
  const websiteId = request.nextUrl.searchParams.get('websiteId');
  if (websiteId) {
    const hasAccess = await verifyWebsiteAccess(
      session.user.id,
      websiteId
    );
    
    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Unauthorized access to website' },
        { status: 403 }
      );
    }
  }
  
  return NextResponse.next();
}
```

### Data Validation
```typescript
// Always validate at API boundaries
// packages/validation/src/schemas/widget.schema.ts
export const WidgetMessageSchema = z.object({
  conversationId: z.string().uuid(),
  content: z.string()
    .min(1, 'Message cannot be empty')
    .max(5000, 'Message too long'),
  attachments: z.array(
    z.object({
      type: z.enum(['image', 'audio', 'file']),
      url: z.string().url(),
      size: z.number().max(10 * 1024 * 1024) // 10MB max
    })
  ).max(5), // Max 5 attachments
  metadata: z.record(z.any()).optional()
}).strict(); // No extra fields allowed

// Usage in API route
export async function POST(request: Request) {
  const rawData = await request.json();
  const result = WidgetMessageSchema.safeParse(rawData);
  
  if (!result.success) {
    return Response.json(
      { errors: result.error.flatten() },
      { status: 400 }
    );
  }
  
  // Process valid data
  const validData = result.data;
}
```

## 7. PERFORMANCE OPTIMIZATION

### Widget Loading Optimization
```typescript
// packages/widget/src/loader.ts
export async function loadWidget(config: WidgetConfig) {
  // 1. Preload critical resources
  const preloads = [
    preloadFont('Inter', 'https://fonts.googleapis.com/css2?family=Inter'),
    preloadScript('/widget-runtime.js'),
    preloadStyle('/widget-styles.css')
  ];
  
  await Promise.all(preloads);
  
  // 2. Lazy load non-critical components
  const { initializeChat } = await import(
    /* webpackPrefetch: true */
    './chat/initialize'
  );
  
  // 3. Initialize with performance monitoring
  const perfMark = 'widget-initialize-start';
  performance.mark(perfMark);
  
  await initializeChat(config);
  
  performance.measure('widget-initialization', perfMark);
  
  // 4. Report metrics
  if (config.analytics) {
    reportPerformanceMetrics();
  }
}
```

### Database Query Optimization
```typescript
// Always use indexes for frequent queries
// convex/schema.ts
export const conversations = defineTable({
  websiteId: v.id('websites'),
  status: v.union(
    v.literal('active'),
    v.literal('resolved'),
    v.literal('archived')
  ),
  lastMessageAt: v.number(),
  // Define indexes for common query patterns
  indexes: [
    // Get active conversations for a website
    ['websiteId', 'status'],
    // Get recent conversations
    ['websiteId', 'lastMessageAt'],
    // Get conversations needing human attention
    ['websiteId', 'status', 'requiresHuman']
  ]
});

// Use efficient query patterns
export const getActiveConversations = query({
  args: { websiteId: v.id('websites') },
  handler: async (ctx, args) => {
    // Use index for efficient filtering
    return await ctx.db
      .query('conversations')
      .withIndex('by_website_status', (q) =>
        q.eq('websiteId', args.websiteId).eq('status', 'active')
      )
      .order('desc')
      .take(50); // Limit results
  }
});
```

## 8. TROUBLESHOOTING

### Common Issues & Solutions

**Issue: Widget fails to load**
```bash
# Check network requests
pnpm debug:widget

# Verify CORS configuration
curl -I https://api.yourdomain.com/widget/health

# Check browser console for errors
```

**Issue: Real-time updates not working**
```typescript
// Enable debug logging
localStorage.setItem('DEBUG', 'convex:*');

// Check subscription status
const convex = useConvex();
console.log('Convex connection:', convex.connectionState);
```

**Issue: AI responses slow**
```bash
# Check AI service latency
pnpm monitor:ai-latency

# Review rate limiting
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY"
```

### Development Tools
```bash
# Database inspection
pnpm convex:data   # View Convex data
pnpm convex:logs   # View mutation logs

# Performance profiling
pnpm profile:widget   # Widget performance
pnpm profile:api      # API endpoint performance

# Security audit
pnpm audit:deps       # Dependency vulnerabilities
pnpm audit:config     # Configuration security
```

---

*This guide is maintained by the DX team. Last updated: 2026-02-19*  
*For questions or updates, create an issue in the `dx-documentation` repository.*