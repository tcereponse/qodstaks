# gros_prj - Premium E-commerce Platform with Canvas-to-Code Engine

## Overview

LUXE Store is a premium, production-grade e-commerce platform designed to transform static Canvas designs into fully interactive web applications. It bridges the gap between visual design tools and functional software through a sophisticated Canvas-to-Code engine, delivering pixel-perfect translations and enterprise-grade user interactions.

Built for developers, designers, and businesses seeking to rapidly deploy high-fidelity e-commerce experiences, the platform features real-time inventory, collaborative shopping, multi-channel notifications, and a scalable Pentagon Architecture.

## Tech Stack

- **Frontend:** React 18, Vite, TypeScript, HeroUI, Zustand, React Router
- **Backend:** Node.js, Express, TypeScript
- **Real-time:** Socket.IO, Redis Pub/Sub
- **Database:** PostgreSQL (Drizzle ORM), Redis (Caching)
- **Storage:** Cloudflare R2 / AWS S3
- **Payments:** Stripe
- **Audio:** Web Speech API / Whisper (Transcription)
- **Notifications:** Telegram Bot API, Discord Webhooks, Push API
- **DevOps:** Docker, GitHub Actions
- **Package Manager:** pnpm
- **Code Quality:** ESLint, Prettier, Husky

## Prerequisites

- **Node.js:** Version 18.x or higher
- **pnpm:** Version 8.x or higher (`npm install -g pnpm`)
- **Docker & Docker Compose** (for local database/Redis)
- **Stripe CLI** (for local webhook testing, optional)
- **Git**

## Getting Started

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd gros_prj
    ```

2.  **Set up environment variables:**
    ```bash
    cp .env.example .env
    # Edit .env with your configuration (see Environment Variables below)
    ```

3.  **Start local infrastructure (Database & Redis):**
    ```bash
    docker-compose up -d
    ```

4.  **Install dependencies and run the development server:**
    ```bash
    pnpm install
    pnpm dev
    ```
    The application will be available at `http://localhost:5173`. The API server runs on `http://localhost:3001`.

## Project Structure

The project follows the **Pentagon Architecture 2.0**, organized into five distinct layers for maximum scalability and separation of concerns.

```
gros_prj/
├── src/
│   ├── Level1_CentralController/   # Gateway, Auth, Rate Limiting
│   ├── Level2_TransmissionNetwork/ # WebSockets, Event Bus, Sync Engine
│   ├── Level3_Substation/          # Core Business Logic & Features
│   ├── Level4_IndustrialSupply/    # Database, Cache, Storage Clients
│   └── Level5_EndUser/             # React Frontend App
├── packages/                       # Shared libraries & SDKs
│   ├── canvas-engine/              # Canvas JSON parser & renderer
│   ├── interaction-sdk/            # Bubble-style interaction mapper
│   └── widget-sdk/                 # Embeddable product widgets
├── docker-compose.yml              # Local development services
├── package.json                    # Root package.json (pnpm workspace)
└── README.md
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm install` | Install all workspace dependencies. |
| `pnpm dev` | Start the frontend (Vite) and backend (Express) in development mode with hot reload. |
| `pnpm build` | Build the frontend and backend for production. Outputs to `dist/`. |
| `pnpm preview` | Preview the production build locally. |
| `pnpm lint` | Run ESLint on the entire codebase. |
| `pnpm format` | Format code with Prettier. |
| `pnpm type-check` | Run TypeScript compiler checks across all packages. |
| `pnpm test` | Run the test suite (Vitest). |
| `pnpm db:generate` | Generate Drizzle ORM schema types. |
| `pnpm db:migrate` | Run database migrations. |
| `pnpm db:studio` | Open Drizzle Studio for database inspection. |

## Environment Variables

Create a `.env` file in the project root. The following variables are required:

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Application environment. | `development` |
| `PORT` | Backend server port. | `3001` |
| `DATABASE_URL` | PostgreSQL connection string. | `postgresql://user:pass@localhost:5432/luxe_db` |
| `REDIS_URL` | Redis connection string. | `redis://localhost:6379` |
| `JWT_SECRET` | Secret key for signing JSON Web Tokens. | `your-super-secret-jwt-key` |
| `R2_ACCOUNT_ID` | Cloudflare R2 Account ID. | |
| `R2_ACCESS_KEY_ID` | Cloudflare R2 Access Key. | |
| `R2_SECRET_ACCESS_KEY` | Cloudflare R2 Secret Key. | |
| `STRIPE_SECRET_KEY` | Stripe API secret key. | `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret. | `whsec_...` |
| `TELEGRAM_BOT_TOKEN` | Telegram Bot API token. | |
| `DISCORD_WEBHOOK_URL` | Discord webhook URL for notifications. | |
| `SENTRY_DSN` | Sentry DSN for error tracking (optional). | |

## Deployment

The application is designed for deployment on modern cloud platforms (Vercel, AWS, Railway).

1.  **Build:** Run `pnpm build` to generate production artifacts.
2.  **Database:** Provision a PostgreSQL database and run migrations (`pnpm db:migrate`).
3.  **Environment:** Set all required environment variables on your hosting platform.
4.  **Start Command:** Use `node dist/server.js` to start the production server.

A `Dockerfile` and CI/CD pipeline configuration (GitHub Actions) are included for containerized deployments.

## License

This project is proprietary and confidential. All rights reserved.