# v12 - Enterprise-Grade Canvas-to-Code Frontend Platform

## Overview

v12 is an elite frontend system that transforms Canvas JSON specifications into fully functional, pixel-perfect React/TypeScript interfaces. It is designed for digital agencies, design studios, and enterprise teams requiring a scalable, autonomous development platform. The system provides 100% fidelity conversion from design to code, a centralized interaction engine, and native enterprise integrations including multi-tenant authentication, payments, real-time notifications, and cloud storage.

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, HeroUI, Framer Motion, Zustand
- **Backend**: Node.js, Express.js, TypeScript, Socket.IO, Drizzle ORM
- **Database**: PostgreSQL (primary), Redis (cache), SQLite (local/offline)
- **Storage**: Cloudflare R2 / AWS S3
- **Real-time**: WebSockets, Event Bus (Pub/Sub)
- **Payments**: Stripe (subscriptions & billing)
- **Notifications**: Expo (push), Telegram, Discord, Email
- **Audio**: Real-time transcription (Whisper/DeepGram)
- **Tooling**: pnpm, ESLint, Prettier, Zod (validation)
- **Architecture**: Pentagon 2.0 (5-level separation of concerns)

## Prerequisites

- **Node.js**: Version 18.x or higher
- **pnpm**: Version 8.x or higher (`npm install -g pnpm`)
- **PostgreSQL**: Version 14+ (running instance)
- **Redis**: Version 7+ (running instance)
- **Stripe Account**: For payment integrations
- **Cloudflare R2 / AWS S3**: For file storage (optional, can use local disk)

## Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd v12
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Run database migrations**
   ```bash
   pnpm db:push
   ```

5. **Start the development servers**
   ```bash
   pnpm dev
   ```

6. **Access the application**
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:5000`
   - WebSocket Server: `ws://localhost:5000`

## Project Structure

```
v12/
├── packages/
│   ├── frontend/                 # Level 5: EndUser
│   │   ├── src/
│   │   │   ├── Level5_EndUser/
│   │   │   │   ├── Dashboard.tsx
│   │   │   │   ├── ComponentLibrary.tsx
│   │   │   │   ├── canvas/
│   │   │   │   ├── engine/
│   │   │   │   ├── AnimationController.ts
│   │   │   │   ├── StateManager.ts
│   │   │   │   └── hooks/
│   │   │   └── main.tsx
│   │   └── package.json
│   │
│   └── backend/                  # Levels 1-4
│       ├── src/
│       │   ├── Level1_CentralController/
│       │   ├── Level2_TransmissionNetwork/
│       │   ├── Level3_Substation/
│       │   ├── Level4_Microgrid/
│       │   └── index.ts
│       └── package.json
│
├── shared/                       # Shared types and utilities
│   ├── types/
│   └── utils/
│
├── docker-compose.yml           # Local development services
├── package.json                 # Root package.json
└── README.md
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm install` | Install all dependencies (root + packages) |
| `pnpm dev` | Start frontend and backend in development mode |
| `pnpm build` | Build all packages for production |
| `pnpm start` | Start production servers |
| `pnpm lint` | Run ESLint on all packages |
| `pnpm format` | Format code with Prettier |
| `pnpm test` | Run test suite |
| `pnpm db:push` | Push database schema changes |
| `pnpm db:studio` | Open Drizzle Studio for database management |
| `pnpm clean` | Remove node_modules and build artifacts |

## Environment Variables

Create a `.env` file in the root directory with the following variables:

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `NODE_ENV` | Yes | Environment mode | `development` |
| `PORT` | Yes | Backend server port | `5000` |
| `FRONTEND_URL` | Yes | Frontend application URL | `http://localhost:3000` |
| `DATABASE_URL` | Yes | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/v12` |
| `REDIS_URL` | Yes | Redis connection string | `redis://localhost:6379` |
| `JWT_SECRET` | Yes | Secret for JWT token signing | `your-secret-key-here` |
| `STRIPE_SECRET_KEY` | Yes* | Stripe API secret key | `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | No | Stripe webhook signing secret | `whsec_...` |
| `R2_ACCOUNT_ID` | No | Cloudflare R2 account ID | `your-account-id` |
| `R2_ACCESS_KEY_ID` | No | Cloudflare R2 access key | `your-access-key` |
| `R2_SECRET_ACCESS_KEY` | No | Cloudflare R2 secret key | `your-secret-key` |
| `TELEGRAM_BOT_TOKEN` | No | Telegram bot token for notifications | `123456:ABC-DEF1234` |
| `DISCORD_WEBHOOK_URL` | No | Discord webhook URL for notifications | `https://discord.com/api/webhooks/...` |
| `DEEPGRAM_API_KEY` | No | DeepGram API key for audio transcription | `your-deepgram-key` |

*Required if using payment features

## Deployment

### Production Deployment

1. **Build the application**
   ```bash
   pnpm build
   ```

2. **Set production environment variables**
   ```bash
   export NODE_ENV=production
   # Set all other required environment variables
   ```

3. **Run database migrations**
   ```bash
   pnpm db:push
   ```

4. **Start the application**
   ```bash
   pnpm start
   ```

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d --build

# View logs
docker-compose logs -f
```

### Platform-Specific

- **Vercel**: Frontend can be deployed to Vercel with proper API proxy configuration
- **Railway**: Full-stack deployment with PostgreSQL and Redis add-ons
- **AWS**: Deploy backend to ECS/EKS, frontend to S3+CloudFront
- **Docker**: Use provided Dockerfile for containerized deployment

## License

Proprietary. All rights reserved.