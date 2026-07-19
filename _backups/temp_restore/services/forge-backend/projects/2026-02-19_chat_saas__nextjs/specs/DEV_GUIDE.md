# DEV_GUIDE.md - Chat SaaS Implementation Guide

## 1. SETUP & INITIALIZATION

### Prerequisites
```bash
# System Requirements
Node.js >= 20.0.0
pnpm >= 9.0.0
Convex CLI installed globally
Docker (for local development)

# Install Dependencies
pnpm install
```

### Environment Configuration
Create `.env.local` in each app/service directory:

```bash
# Root .env.example
# ================
# Convex Configuration
CONVEX_DEPLOYMENT=dev
CONVEX_URL=https://your-project.convex.cloud

# AI Services
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GROQ_API_KEY=gsk_...

# Storage
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_R2_ACCESS_KEY_ID=your_access_key
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_secret_key

# Authentication
JWT_SECRET=your-256-bit-secret
ENCRYPTION_KEY=32-byte-base64-encoded-key

# Services
REDIS_URL=redis://localhost:6379
```

### Database Setup
```bash
# Initialize Convex
cd apps/widget
npx convex dev

# Run migrations (if using convex schema versioning)
npx convex schema push

# Seed development data
pnpm run seed
```

### Development Scripts
```json
{
  "scripts": {
    "dev": "turbo run dev",
    "dev:widget": "cd apps/widget && pnpm dev",
    "dev:admin": "cd apps/admin-dashboard && pnpm dev",
    "dev:services": "docker-compose up -d",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint",
    "type-check": "turbo run type-check",
    "format": "prettier --write .",
    "deploy:convex": "npx convex deploy --cmd 'pnpm build'",
    "deploy:prod": "turbo run deploy --filter=./apps/*"
  }
}
```

## 2. CODE STANDARDS

### TypeScript Configuration
```json
// tsconfig.base.json (shared base)
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "exactOptionalPropertyTypes": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@shared/*": ["../packages/shared/src/*"],
      "@types/*": ["../packages/types/src/*"],
      "@ui/*": ["../packages/ui/src/*"]
    }
  }
}
```

### Naming Conventions
```typescript
// File Naming
Component.tsx        // React components
Component.stories.tsx // Storybook stories
Component.test.tsx   // Component tests
component.module.css // CSS Modules
useFeature.ts        // Custom hooks
feature.store.ts     // Zustand stores
feature.service.ts   // Service classes
feature.schema.ts    // Convex schemas
feature.types.ts     // TypeScript types

// Variable Naming
const userProfile: UserProfile;    // PascalCase for types
const activeConversations: Conversation[]; // Plural for arrays
const MAX_RETRY_COUNT = 3;         // UPPER_SNAKE_CASE for constants
const isWidgetVisible: boolean;    // Boolean prefix: is, has, can, should
const handleMessageSend = () => {}; // Event handlers: handle + Event
const fetchUserData = async () => {}; // Async functions: fetch, create, update, delete
```

### Component Architecture
```typescript
// apps/widget/src/components/ChatWidget/ChatWidget.tsx
import { useState } from 'react';
import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { AudioRecorder } from './AudioRecorder';
import type { Conversation } from '@types/conversation';

interface ChatWidgetProps {
  websiteId: string;
  userId?: string;
  className?: string;
}

export function ChatWidget({ websiteId, userId, className }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const conversation = useQuery(api.conversations.getActive, { websiteId, userId });
  
  // Component structure follows:
  // 1. Hooks at the top
  // 2. Event handlers
  // 3. Render logic
  // 4. JSX return
  
  return (
    <div className={className}>
      {/* Widget implementation */}
    </div>
  );
}
```

### Error Handling Pattern
```typescript
// packages/shared/src/utils/error-handling.ts
export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public statusCode: number = 500,
    public metadata?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function withErrorHandling<T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  context: string
): (...args: T) => Promise<R> {
  return async (...args: T): Promise<R> => {
    try {
      return await fn(...args);
    } catch (error) {
      console.error(`[${context}] Error:`, error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      // Convert unknown errors to AppError
      throw new AppError(
        'INTERNAL_ERROR',
        `An unexpected error occurred in ${context}`,
        500,
        { originalError: error instanceof Error ? error.message : 'Unknown error' }
      );
    }
  };
}
```

## 3. ARCHITECTURE PATTERNS

### Adding a New Service
```bash
# 1. Create service directory structure
mkdir -p services/new-service/src/{controllers,services,models,routes}
mkdir -p services/new-service/tests

# 2. Initialize package.json
cd services/new-service
pnpm init

# 3. Add to workspace
# In root pnpm-workspace.yaml:
packages:
  - 'apps/*'
  - 'packages/*'
  - 'services/*'  # Ensure this includes all services

# 4. Create Docker configuration
# services/new-service/Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build
CMD ["pnpm", "start"]
```

### Feature Implementation Pattern
```typescript
// Example: Implementing audio transcription feature
// File structure:
// services/substation/src/audio/
// ├── AudioProcessor.service.ts      # Business logic
// ├── AudioProcessor.types.ts        # Type definitions
// ├── AudioProcessor.schema.ts       # Convex schema
// ├── AudioProcessor.controller.ts   # HTTP/WebSocket controller
// └── AudioProcessor.test.ts         # Tests

// 1. Define types (packages/types/src/audio.ts)
export interface AudioTranscriptionRequest {
  audioUrl: string;
  websiteId: string;
  conversationId: string;
  language?: string;
}

export interface AudioTranscriptionResponse {
  text: string;
  confidence: number;
  duration: number;
  segments: TranscriptionSegment[];
}

// 2. Create service (services/substation/src/audio/AudioProcessor.service.ts)
export class AudioProcessorService {
  constructor(
    private readonly storageService: StorageService,
    private readonly aiService: AIService
  ) {}
  
  async transcribeAudio(request: AudioTranscriptionRequest): Promise<AudioTranscriptionResponse> {
    // Download audio from R2
    const audioBuffer = await this.storageService.downloadAudio(request.audioUrl);
    
    // Send to AI service
    const transcription = await this.aiService.transcribeAudio(audioBuffer, {
      language: request.language
    });
    
    // Store transcription in conversation
    await this.conversationService.addTranscription(
      request.conversationId,
      transcription
    );
    
    return transcription;
  }
}

// 3. Create Convex mutation (services/substation/src/audio/AudioProcessor.schema.ts)
export const transcribeAudio = mutation({
  args: {
    audioUrl: v.string(),
    conversationId: v.id('conversations'),
    websiteId: v.string()
  },
  handler: async (ctx, args) => {
    const processor = new AudioProcessorService(
      ctx.storage,
      ctx.ai
    );
    
    return await processor.transcribeAudio({
      audioUrl: args.audioUrl,
      conversationId: args.conversationId,
      websiteId: args.websiteId
    });
  }
});
```

### Real-time Communication Pattern
```typescript
// services/transmission/src/EventBus.service.ts
import { WebSocket } from 'ws';
import { Redis } from 'ioredis';

export class EventBusService {
  private connections = new Map<string, WebSocket>();
  private redis: Redis;
  
  constructor() {
    this.redis = new Redis(process.env.REDIS_URL!);
    this.setupRedisSubscriptions();
  }
  
  private setupRedisSubscriptions() {
    // Subscribe to conversation events
    this.redis.subscribe('conversation:*', (err, count) => {
      if (err) console.error('Failed to subscribe:', err);
      console.log(`Subscribed to ${count} channels`);
    });
    
    this.redis.on('message', (channel, message) => {
      this.broadcastToChannel(channel, message);
    });
  }
  
  public handleConnection(ws: WebSocket, userId: string) {
    this.connections.set(userId, ws);
    
    ws.on('message', (data) => {
      this.handleMessage(userId, data.toString());
    });
    
    ws.on('close', () => {
      this.connections.delete(userId);
    });
  }
  
  private async handleMessage(userId: string, message: string) {
    const event = JSON.parse(message);
    
    switch (event.type) {
      case 'subscribe':
        await this.redis.sadd(`user:${userId}:subscriptions`, event.channel);
        break;
      case 'unsubscribe':
        await this.redis.srem(`user:${userId}:subscriptions`, event.channel);
        break;
      case 'message':
        await this.routeMessage(event);
        break;
    }
  }
  
  private broadcastToChannel(channel: string, message: string) {
    // Get all users subscribed to this channel
    const pattern = `user:*:subscriptions`;
    // Implementation for broadcasting to specific channel subscribers
  }
}
```

## 4. SKILLS USAGE

### Skills Directory Structure
```
/skills
├── ai/
│   ├── response-generator.skill.ts
│   ├── intent-classifier.skill.ts
│   └── sentiment-analyzer.skill.ts
├── audio/
│   ├── transcriber.skill.ts
│   └── voice-synthesizer.skill.ts
├── memory/
│   ├── context-retriever.skill.ts
│   └── memory-consolidator.skill.ts
└── utils/
    ├── rate-limiter.skill.ts
    └── validator.skill.ts
```

### Creating a New Skill
```typescript
// skills/ai/context-summarizer.skill.ts
import { Skill } from '../Skill.interface';
import { AIService } from '../../services/substation/src/ai/AIService';

export interface ContextSummarizerInput {
  conversationHistory: Array<{
    role: 'user' | 'assistant' | 'human';
    content: string;
    timestamp: number;
  }>;
  maxTokens?: number;
}

export interface ContextSummarizerOutput {
  summary: string;
  keyPoints: string[];
  nextQuestionSuggestions: string[];
}

export class ContextSummarizerSkill implements Skill<ContextSummarizerInput, ContextSummarizerOutput> {
  name = 'context-summarizer';
  version = '1.0.0';
  
  constructor(private aiService: AIService) {}
  
  async execute(input: ContextSummarizerInput): Promise<ContextSummarizerOutput> {
    const prompt = this.buildSummarizationPrompt(input.conversationHistory);
    
    const response = await this.aiService.generateCompletion({
      model: 'gpt-4-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a conversation summarizer. Extract key points and suggest follow-up questions.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: input.maxTokens || 500
    });
    
    return this.parseResponse(response);
  }
  
  private buildSummarizationPrompt(history: ContextSummarizerInput['conversationHistory']): string {
    const formattedHistory = history
      .map(msg => `${msg.role}: ${msg.content}`)
      .join('\n');
    
    return `Summarize this conversation and extract key points:\n\n${formattedHistory}`;
  }
  
  private parseResponse(response: string): ContextSummarizerOutput {
    // Parse AI response into structured output
    return {
      summary: 'Parsed summary...',
      keyPoints: ['Point 1', 'Point 2'],
      nextQuestionSuggestions: ['Suggestion 1', 'Suggestion 2']
    };
  }
  
  async validate(input: ContextSummarizerInput): Promise<boolean> {
    return Array.isArray(input.conversationHistory) && 
           input.conversationHistory.length > 0;
  }
}
```

### Using Skills in Services
```typescript
// services/substation/src/ai/AIPipeline.service.ts
import { ContextSummarizerSkill } from '../../../../skills/ai/context-summarizer.skill';
import { IntentClassifierSkill } from '../../../../skills/ai/intent-classifier.skill';
import { ResponseGeneratorSkill } from '../../../../skills/ai/response-generator.skill';

export class AIPipelineService {
  private skills: Map<string, Skill<any, any>> = new Map();
  
  constructor(
    private aiService: AIService,
    private memoryService: MemoryService
  ) {
    this.registerSkills();
  }
  
  private registerSkills() {
    this.skills.set('summarizer', new ContextSummarizerSkill(this.aiService));
    this.skills.set('classifier', new IntentClassifierSkill(this.aiService));
    this.skills.set('generator', new ResponseGeneratorSkill(this.aiService, this.memoryService));
  }
  
  async processMessage(message: UserMessage): Promise<AssistantResponse> {
    // 1. Classify intent
    const intent = await this.skills.get('classifier')!.execute({
      message: message.content,
      context: message.context
    });
    
    // 2. Retrieve relevant context
    const context = await this.memoryService.retrieveRelevantMemories(
      message.websiteId,
      intent
    );
    
    // 3. Generate response
    const response = await this.skills.get('generator')!.execute({
      message: message.content,
      intent,
      context,
      conversationHistory: message.history,
      websiteSettings: message.websiteSettings
    });
    
    // 4. Update conversation summary if needed
    if (this.shouldUpdateSummary(message.history)) {
      await this.skills.get('summarizer')!.execute({
        conversationHistory: [...message.history, message]
      });
    }
    
    return response;
  }
}
```

## 5. DEPLOYMENT & CI/CD

### Deployment Architecture
```
Production Environment:
├── Cloudflare Workers (Gateway - Level 1)
├── Railway/Heroku (Transmission/Substation - Levels 2-3)
├── Convex Cloud (Microgrid - Level 4)
├── Cloudflare R2 (File Storage)
├── Redis Cloud (Cache & Pub/Sub)
└── Vercel (Widget & Admin Dashboard - Level 5)
```

### CI/CD Pipeline (.github/workflows/deploy.yml)
```yaml
name: Deploy
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
      
      - name: Type check
        run: pnpm type-check
      
      - name: Lint
        run: pnpm lint
      
      - name: Test
        run: pnpm test
        env:
          CONVEX_DEPLOYMENT: test
          JWT_SECRET: ${{ secrets.JWT_SECRET_TEST }}
  
  deploy-services:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      
      - name: Deploy Convex
        run: |
          cd apps/widget
          npx convex deploy --prod
        env:
          CONVEX_DEPLOYMENT_URL: ${{ secrets.CONVEX_DEPLOYMENT_URL }}
          CONVEX_AUTH_KEY: ${{ secrets.CONVEX_AUTH_KEY }}
      
      - name: Deploy to Railway
        run: |
          railway up --service gateway
          railway up --service transmission
          railway