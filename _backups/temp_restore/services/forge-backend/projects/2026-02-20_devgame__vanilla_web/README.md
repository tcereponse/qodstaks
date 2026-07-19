# devgame - Production-Grade Gaming Showcase Platform

## Overview

devgame is a modern gaming website platform that combines cinematic frontend experiences with enterprise-grade backend infrastructure. Designed for gaming studios, content creators, and community platforms, it delivers immersive visual storytelling through pure HTML/CSS/JS while providing robust backend services including payment processing, real-time notifications, and multi-platform distribution.

The platform features a dark-themed cinematic interface with professional scroll animations, video transitions, and responsive design, backed by a scalable microservices architecture supporting payments, authentication, storage, and real-time communication.

## Tech Stack

### Frontend
- **HTML5** - Semantic markup with modern web standards
- **CSS3** - Custom properties, animations, and responsive design
- **Vanilla JavaScript** - No framework dependencies for maximum performance
- **WebSocket API** - Real-time client communication

### Backend
- **Node.js** - Runtime environment
- **Express.js** - API server framework
- **PostgreSQL** - Primary database
- **Redis** - Caching and session management
- **Stripe** - Payment processing
- **Discord/Telegram API** - Notification services
- **R2/S3** - Cloud storage for media assets

### Infrastructure
- **Nginx** - Reverse proxy and load balancing
- **Docker** - Containerization
- **GitHub Actions** - CI/CD pipeline
- **PM2** - Process management

## Prerequisites

- **Node.js** v18.0.0 or higher
- **pnpm** v8.0.0 or higher (`npm install -g pnpm`)
- **PostgreSQL** v14 or higher
- **Redis** v7 or higher
- **Docker** and **Docker Compose** (for containerized deployment)
- **Stripe CLI** (for local webhook testing: `brew install stripe/stripe-cli/stripe`)

## Getting Started

1. Clone the repository:
```bash
git clone https://github.com/your-org/devgame.git
cd devgame
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start the development environment:
```bash
pnpm dev
```

5. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Admin panel: http://localhost:3001/admin

## Project Structure

```
devgame/
├── frontend/                    # Frontend application
│   ├── index.html              # Main entry point
│   ├── assets/
│   │   ├── css/
│   │   │   └── main.css        # Central stylesheet
│   │   ├── js/
│   │   │   ├── app.js          # Main application controller
│   │   │   ├── realtime.js     # WebSocket client
│   │   │   └── state.js        # State management
│   │   └── media/              # Images, videos, fonts
│   ├── components/             # Reusable UI components
│   ├── sections/               # Page sections
│   ├── animations/             # CSS animations
│   └── responsive/             # Mobile-specific styles
├── backend/                    # Backend services
│   ├── src/
│   │   ├── modules/            # Business logic modules
│   │   │   ├── payments/       # Stripe integration
│   │   │   ├── auth/           # Authentication
│   │   │   ├── notifications/  # Discord/Telegram
│   │   │   ├── storage/        # R2/S3 management
│   │   │   ├── audio/          # Transcription services
│   │   │   ├── websocket/      # Real-time communication
│   │   │   ├── admin/          # Admin panel logic
│   │   │   └── cron/           # Scheduled jobs
│   │   ├── database/           # Database schemas
│   │   ├── models/             # Data models
│   │   └── cache/              # Redis integration
│   ├── api-gateway/            # API routing layer
│   └── nginx.conf              # Production web server config
├── widget-sdk/                 # Embeddable widget
├── docker-compose.yml          # Container orchestration
├── package.json                # Root package configuration
└── README.md                   # This file
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm install` | Install all dependencies |
| `pnpm dev` | Start development servers (frontend + backend) |
| `pnpm build` | Build for production |
| `pnpm start` | Start production servers |
| `pnpm test` | Run test suite |
| `pnpm lint` | Run ESLint and style checks |
| `pnpm db:migrate` | Run database migrations |
| `pnpm db:seed` | Seed database with sample data |
| `pnpm stripe:listen` | Start Stripe webhook listener |
| `pnpm docker:up` | Start Docker containers |
| `pnpm docker:down` | Stop Docker containers |

## Environment Variables

Create a `.env` file in the root directory with the following variables:

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NODE_ENV` | Environment mode | Yes | `development` |
| `PORT` | Backend server port | Yes | `3001` |
| `FRONTEND_PORT` | Frontend server port | Yes | `3000` |
| `DATABASE_URL` | PostgreSQL connection URL | Yes | - |
| `REDIS_URL` | Redis connection URL | Yes | `redis://localhost:6379` |
| `STRIPE_SECRET_KEY` | Stripe API secret key | Yes | - |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | Yes | - |
| `DISCORD_BOT_TOKEN` | Discord bot token | No | - |
| `DISCORD_WEBHOOK_URL` | Discord webhook URL | No | - |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token | No | - |
| `R2_ACCESS_KEY_ID` | Cloudflare R2 access key | No | - |
| `R2_SECRET_ACCESS_KEY` | Cloudflare R2 secret key | No | - |
| `R2_BUCKET_NAME` | R2 bucket name | No | - |
| `JWT_SECRET` | JWT signing secret | Yes | - |
| `ADMIN_API_KEY` | Admin panel API key | Yes | - |
| `SENTRY_DSN` | Sentry error tracking DSN | No | - |

## Deployment

### Docker Deployment (Recommended)

1. Build and start containers:
```bash
pnpm docker:up
```

2. Run database migrations:
```bash
pnpm db:migrate
```

3. The application will be available at:
   - Frontend: http://your-domain.com
   - Backend API: http://your-domain.com/api
   - Admin: http://your-domain.com/admin

### Manual Deployment

1. Build the application:
```bash
pnpm build
```

2. Set up production environment variables

3. Start the application with PM2:
```bash
pm2 start ecosystem.config.js
```

4. Configure Nginx as reverse proxy (see `nginx.conf`)

### Cloud Deployment

The project includes configuration files for:
- **Vercel**: `vercel.json`
- **Railway**: `railway.json`
- **Docker**: `Dockerfile` and `docker-compose.prod.yml`

## License

MIT License - see LICENSE file for details.