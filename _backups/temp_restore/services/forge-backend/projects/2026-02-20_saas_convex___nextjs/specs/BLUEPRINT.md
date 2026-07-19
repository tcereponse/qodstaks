# BLUEPRINT - SAAS CONVEX

## 1. VISION & STRATEGIC POSITIONING

### Why This Exists
Traditional customer support is broken - slow response times, inconsistent quality, and high operational costs. SAAS CONVEX solves this by creating a **hybrid AI-human support platform** where AI handles 80% of queries instantly, while humans intervene only for complex cases. Every human response becomes training data, creating a self-improving system.

### Competitive Edge
- **Real-time Hybrid Intelligence**: Seamless handoff between AI and human agents
- **Context-Aware Support**: Full user session context (URL, screenshots, events)
- **Self-Learning Memory**: Human responses automatically become AI training data
- **Unified Backend**: Convex provides real-time data, functions, and scheduling in one platform
- **Enterprise-Grade Widget**: TypeScript SDK works on any website (React/Vanilla)

### Target Market
- SaaS companies (50-500 employees)
- E-commerce platforms
- Digital agencies managing multiple client sites
- Tech startups needing 24/7 support

## 2. CORE TECHNICAL OBJECTIVES

### Functional Requirements
1. **Multi-tenant Chat Widget**: Embeddable on any website with custom branding
2. **Real-time Admin Dashboard**: Live view of all conversations with user context
3. **AI Agent Pipeline**: Claude/OpenAI integration with memory system
4. **Human Fallback & Training**: Seamless agent handoff with automatic memory creation
5. **Audio Support**: Recording, transcription, and synchronized playback
6. **Notification System**: Telegram, Discord, email, and push notifications
7. **Subscription Management**: Stripe integration with tiered pricing
8. **File Management**: R2/S3 uploads for screenshots and attachments
9. **Scheduled Jobs**: Cron-like tasks for memory processing, notifications, cleanup
10. **Analytics & Reporting**: Conversation metrics, agent performance, response times

### Non-Functional Requirements
- **Latency**: <100ms for AI responses, <50ms for real-time updates
- **Scalability**: Support 10,000+ concurrent conversations
- **Availability**: 99.9% uptime SLA
- **Security**: SOC2 compliance, end-to-end encryption for sensitive data
- **Performance**: Widget loads in <2s, admin dashboard updates in real-time
- **Cross-platform**: Desktop-first admin, mobile-responsive widget

## 3. PENTAGON ARCHITECTURE

### Level 1: Central Controller (Gateway)
**Purpose**: Entry points and orchestration

**Components**:
- **Next.js App Router**: `app/` directory with route handlers
- **API Gateway**: Rate limiting, authentication, request validation
- **WebSocket Gateway**: Real-time connections for chat
- **Widget Delivery**: CDN-hosted script delivery
- **Admin Portal**: Dashboard and configuration interface

**Files**:
```
app/
├── (auth)/                  # Authentication routes
│   ├── login/
│   ├── register/
│   └── callback/
├── (dashboard)/            # Protected admin routes
│   ├── layout.tsx
│   ├── page.tsx
│   ├── sites/
│   ├── conversations/
│   ├── settings/
│   └── billing/
├── api/                    # Public APIs
│   ├── widget/             # Widget configuration
│   ├── webhook/            # Stripe, Telegram, Discord
│   └── upload/             # File uploads
└── layout.tsx              # Root layout
```

### Level 2: Transmission Network (Events)
**Purpose**: Real-time event distribution and state synchronization

**Components**:
- **Convex Real-time Queries**: Live data subscriptions
- **Event Bus**: Pub/sub system for cross-module communication
- **WebSocket Manager**: Connection lifecycle management
- **Notification Dispatcher**: Fan-out notifications to multiple channels
- **Session Tracker**: User session state across devices

**Files**:
```
lib/
├── events/                 # Event definitions and handlers
│   ├── types.ts
│   ├── bus.ts
│   └── handlers/
├── realtime/              # Convex real-time utilities
│   ├── hooks.ts
│   ├── subscriptions.ts
│   └── presence.ts
└── notifications/         # Multi-channel notification system
    ├── dispatcher.ts
    ├── channels/
    │   ├── telegram.ts
    │   ├── discord.ts
    │   ├── email.ts
    │   └── push.ts
    └── templates/
```

### Level 3: Substation (Business Logic)
**Purpose**: Core business logic and AI processing

**Components**:
- **AI Agent Orchestrator**: Manages AI-human handoff
- **Memory System**: Stores and retrieves conversation memories
- **Conversation Engine**: Message routing and state management
- **Audio Processor**: Recording, transcription, synchronization
- **Billing Engine**: Subscription management and usage tracking

**Files**:
```
convex/
├── schema.ts              # Database schema
├── _generated/
├── agents/                # AI agent logic
│   ├── orchestrator.ts
│   ├── memory.ts
│   ├── prompts/
│   └── providers/
│       ├── claude.ts
│       ├── openai.ts
│       └── mcp.ts
├── conversations/         # Chat logic
│   ├── messages.ts
│   ├── sessions.ts
│   └── routing.ts
├── audio/                 # Audio processing
│   ├── recordings.ts
│   ├── transcription.ts
│   └── storage.ts
├── billing/               # Subscription management
│   ├── subscriptions.ts
│   ├── invoices.ts
│   └── webhooks.ts
└── jobs/                  # Scheduled tasks
    ├── memories.ts
    ├── notifications.ts
    ├── cleanup.ts
    └── webhooks.ts
```

### Level 4: Microgrid (Data Layer)
**Purpose**: Data persistence and storage

**Components**:
- **Convex Database**: Primary data store (messages, users, sites)
- **R2/S3 Storage**: File storage (audio, screenshots, attachments)
- **Vector Database**: Memory embeddings for AI context
- **Cache Layer**: Redis for frequently accessed data
- **Analytics Database**: Time-series data for reporting

**Files**:
```
lib/
├── db/                    # Database access layer
│   ├── convex/
│   │   ├── client.ts
│   │   └── queries.ts
│   ├── redis/
│   └── vector/
├── storage/               # File storage
│   ├── r2.ts
│   ├── upload.ts
│   └── presigned-urls.ts
└── analytics/            # Analytics and reporting
    ├── collector.ts
    ├── queries.ts
    └── dashboards/
```

### Level 5: EndUser (Client State)
**Purpose**: Client-side state and UI components

**Components**:
- **Widget SDK**: Embeddable chat interface
- **Admin Components**: Dashboard UI components
- **State Management**: Zustand for client state
- **UI Library**: Shadcn/ui components with Tailwind
- **Audio Player**: Web Audio API integration

**Files**:
```
components/
├── ui/                    # Reusable UI components
│   ├── button.tsx
│   ├── card.tsx
│   ├── dialog.tsx
│   └── ...
├── chat/                  # Chat-specific components
│   ├── message-bubble.tsx
│   ├── input-area.tsx
│   ├── typing-indicator.tsx
│   └── audio-player.tsx
├── admin/                 # Admin dashboard components
│   ├── conversation-list.tsx
│   ├── user-details.tsx
│   ├── site-settings.tsx
│   └── analytics-charts.tsx
└── widget/               # Widget SDK components
    ├── bubble.tsx
    ├── launcher.tsx
    └── container.tsx

packages/
└── widget-sdk/           # Standalone widget SDK
    ├── src/
    │   ├── index.ts
    │   ├── bubble.ts
    │   ├── launcher.ts
    │   └── types.ts
    ├── dist/
    └── package.json
```

## 4. DATA MODELS

### Core Entities

#### 1. User (convex/users)
```typescript
{
  _id: Id<"users">,
  _creationTime: number,
  
  // Auth
  clerkUserId: string,           // External auth ID
  email: string,
  name: string,
  avatarUrl?: string,
  
  // Tenant
  tenantId: string,             // Multi-tenant isolation
  role: 'owner' | 'admin' | 'agent',
  
  // Preferences
  notificationPreferences: {
    email: boolean,
    telegram: boolean,
    discord: boolean,
    push: boolean
  },
  
  // Metadata
  lastActive: number,
  timezone: string,
  locale: string
}
```

#### 2. Website (convex/websites)
```typescript
{
  _id: Id<"websites">,
  _creationTime: number,
  
  // Identification
  tenantId: string,
  domain: string,
  name: string,
  description?: string,
  
  // Widget Configuration
  widgetConfig: {
    primaryColor: string,
    secondaryColor: string,
    position: 'bottom-right' | 'bottom-left',
    greetingMessage: string,
    avatarUrl?: string,
    enabled: boolean
  },
  
  // AI Settings
  aiSettings: {
    model: 'claude-3-5-sonnet' | 'gpt-4' | 'custom',
    temperature: number,
    systemPrompt: string,
    tone: 'professional' | 'friendly' | 'casual',
    contextWindow: number
  },
  
  // Limits
  planLimits: {
    maxConversations: number,
    maxMessages: number,
    maxAgents: number,
    features: string[]
  },
  
  // Tracking
  scriptInstallationId?: string,
  isVerified: boolean
}
```

#### 3. Conversation (convex/conversations)
```typescript
{
  _id: Id<"conversations">,
  _creationTime: number,
  
  // Relationships
  websiteId: Id<"websites">,
  userId?: string,              // End user ID (anonymous or identified)
  
  // Context
  metadata: {
    url: string,
    userAgent: string,
    ip?: string,
    country?: string,
    referrer?: string,
    screenResolution?: string
  },
  
  // State
  status: 'active' | 'resolved' | 'archived',
  assignedAgentId?: Id<"users">,
  priority: 'low' | 'medium' | 'high' | 'urgent',
  
  // Tracking
  lastMessageAt: number,
  messageCount: number,
  firstResponseTime?: number,   // Time to first response (ms)
  
  // Tags
  tags: string[],
  category?: string
}
```

#### 4. Message (convex/messages)
```typescript
{
  _id: Id<"messages">,
  _creationTime: number,
  
  // Relationships
  conversationId: Id<"conversations">,
  senderId?: Id<"users">,      // null for AI, undefined for end user
  senderType: 'user' | 'ai' | 'agent',
  
  // Content
  content: string,
  type: 'text' | 'audio' | 'image' | 'file',
  
  // Audio-specific
  audio?: {
    url: string,
    duration: number,
    transcription?: string,
    format: 'mp3' | 'wav' | 'opus'
  },
  
  // File attachments
  attachments?: Array<{
    url: string,
    name: string,
    type: string,
    size: number
  }>,
  
  // AI Metadata
  aiMetadata?: {
    model?: string,
    tokensUsed?: number,
    latency?: number,
    memoryIds?: Id<"memories">[]
  },
  
  // Delivery
  delivered: boolean,
  read: boolean,
  readAt?: number
}
```

#### 5. Memory (convex/memories)
```typescript
{
  _id: Id<"memories">,
  _creationTime: number,
  
  // Source
  websiteId: Id<"websites">,
  sourceMessageId: Id<"messages">,
  sourceConversationId: Id<"conversations">,
  
  // Content
  question: string,            // User's question
  answer: string,             // Human agent's response
  context: string,            // Additional context
  
  // Embeddings
  embedding: number[],        // Vector embedding for similarity search
  embeddingModel: string,
  
  // Metadata
  tags: string[],
  category?: string,
  confidence: number,         // How confident we are this is a good memory
  
  // Usage
  usageCount: number,
  lastUsedAt: number,
  isActive: boolean
}
```

#### 6. Subscription (convex/subscriptions)
```typescript
{
  _id: Id<"subscriptions">,
  _creationTime: number,
  
  // Relationships
  tenantId: string,
  userId: Id<"users">,
  
  // Stripe Data
  stripeCustomerId: string,
  stripeSubscriptionId: string,
  stripePriceId: string,
  
  // Plan Details
  plan: 'free' | 'starter' | 'pro' | 'enterprise',
  status: 'active' | 'canceled' | 'past_due' | 'unpaid',
  
  // Billing Period
  currentPeriodStart: number,
  currentPeriodEnd: number,
  cancelAtPeriodEnd: boolean,
  
  // Usage Tracking
  usage: {
    conversations: number,
    messages: number,
    audioMinutes: number,
    storageMB: number
  },
  
  // Limits
  limits: {
    maxWebsites: number,
    maxAgents: number,
    maxConversationsPerMonth: number,
    maxStorageMB: number,
    features: string[]
  }
}
```

#### 7. Notification (convex/notifications)
```typescript
{
  _id: Id<"notifications">,
  _creationTime: number,
  
  // Target
  userId: Id<"users">,
  tenantId: string,
  
  // Content
  type: 'new_message' | 'conversation_assigned' | 'billing' | 'system',
  title: string,
  body: string,
  data?: Record<string, any>,
  
  // Delivery
  channels: Array<'email' | 'telegram' | 'discord' | 'push'>,
  deliveredChannels: string[],
  
  // Status
  status: 'pending' | 'sent' | 'failed' | 'read',
  readAt?: number,
  
  // Retry
  retryCount: number,
  nextRetryAt?: number
}
```

#### 8. AudioRecording (convex/audio_recordings)
```typescript
{
  _id: Id<"audio_recordings">,
  _creationTime: number,
  
  // Relationships
  messageId: Id<"messages">,
  conversationId: Id<"conversations">,
  
  // Storage
  storageUrl: string,
  storageKey: string,
  bucket: string,
  
  // Audio Properties
  duration: number,
  format: 'mp3' | 'wav' | 'opus',
  sampleRate: number,
  channels: number,
  size: number,
  
  // Transcription
  transcription?: string,
  transcriptionStatus: 'pending' | 'processing' | 'completed' | 'failed',
  transcriptionModel?: string,
  transcriptionConfidence?: number,
  
  // Processing
  processingStatus: 'uploaded' | 'processing' | 'ready' | 'failed',
  error?: string
}
```

## 5. TECH STACK SELECTION

### Primary Stack: Next.js (App Router) + Convex
**Justification**: 
- **Next.js App Router**: Server components for performance, built-in API routes, excellent TypeScript support
- **Convex**: Real-time database, serverless functions, and scheduling in one platform - perfect for chat applications
- **TypeScript**: End-to-end type safety from database to frontend
- **Tailwind CSS**: Rapid UI development with consistent design system

### Core Dependencies

#### Frontend
```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "convex": "^1.9.0",
    "@clerk/nextjs": "^4.29.0",
    "zustand": "^4.4.0",
    "shadcn/ui": "^0.8.0",
    "tailwindcss": "^3.3.0",
    "lucide-react": "^0.309.0",
    "date-fns": "^3.0.0",
    "react-hook-form": "^7.48.0",
    "zod": "^3.22.0"
  }
}
```

#### Backend (Convex)
```json
{
  "dependencies": {
    "@ai-sdk/openai": "^0.0.46",
    "@ai-sdk/anthropic": "^0.0.46",
    "@aws-sdk/client-s3": "^3.470.0",
    "stripe": "^14.0.0",
    "node-telegram-bot-api": "^0.61.0",
    "discord.js": "^14.14.0",
    "resend": "^2.0.0",
    "openai": "^4.20.0",
    "@upstash/redis": "^1.22.0",
    "@upstash/qstash": "^2.0.0"
  }
}
```

#### Widget SDK
```json
