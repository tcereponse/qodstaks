# v9canvas_ - Enterprise-Grade Design-to-Code Platform

## Overview

v9canvas_ is a premium visual design platform that transforms UI canvas specifications into production-ready, interactive applications. It bridges the gap between design prototypes and deployable systems through automated component generation, intelligent interaction mapping, and enterprise-grade infrastructure. Built for design teams, product managers, and developers who need to rapidly convert design specifications into functional applications with zero manual intervention.

## Tech Stack

### Frontend
- **React Native** with Expo for cross-platform mobile development
- **Next.js** for web dashboard and admin panel
- **TypeScript** for type-safe development
- **Zustand** for state management
- **Framer Motion** for animations
- **NextUI** for component library
- **Expo Router** for navigation

### Backend
- **Hono** for API gateway and central controller
- **tRPC** for type-safe API communication
- **Express.js** for middleware and routing
- **Socket.IO** for real-time communication
- **Prisma/Drizzle ORM** for database operations
- **Redis** for caching and pub/sub

### Infrastructure
- **PostgreSQL** for primary database
- **Cloudflare R2** for file storage
- **AWS S3** for backup storage
- **Redis** for caching
- **BullMQ** for job queues
- **Docker** for containerization

### Services & Integrations
- **Stripe** for payment processing
- **Clerk/Supabase** for authentication
- **Telegram Bot API** for notifications
- **Discord Webhooks** for team alerts
- **AssemblyAI/Whisper** for audio transcription
- **FFmpeg** for media processing

## Prerequisites

- **Node.js** 18.x or higher
- **pnpm** 8.x or higher (`npm install -g pnpm`)
- **Docker** and Docker Compose (for local development)
- **Expo CLI** (`npm install -g expo-cli`)
- **PostgreSQL** 14+ (or use Docker)
- **Redis** 7+ (or use Docker)

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/v9canvas.git
   cd v9canvas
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

4. **Start development services**
   ```bash
   # Start database and cache
   docker-compose up -d postgres redis
   
   # Run database migrations
   pnpm db:push
   
   # Start development servers
   pnpm dev
   ```

5. **Access the applications**
   - Web Dashboard: http://localhost:3000
   - API Server: http://localhost:3001
   - Expo Dev Client: Scan QR code from terminal

## Project Structure

```
v9canvas_/
├── apps/
│   ├── web/                 # Next.js dashboard & admin panel
│   ├── mobile/              # React Native mobile app
│   └── api/                 # Hono/Express API server
├── packages/
│   ├── shared/              # Shared TypeScript types & utilities
│   ├── database/            # Prisma schema & database client
│   ├── canvas-parser/       # Canvas JSON to component converter
│   ├── interaction-engine/  # Interaction mapping logic
│   └── ui/                  # Shared UI components
├── src/
│   ├── Level1_CentralController/    # Gateway & orchestration
│   ├── Level2_TransmissionNetwork/  # Real-time communication
│   ├── Level3_Substation/           # Business logic
│   ├── Level4_Microgrid/            # Data persistence
│   └── Level5_EndUser/              # Frontend state & UI
├── docker-compose.yml       # Development services
├── package.json            # Root package.json
└── turbo.json              # Turborepo configuration
```

## Scripts

### Development
```bash
pnpm dev              # Start all apps in development mode
pnpm dev:web          # Start web dashboard only
pnpm dev:mobile       # Start mobile app only
pnpm dev:api          # Start API server only
```

### Database
```bash
pnpm db:generate      # Generate Prisma client
pnpm db:push          # Push schema to database
pnpm db:studio        # Open Prisma Studio
pnpm db:seed          # Seed database with sample data
```

### Building
```bash
pnpm build            # Build all applications
pnpm build:web        # Build web dashboard
pnpm build:mobile     # Build mobile app (iOS & Android)
pnpm build:api        # Build API server
```

### Testing & Quality
```bash
pnpm test             # Run all tests
pnpm test:unit        # Run unit tests
pnpm test:e2e         # Run end-to-end tests
pnpm lint             # Lint all code
pnpm type-check       # Type check all packages
```

### Deployment
```bash
pnpm deploy:staging   # Deploy to staging environment
pnpm deploy:production # Deploy to production
```

## Environment Variables

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `DATABASE_URL` | Yes | PostgreSQL connection string | - |
| `REDIS_URL` | Yes | Redis connection string | `redis://localhost:6379` |
| `NODE_ENV` | No | Environment mode | `development` |
| `PORT` | No | API server port | `3001` |
| `WEB_PORT` | No | Web server port | `3000` |
| `JWT_SECRET` | Yes | JWT signing secret | - |
| `CLERK_SECRET_KEY` | Yes | Clerk authentication secret | - |
| `STRIPE_SECRET_KEY` | Yes | Stripe API secret key | - |
| `STRIPE_WEBHOOK_SECRET` | Yes | Stripe webhook signing secret | - |
| `CLOUDFLARE_ACCOUNT_ID` | Yes | Cloudflare R2 account ID | - |
| `CLOUDFLARE_ACCESS_KEY_ID` | Yes | Cloudflare R2 access key | - |
| `CLOUDFLARE_SECRET_ACCESS_KEY` | Yes | Cloudflare R2 secret key | - |
| `AWS_ACCESS_KEY_ID` | No | AWS S3 access key (for backups) | - |
| `AWS_SECRET_ACCESS_KEY` | No | AWS S3 secret key | - |
| `TELEGRAM_BOT_TOKEN` | No | Telegram bot token | - |
| `DISCORD_WEBHOOK_URL` | No | Discord webhook URL | - |
| `ASSEMBLYAI_API_KEY` | No | AssemblyAI API key | - |
| `OPENAI_API_KEY` | No | OpenAI API key | - |

## Deployment

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

### Platform-Specific Deployment

**Vercel (Web Dashboard)**
```bash
# Deploy from root directory
vercel --prod
```

**Expo (Mobile App)**
```bash
# Build for app stores
eas build --platform ios --profile production
eas build --platform android --profile production

# Submit to stores
eas submit --platform ios --profile production
eas submit --platform android --profile production
```

**Railway/Heroku (API Server)**
```bash
# Deploy API server
railway up
# or
git push heroku main
```

### Kubernetes Deployment
```bash
# Apply Kubernetes manifests
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl apply -f k8s/ingress.yaml
```

## License

This project is proprietary and confidential. All rights reserved. Unauthorized copying, distribution, or use of this software is strictly prohibited.

© 2026 v9canvas_. All trademarks and logos are the property of their respective owners.