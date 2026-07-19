# DEV_GUIDE.md - SAAS CONVEX Implementation Guide

## 1. SETUP & INITIALIZATION

### Prerequisites
```bash
# System Requirements
Node.js 20+ | pnpm 8+ | Convex CLI | Stripe CLI (for webhooks)

# Install Dependencies
pnpm install

# Environment Setup
cp .env.example .env.local
# Required variables:
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-here
CONVEX_DEPLOYMENT=your-deployment-url
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
STRIPE_SECRET_KEY=sk_live_...
```

### Database Initialization
```bash
# Initialize Convex
pnpm convex dev
# Deploy schema and functions
pnpm convex deploy

# Run migrations (if needed)
pnpm convex:migrate
```

### Development Server
```bash
# Start development environment
pnpm dev
# Access:
# - App: http://localhost:3000
# - Convex Dashboard: http://localhost:6789
# - Stripe Webhook: stripe listen --forward-to localhost:3000/api/webhook/stripe
```

## 2. CODE STANDARDS

### TypeScript Configuration
```json
// tsconfig.json - Strict Mode Enforcement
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
components/WidgetProvider.tsx        // PascalCase for components
lib/utils/format-date.ts            // kebab-case for utilities
convex/agents/orchestrator.ts       // camelCase for functions

// Variable Naming
const userSession = {};             // camelCase for variables
type ConversationState = {};         // PascalCase for types
const MAX_RETRIES = 3;              // UPPER_SNAKE_CASE for constants

// Function Naming
export async function processMessage() {}  // verbNoun pattern
export const useConversation = () => {}    // use prefix for hooks
```

### PR Standards
```markdown
## PR Title Format
feat: Add audio transcription support
fix: Resolve widget loading race condition
refactor: Optimize Convex query patterns

## PR Checklist
- [ ] TypeScript strict mode passes
- [ ] All new files have proper JSDoc comments
- [ ] Convex functions include proper validation
- [ ] Added/updated tests for new functionality
- [ ] Updated relevant documentation
- [ ] No console.log statements in production code
```

## 3. ARCHITECTURE PATTERNS

### Adding a New Service
```typescript
// 1. Define Service Interface
// lib/services/audio/types.ts
export interface AudioService {
  transcribe(buffer: ArrayBuffer): Promise<Transcription>;
  processRecording(sessionId: string): Promise<void>;
}

// 2. Implement Service
// lib/services/audio/whisper-service.ts
export class WhisperAudioService implements AudioService {
  constructor(private config: AudioConfig) {}
  
  async transcribe(buffer: ArrayBuffer): Promise<Transcription> {
    // Implementation using OpenAI Whisper
  }
}

// 3. Register in Service Container
// lib/services/container.ts
export const services = {
  audio: new WhisperAudioService(config),
  // ... other services
};
```

### Adding a New Feature Module
```typescript
// Step 1: Define Convex Schema
// convex/schema.ts
export default defineSchema({
  // ... existing tables
  audioRecordings: defineTable({
    sessionId: v.id("conversationSessions"),
    audioUrl: v.string(),
    transcription: v.optional(v.string()),
    duration: v.number(),
    processedAt: v.optional(v.number()),
  }).index("by_session", ["sessionId"]),
});

// Step 2: Create Convex Functions
// convex/audio/recording.ts
export const startRecording = mutation({
  args: { sessionId: v.id("conversationSessions") },
  handler: async (ctx, args) => {
    // Business logic
  },
});

// Step 3: Create Frontend Components
// components/audio/AudioRecorder.tsx
export function AudioRecorder({ sessionId }: { sessionId: string }) {
  const startRecording = useMutation(api.audio.startRecording);
  // Component implementation
}

// Step 4: Add to Admin Dashboard
// app/(dashboard)/conversations/[id]/page.tsx
export default function ConversationPage() {
  return (
    <div>
      <ConversationMessages />
      <AudioRecorder />
    </div>
  );
}
```

### Event-Driven Architecture Pattern
```typescript
// 1. Define Event Type
// lib/events/types.ts
export type ConversationEvent = 
  | { type: "message.created"; payload: MessagePayload }
  | { type: "agent.assigned"; payload: AgentPayload };

// 2. Create Event Handler
// lib/events/handlers/notification-handler.ts
export class NotificationEventHandler {
  async handle(event: ConversationEvent) {
    switch (event.type) {
      case "message.created":
        await this.notifyAgents(event.payload);
        break;
      case "agent.assigned":
        await this.notifyUser(event.payload);
        break;
    }
  }
}

// 3. Dispatch Event
// convex/conversations/messages.ts
export const sendMessage = mutation({
  handler: async (ctx, args) => {
    const message = await ctx.db.insert("messages", args);
    
    // Emit event
    await ctx.scheduler.runAfter(0, internal.events.emit, {
      type: "message.created",
      payload: { messageId: message._id },
    });
    
    return message;
  },
});
```

## 4. SKILLS USAGE

### Creating a New Skill
```typescript
// skills/weather/weather-skill.ts
export const weatherSkill = {
  name: "weather",
  description: "Get current weather for a location",
  
  // Define input schema
  inputSchema: z.object({
    location: z.string(),
    unit: z.enum(["celsius", "fahrenheit"]).default("celsius"),
  }),
  
  // Implementation
  execute: async (input: { location: string; unit: string }) => {
    const response = await fetch(
      `https://api.weatherapi.com/v1/current.json?key=${process.env.WEATHER_API_KEY}&q=${input.location}`
    );
    const data = await response.json();
    
    return {
      temperature: data.current.temp_c,
      condition: data.current.condition.text,
      location: data.location.name,
    };
  },
  
  // Response formatting
  formatResponse: (result: any) => {
    return `The current temperature in ${result.location} is ${result.temperature}°C with ${result.condition}.`;
  },
};

// Register in skills index
// skills/index.ts
export const skills = {
  weather: weatherSkill,
  // ... other skills
};
```

### Using Skills in AI Agents
```typescript
// convex/agents/orchestrator.ts
export const processUserMessage = mutation({
  handler: async (ctx, { message, sessionId }) => {
    // 1. Check if skill is needed
    const skillDetection = await detectRequiredSkill(message);
    
    if (skillDetection.requiresSkill) {
      // 2. Execute skill
      const skill = skills[skillDetection.skillName];
      const result = await skill.execute(skillDetection.params);
      
      // 3. Format response with skill result
      const response = await generateResponseWithSkill(message, result);
      
      return {
        type: "ai_response",
        content: response,
        skillUsed: skillDetection.skillName,
      };
    }
    
    // 4. Standard AI response
    return await generateStandardResponse(message);
  },
});
```

### Skill Configuration
```typescript
// skills/config/weather-config.ts
export const weatherConfig = {
  enabled: true,
  apiKey: process.env.WEATHER_API_KEY,
  cacheDuration: 300, // 5 minutes
  allowedLocations: ["global"], // or specific countries
};

// Environment variables
WEATHER_API_KEY=your-api-key-here
SKILL_WEATHER_ENABLED=true
```

## 5. DEPLOYMENT & CI/CD

### Deployment Pipeline
```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - run: pnpm install
      - run: pnpm test
      - run: pnpm type-check

  deploy-convex:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - run: pnpm install
      - run: pnpm convex deploy --prod

  deploy-vercel:
    needs: [test, deploy-convex]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

### Environment-Specific Configuration
```typescript
// lib/config/environment.ts
export const environment = {
  development: {
    convexUrl: process.env.CONVEX_URL!,
    aiProvider: "openai",
    cacheEnabled: false,
  },
  production: {
    convexUrl: process.env.CONVEX_URL!,
    aiProvider: "anthropic", // More reliable for production
    cacheEnabled: true,
    rateLimiting: {
      messages: 10, // per minute
      uploads: 5, // per minute
    },
  },
  staging: {
    convexUrl: process.env.CONVEX_STAGING_URL!,
    aiProvider: "openai",
    cacheEnabled: true,
  },
};

// Usage
const config = environment[process.env.NODE_ENV || "development"];
```

### Monitoring & Observability
```typescript
// lib/monitoring/telemetry.ts
export class TelemetryService {
  static trackEvent(event: string, properties?: Record<string, any>) {
    // Send to Convex for real-time analytics
    void fetch(`${process.env.CONVEX_URL}/trackEvent`, {
      method: "POST",
      body: JSON.stringify({ event, properties }),
    });
    
    // Log for debugging
    if (process.env.NODE_ENV === "development") {
      console.log(`[Telemetry] ${event}`, properties);
    }
  }
}

// Usage in components
useEffect(() => {
  TelemetryService.trackEvent("widget.loaded", {
    siteId: props.siteId,
    loadTime: performance.now() - startTime,
  });
}, []);
```

### Database Migration Strategy
```typescript
// convex/migrations/001-add-audio-support.ts
export default migration({
  description: "Add audio recording support",
  
  async up(ctx) {
    // Create new table
    await ctx.db.createTable("audioRecordings", {
      sessionId: { type: "string", indexed: true },
      audioUrl: { type: "string" },
      duration: { type: "number" },
    });
    
    // Add column to existing table
    await ctx.db.addColumn("conversationSessions", "hasAudio", {
      type: "boolean",
      defaultValue: false,
    });
  },
  
  async down(ctx) {
    // Rollback logic
    await ctx.db.dropTable("audioRecordings");
    await ctx.db.removeColumn("conversationSessions", "hasAudio");
  },
});
```

## 6. SECURITY GUIDELINES

### Authentication & Authorization
```typescript
// middleware.ts
export async function middleware(request: NextRequest) {
  // 1. Check authentication
  const session = await getServerSession(authOptions);
  
  if (!session && request.nextUrl.pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  
  // 2. Check tenant access
  const tenantId = request.headers.get("x-tenant-id");
  if (tenantId && !await hasTenantAccess(session.user.id, tenantId)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  
  return NextResponse.next();
}

// Convex function authorization
// convex/_shared/auth.ts
export const requireAuth = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthorized");
    }
    
    // Additional tenant checks
    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) => q.eq("tokenIdentifier", identity.tokenIdentifier))
      .unique();
    
    if (!user) {
      throw new Error("User not found");
    }
    
    return user;
  },
});
```

### Data Validation
```typescript
// lib/validation/schemas.ts
export const messageSchema = z.object({
  content: z.string().min(1).max(5000),
  sessionId: z.string().uuid(),
  attachments: z.array(
    z.object({
      url: z.string().url(),
      type: z.enum(["image", "document", "audio"]),
      size: z.number().max(10 * 1024 * 1024), // 10MB max
    })
  ).max(5), // Max 5 attachments
});

// Usage in Convex
export const sendMessage = mutation({
  args: {
    content: v.string(),
    sessionId: v.id("conversationSessions"),
    attachments: v.optional(v.array(v.object({
      url: v.string(),
      type: v.string(),
      size: v.number(),
    }))),
  },
  handler: async (ctx, args) => {
    // Validate with Zod
    const validated = messageSchema.parse(args);
    
    // Additional business logic validation
    if (await isRateLimited(ctx, args.sessionId)) {
      throw new Error("Rate limit exceeded");
    }
    
    // Process message
    return await processMessage(ctx, validated);
  },
});
```

## 7. PERFORMANCE OPTIMIZATION

### Convex Query Optimization
```typescript
// Good: Use indexes and pagination
export const getConversations = query({
  args: { tenantId: v.string(), cursor: v.optional(v.string()) },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("conversations")
      .withIndex("by_tenant_created", (q) =>
        q.eq("tenantId", args.tenantId)
      )
      .order("desc")
      .paginate({ cursor: args.cursor, numItems: 50 }); // Paginate for performance
  },
});

// Bad: Avoid full table scans
export const getAllMessages = query({
  handler: async (ctx) => {
    // This scans entire table - inefficient!
    return await ctx.db.query("messages").collect();
  },
});
```

### Frontend Performance
```typescript
// components/ConversationList.tsx
export function ConversationList({ tenantId }: { tenantId: string }) {
  // Use Convex's real-time queries efficiently
  const conversations = useQuery(api.conversations.list, { tenantId });
  
  // Virtualize long lists
  return (
    <VirtualList
      items={conversations || []}
      renderItem={(conversation) => (
        <ConversationItem
          key={conversation._id}
          conversation={conversation}
        />
      )}
    />
  );
}

// Optimize widget loading
// public/widget.js
(function() {
  // Load critical CSS first
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = 'https://cdn.yourdomain.com/widget-critical.css';
  document.head.appendChild(style);
  
  // Defer non-critical JS
  window.addEventListener('load', function() {
    const script = document.createElement('script');
    script.src = 'https://cdn.yourdomain.com/widget-full.js';
    script.async = true;
    document.body.appendChild(script);
  });
})();
```

## 8. TROUBLESHOOTING

### Common Issues & Solutions

**Issue: Convex queries timing out**
```typescript
// Solution: Optimize query and add timeout
export const complexQuery = query({
  handler: async (ctx) => {
    // Add timeout protection
    const timeout = setTimeout(() => {
      throw new Error("Query timeout");
    }, 5000); // 5 second timeout
    
    try {
      // Optimized query logic
      return await optimizedQuery(ctx);
    } finally {
      clearTimeout(timeout);
    }
  },
});
```

**Issue: Widget not loading on certain sites**
```javascript
// Solution: Add CSP bypass and error handling
// public/widget.js
try {
  // Check if site has restrictive CSP
  if (window.trustedTypes) {
    // Use Trusted Types if available
    const policy = window.trustedTypes.createPolicy('widget', {
      createHTML: (html) => html,
    });
  }
} catch (error) {
  // Fallback to iframe approach
  loadWidgetAsIframe();
}
```

**Issue: Memory leaks in real-time subscriptions**
```typescript
// Solution: Proper cleanup in useEffect
export function useLiveConversation(sessionId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  
  useEffect(() => {
    let isSubscribed = true;
    
    const unsubscribe = convex.subscribe(
     