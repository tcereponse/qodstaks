# SAAS CONVEX

A hybrid AI-human customer support platform that provides instant AI-powered assistance with seamless human agent handoff, creating a self-improving support system.

## Overview

SAAS CONVEX solves the broken traditional customer support model by creating a **hybrid AI-human support platform** where AI handles 80% of queries instantly, while humans intervene only for complex cases. Every human response becomes training data, creating a continuously improving system.

**Key Features:**
- **Real-time Hybrid Intelligence**: Seamless handoff between AI and human agents
- **Context-Aware Support**: Full user session context including URL, screenshots, and events
- **Self-Learning Memory**: Human responses automatically become AI training data
- **Unified Backend**: Powered by Convex for real-time data, functions, and scheduling
- **Enterprise-Grade Widget**: TypeScript SDK works on any website (React/Vanilla JS)

**Target Market:**
- SaaS companies (50-500 employees)
- E-commerce platforms
- Digital agencies managing multiple client sites
- Tech startups needing 24/7 support

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Convex (real-time database, functions, scheduling)
- **AI Integration**: Anthropic Claude, OpenAI GPT
- **Real-time**: WebSockets, Convex subscriptions
- **Storage**: Cloudflare R2 / AWS S3
- **Payments**: Stripe
- **Notifications**: Telegram, Discord, email
- **Audio**: Web Audio API, transcription services
- **Package Manager**: pnpm
- **Deployment**: Vercel, Convex Cloud

## Prerequisites

- Node.js 18+ or 20+
- pnpm 8+
- Convex CLI (`npm install -g convex`)
- Stripe CLI (for local webhook testing)
- Cloudflare R2 or AWS S3 account (for file storage)

## Getting Started

1. **Clone the repository:**
```bash
git clone <repository-url>
cd saas_convex_
```

2. **Install dependencies:**
```bash
pnpm install
```

3. **Set up environment variables:**
```bash
cp .env.example .env.local
# Edit .env.local with your configuration
```

4. **Initialize Convex:**
```bash
pnpm convex:init
```

5. **Start the development server:**
```bash
pnpm dev
```

6. **Open your browser:**
- Frontend: http://localhost:3000
- Convex Dashboard: http://localhost:3001

## Project Structure

```
saas_convex_/
├── app/                    # Next.js 14 App Router
│   ├── (auth)/            # Authentication routes
│   ├── (dashboard)/       # Protected admin routes
│   ├── api/               # Public API routes
│   └── layout.tsx         # Root layout
├── components/            # Reusable React components
│   ├── ui/               # shadcn/ui components
│   ├── chat/             # Chat widget components
│   └── dashboard/        # Admin dashboard components
├── convex/               # Convex backend
│   ├── schema.ts         # Database schema
│   ├── agents/           # AI agent logic
│   ├── conversations/    # Chat logic
│   ├── audio/            # Audio processing
│   └── billing/          # Subscription management
├── lib/                  # Shared utilities
│   ├── events/           # Event system
│   ├── realtime/         # Real-time utilities
│   └── notifications/    # Notification system
├── public/               # Static assets
└── types/               # TypeScript definitions
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint |
| `pnpm type-check` | Run TypeScript compiler |
| `pnpm convex:dev` | Start Convex development |
| `pnpm convex:deploy` | Deploy Convex functions |
| `pnpm convex:init` | Initialize Convex project |
| `pnpm test` | Run tests |
| `pnpm test:watch` | Run tests in watch mode |

## Environment Variables

Create a `.env.local` file in the root directory:

```env
# Next.js
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_CONVEX_URL=<your-convex-deployment-url>

# Convex
CONVEX_DEPLOYMENT=<convex-deployment-name>
CONVEX_DEPLOY_KEY=<convex-deploy-key>

# Authentication
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<your-nextauth-secret>

# AI Providers
ANTHROPIC_API_KEY=<your-anthropic-api-key>
OPENAI_API_KEY=<your-openai-api-key>

# Storage
R2_ACCOUNT_ID=<cloudflare-account-id>
R2_ACCESS_KEY_ID=<r2-access-key>
R2_SECRET_ACCESS_KEY=<r2-secret-key>
R2_BUCKET_NAME=<bucket-name>

# Stripe
STRIPE_SECRET_KEY=<stripe-secret-key>
STRIPE_WEBHOOK_SECRET=<stripe-webhook-secret>
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=<stripe-publishable-key>

# Notifications
TELEGRAM_BOT_TOKEN=<telegram-bot-token>
TELEGRAM_CHAT_ID=<telegram-chat-id>
DISCORD_WEBHOOK_URL=<discord-webhook-url>

# Audio
ASSEMBLYAI_API_KEY=<assemblyai-api-key>
```

## Deployment

### 1. Convex Backend
```bash
# Deploy Convex functions and database
pnpm convex:deploy --prod

# Or deploy to a specific deployment
pnpm convex:deploy --prod --project <project-name>
```

### 2. Next.js Frontend (Vercel)
```bash
# Deploy to Vercel
vercel --prod

# Or connect your GitHub repository to Vercel
# for automatic deployments
```

### 3. Environment Setup
1. Set all environment variables in your deployment platform
2. Configure custom domains if needed
3. Set up SSL certificates
4. Configure rate limiting and security headers

### 4. Post-Deployment
1. Run database migrations if needed
2. Set up scheduled jobs in Convex
3. Configure webhook endpoints
4. Set up monitoring and alerting

## License

Proprietary - All rights reserved.