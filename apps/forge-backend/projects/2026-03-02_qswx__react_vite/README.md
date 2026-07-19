# qswx - SaaS Dashboard Platform

## Overview

qswx is an enterprise-grade SaaS dashboard platform that transforms raw data into actionable insights through a premium user experience. Built on the Pentagon 2.0 architecture, it combines pixel-perfect Canvas-to-Code fidelity with robust multi-tenancy capabilities, making it ideal for organizations needing scalable, interactive dashboards with real-time data visualization.

The platform serves product teams, data analysts, and business leaders who require customizable dashboards with intelligent interactions, multi-channel notifications, and seamless third-party integrations.

## Tech Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS, HeroUI
- **Backend:** Node.js, Express, TypeScript
- **Database:** PostgreSQL (Drizzle ORM), Redis, SQLite (mobile)
- **Real-time:** Socket.IO, Redis Pub/Sub
- **Storage:** Cloudflare R2
- **Payments:** Stripe
- **Notifications:** Expo Push, Telegram, Discord, Email
- **Mobile:** React Native (Expo)
- **Package Manager:** pnpm
- **Infrastructure:** Docker, Kubernetes-ready

## Prerequisites

- Node.js 18+ or 20+
- pnpm 8+
- PostgreSQL 14+
- Redis 7+
- Docker & Docker Compose (optional, for containerized setup)
- Stripe CLI (for local webhook testing)

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-org/qswx.git
   cd qswx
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
   - Admin UI: http://localhost:5173/admin

## Project Structure

```
qswx/
├── src/
│   ├── Level1_CentralController/     # API Gateway, Auth, Rate Limiting
│   ├── Level2_TransmissionNetwork/   # WebSockets, Event Bus, Sync Engine
│   ├── Level3_Substation/            # Business Logic & Services
│   ├── Level4_Microgrid/             # Database, Cache, Storage
│   └── Level5_EndUser/               # React Frontend & State Management
├── apps/
│   ├── web/                          # React Web Application
│   ├── mobile/                       # React Native Mobile App
│   └── admin/                        # Admin Dashboard
├── packages/
│   ├── shared-types/                 # TypeScript Definitions
│   ├── ui-components/                # Shared UI Components
│   └── sdk/                          # Widget SDK
├── .tiger/
│   └── LLMDOC/                       # Architecture Documentation
├── docker-compose.yml                # Local Development Stack
└── package.json
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development servers (web + API) |
| `pnpm build` | Build all applications for production |
| `pnpm test` | Run test suite |
| `pnpm lint` | Lint code with ESLint |
| `pnpm type-check` | Run TypeScript type checking |
| `pnpm db:push` | Push database schema changes |
| `pnpm db:studio` | Open Drizzle Studio for DB management |
| `pnpm docker:up` | Start Docker containers (DB, Redis) |
| `pnpm docker:down` | Stop Docker containers |
| `pnpm generate:sdk` | Generate Widget SDK package |

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NODE_ENV` | Environment mode | Yes | `development` |
| `PORT` | API server port | Yes | `3000` |
| `DATABASE_URL` | PostgreSQL connection string | Yes | - |
| `REDIS_URL` | Redis connection URL | Yes | `redis://localhost:6379` |
| `JWT_SECRET` | Secret for JWT token signing | Yes | - |
| `R2_ACCOUNT_ID` | Cloudflare R2 Account ID | For media uploads | - |
| `R2_ACCESS_KEY` | Cloudflare R2 Access Key | For media uploads | - |
| `R2_SECRET_KEY` | Cloudflare R2 Secret Key | For media uploads | - |
| `STRIPE_SECRET_KEY` | Stripe API Secret Key | For payments | - |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | For webhooks | - |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token | For notifications | - |
| `DISCORD_WEBHOOK_URL` | Discord webhook URL | For notifications | - |
| `SMTP_HOST` | SMTP server host | For email | - |
| `SMTP_PORT` | SMTP server port | For email | `587` |
| `SMTP_USER` | SMTP username | For email | - |
| `SMTP_PASS` | SMTP password | For email | - |

## Deployment

### Docker Deployment

1. **Build and run with Docker Compose:**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

2. **Kubernetes (Helm Chart available):**
   ```bash
   helm install qswx ./charts/qswx --values ./charts/qswx/values-production.yaml
   ```

### Manual Deployment

1. **Build the application:**
   ```bash
   pnpm build
   ```

2. **Set up production environment variables**

3. **Run database migrations:**
   ```bash
   pnpm db:migrate
   ```

4. **Start the production server:**
   ```bash
   pnpm start
   ```

### Cloud Platforms

- **Vercel:** Frontend deployment
- **Railway/Render:** Backend API deployment
- **Supabase:** Database + Auth
- **Cloudflare:** R2 storage + Workers

## License

Proprietary - All rights reserved © 2026