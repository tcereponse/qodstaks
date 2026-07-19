# refaire - High-Performance E-commerce Platform

## Overview

refaire is a production-grade e-commerce platform built with modern web technologies. It transforms JSON canvas designs into fully interactive web applications with real-time features, multi-tenant support, and enterprise-grade scalability. Designed for teams that need to rapidly deploy high-performance online stores while maintaining pixel-perfect design fidelity.

The platform serves e-commerce businesses, agencies managing multiple brands, and developers who need a scalable commerce solution with real-time capabilities out of the box.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, HeroUI Component Library
- **Backend:** Node.js, Express, PostgreSQL, Redis
- **Real-time:** Socket.IO, Redis Pub/Sub
- **Payments:** Stripe API
- **Storage:** Cloudflare R2 / AWS S3
- **AI/ML:** OpenAI Whisper, Deepgram
- **Notifications:** Resend (Email), Telegram Bot API, Discord Webhooks
- **DevOps:** Docker, GitHub Actions, PM2
- **Package Manager:** pnpm
- **Code Quality:** ESLint, Prettier, Husky

## Prerequisites

- Node.js 18+ or 20+
- pnpm 8+
- PostgreSQL 14+
- Redis 7+
- Docker & Docker Compose (optional, for containerized deployment)

## Getting Started

1. **Clone the repository:**
```bash
git clone https://github.com/your-org/refaire.git
cd refaire
```

2. **Install dependencies:**
```bash
pnpm install
```

3. **Set up environment variables:**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Start the development environment:**
```bash
pnpm dev
```

5. **Access the application:**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- Admin Dashboard: http://localhost:5173/admin

## Project Structure

```
refaire/
├── apps/
│   ├── web/                 # Frontend React application
│   │   ├── src/
│   │   │   ├── components/  # Reusable UI components
│   │   │   ├── features/    # Feature-based modules
│   │   │   ├── layouts/     # Page layouts
│   │   │   └── pages/       # Route pages
│   │   └── vite.config.ts
│   └── api/                 # Backend API server
│       ├── src/
│       │   ├── Level1_CentralController/    # Gateway layer
│       │   ├── Level2_TransmissionNetwork/  # Events & WebSockets
│       │   ├── Level3_Substation/           # Business logic
│       │   └── Level4_IndustrialSupply/     # Data persistence
│       └── package.json
├── packages/
│   ├── ui/                  # Shared UI components
│   ├── config/              # Shared configurations
│   └── types/               # Shared TypeScript definitions
├── docker-compose.yml       # Local development services
├── package.json             # Root package.json
└── README.md
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development servers (frontend + backend) |
| `pnpm build` | Build all applications for production |
| `pnpm start` | Start production servers |
| `pnpm lint` | Run ESLint on all packages |
| `pnpm format` | Format code with Prettier |
| `pnpm test` | Run test suite |
| `pnpm docker:up` | Start Docker services (PostgreSQL, Redis) |
| `pnpm docker:down` | Stop Docker services |
| `pnpm db:migrate` | Run database migrations |
| `pnpm db:seed` | Seed database with sample data |

## Environment Variables

Create a `.env` file in the root directory with the following variables:

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NODE_ENV` | Environment mode | Yes | `development` |
| `PORT` | API server port | Yes | `3000` |
| `DATABASE_URL` | PostgreSQL connection string | Yes | - |
| `REDIS_URL` | Redis connection string | Yes | `redis://localhost:6379` |
| `JWT_SECRET` | Secret for JWT token signing | Yes | - |
| `STRIPE_SECRET_KEY` | Stripe API secret key | Yes | - |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | Yes | - |
| `R2_ACCESS_KEY_ID` | Cloudflare R2 access key | No | - |
| `R2_SECRET_ACCESS_KEY` | Cloudflare R2 secret key | No | - |
| `R2_BUCKET_NAME` | Cloudflare R2 bucket name | No | - |
| `OPENAI_API_KEY` | OpenAI API key for voice transcription | No | - |
| `DEEPGRAM_API_KEY` | Deepgram API key for voice transcription | No | - |
| `RESEND_API_KEY` | Resend API key for email notifications | No | - |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token | No | - |
| `DISCORD_WEBHOOK_URL` | Discord webhook URL | No | - |
| `CLIENT_URL` | Frontend application URL | Yes | `http://localhost:5173` |

## Deployment

### Option 1: Docker Deployment (Recommended)

1. Build and run with Docker Compose:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

2. Run database migrations:
```bash
docker-compose -f docker-compose.prod.yml exec api pnpm db:migrate
```

### Option 2: Manual Deployment

1. Build the application:
```bash
pnpm build
```

2. Set up PM2 for process management:
```bash
pnpm start
```

3. Configure reverse proxy (Nginx/Apache) to route traffic to the API and serve static files.

### Option 3: Platform-as-a-Service

The application can be deployed to:
- **Vercel:** Frontend deployment
- **Railway/Render:** Backend API deployment
- **Supabase:** Database + Authentication
- **Cloudflare:** R2 storage + Workers

## License

MIT License - see the LICENSE file for details.