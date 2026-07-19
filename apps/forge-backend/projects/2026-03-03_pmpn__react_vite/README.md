# pmpn - Premium Real-Time E-Commerce Platform

## Overview

pmpn is a premium, production-grade e-commerce platform built to transform static Canvas designs into fully interactive, real-time applications. It provides pixel-perfect implementation of designer specifications with enterprise-grade scalability, supporting 10K+ concurrent users with sub-100ms latency.

The platform is designed for luxury fashion brands requiring advanced features like live inventory updates, collaborative shopping sessions, multi-channel notifications (Telegram, Discord), and a unified customer experience across web, mobile, and social platforms.

## Tech Stack

- **Runtime**: Node.js 20+
- **Framework**: Hono.js (API Gateway), React 18 (Frontend)
- **Language**: TypeScript
- **Real-time**: Socket.IO with Redis adapter
- **Database**: PostgreSQL (primary), Redis (caching), SQLite (offline)
- **Storage**: Cloudflare R2 / S3
- **Payment**: Stripe
- **AI/ML**: OpenAI Whisper (audio transcription)
- **Job Queue**: BullMQ
- **Styling**: Tailwind CSS
- **Animation**: Framer Motion
- **Package Manager**: pnpm
- **Deployment**: Docker, Kubernetes

## Prerequisites

- Node.js 20.x or higher
- pnpm 8.x or higher
- PostgreSQL 15+
- Redis 7+
- Docker & Docker Compose (for containerized deployment)
- Stripe account for payment processing
- Cloudflare R2 or AWS S3 bucket for media storage
- OpenAI API key for audio transcription

## Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd pmpn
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

4. **Start development servers**
   ```bash
   pnpm dev
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - API Gateway: http://localhost:3001
   - Admin Dashboard: http://localhost:3000/admin

## Project Structure

```
pmpn/
├── apps/
│   ├── api-gateway/          # Level 1: Central Controller
│   ├── transmission/         # Level 2: Transmission Network
│   ├── substation/           # Level 3: Substation (Business Logic)
│   ├── microgrid/            # Level 4: Microgrid (Data/Persistence)
│   └── enduser/              # Level 5: EndUser (Frontend)
├── packages/
│   ├── shared/               # Shared types and utilities
│   ├── ui/                   # Component library (HeroUI)
│   └── sdk/                  # Widget SDK
├── docker/
│   ├── docker-compose.yml    # Local development stack
│   └── Dockerfile.*          # Service-specific Dockerfiles
├── scripts/                  # Build and deployment scripts
└── docs/                     # Architecture and API documentation
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all services in development mode |
| `pnpm build` | Build all packages and applications |
| `pnpm test` | Run all test suites |
| `pnpm lint` | Run ESLint on all packages |
| `pnpm type-check` | Run TypeScript type checking |
| `pnpm docker:up` | Start local development stack with Docker |
| `pnpm docker:down` | Stop and remove Docker containers |
| `pnpm db:migrate` | Run database migrations |
| `pnpm db:seed` | Seed database with sample data |
| `pnpm deploy:staging` | Deploy to staging environment |
| `pnpm deploy:production` | Deploy to production environment |

## Environment Variables

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `NODE_ENV` | Yes | Environment (development/production) | `development` |
| `PORT` | Yes | API Gateway port | `3001` |
| `DATABASE_URL` | Yes | PostgreSQL connection string | - |
| `REDIS_URL` | Yes | Redis connection string | `redis://localhost:6379` |
| `JWT_SECRET` | Yes | JWT signing secret | - |
| `STRIPE_SECRET_KEY` | Yes | Stripe API secret key | - |
| `STRIPE_WEBHOOK_SECRET` | Yes | Stripe webhook signing secret | - |
| `R2_ACCESS_KEY_ID` | Yes | Cloudflare R2 access key | - |
| `R2_SECRET_ACCESS_KEY` | Yes | Cloudflare R2 secret key | - |
| `R2_BUCKET_NAME` | Yes | R2 bucket name | - |
| `OPENAI_API_KEY` | No | OpenAI API key for transcription | - |
| `TELEGRAM_BOT_TOKEN` | No | Telegram bot token for notifications | - |
| `DISCORD_WEBHOOK_URL` | No | Discord webhook URL | - |
| `SENTRY_DSN` | No | Sentry DSN for error tracking | - |

## Deployment

### Docker Deployment

1. **Build and push Docker images**
   ```bash
   docker build -t pmpn-api:latest -f docker/Dockerfile.api .
   docker build -t pmpn-frontend:latest -f docker/Dockerfile.frontend .
   ```

2. **Deploy with Docker Compose**
   ```bash
   docker-compose -f docker/docker-compose.prod.yml up -d
   ```

### Kubernetes Deployment

1. **Apply Kubernetes manifests**
   ```bash
   kubectl apply -f k8s/namespace.yaml
   kubectl apply -f k8s/configmap.yaml
   kubectl apply -f k8s/secrets.yaml
   kubectl apply -f k8s/deployment.yaml
   kubectl apply -f k8s/service.yaml
   kubectl apply -f k8s/ingress.yaml
   ```

### Cloud Deployment

The platform is designed for deployment on:
- **AWS**: ECS/EKS with RDS, ElastiCache, and S3
- **Google Cloud**: GKE with Cloud SQL, Memorystore, and Cloud Storage
- **Azure**: AKS with Azure Database, Redis Cache, and Blob Storage
- **Cloudflare**: Workers, D1, R2, and KV

## License

Proprietary - All rights reserved.