# collection

A premium e-commerce platform for high-end athletic footwear and accessories, built on a modern, scalable Pentagon Architecture with real-time Canvas-first design capabilities.

## Overview

LUXE Store is a full-featured, enterprise-grade e-commerce solution designed for performance, scalability, and developer experience. It leverages a unique **Canvas-First Design Philosophy**, where all UI elements are defined via Canvas JSON specifications, enabling pixel-perfect, real-time design updates without code deploys. The platform implements a **Pentagon Architecture 2.0**, a five-tier distributed system that allows independent scaling of UI, business logic, and data layers for maximum resilience.

**Key Features:**
*   **Canvas Rendering Engine:** Parse and render Canvas JSON with 100% visual fidelity.
*   **Full Interactivity:** Implements all Canvas interaction bindings (`navigate`, `updateStore`, `showNotification`, `openModal`).
*   **Real-time Core:** Live inventory, chat support, and collaborative shopping via WebSockets.
*   **Multi-Channel Commerce:** Unified inventory across web, mobile, and physical POS.
*   **Enterprise Integrations:** Stripe payments, Cloudflare R2 storage, multi-channel notifications (Email, Telegram, Discord).
*   **Admin & Analytics:** Complete dashboard for CRUD operations, user management, and business insights.

## Tech Stack

*   **Frontend:** React, TypeScript, Tailwind CSS
*   **Backend:** Hono (Edge API), Node.js, TypeScript
*   **Real-time:** Socket.IO, Redis, RabbitMQ
*   **Database:** PostgreSQL (Drizzle ORM), Redis
*   **Storage:** Cloudflare R2 (S3-compatible)
*   **Payments:** Stripe
*   **Media Processing:** FFmpeg (via `@ffmpeg/ffmpeg`), Whisper.js
*   **Infrastructure:** Docker, PM2, Nginx
*   **Package Manager:** pnpm
*   **Monorepo Tool:** Turborepo

## Prerequisites

Ensure you have the following installed on your system:

*   **Node.js:** Version 18.x or later
*   **pnpm:** Version 8.x or later (`npm install -g pnpm`)
*   **Docker & Docker Compose** (for local database and Redis)
*   **Git**

## Getting Started

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd collection
    ```

2.  **Install dependencies:**
    ```bash
    pnpm install
    ```

3.  **Set up environment variables:**
    ```bash
    cp .env.example .env
    # Edit `.env` with your specific configuration (see Environment Variables below).
    ```

4.  **Start the development environment:**
    ```bash
    # This command uses Turborepo to run all dev servers in parallel.
    pnpm dev
    ```
    The application should now be running. Typically:
    *   Frontend: `http://localhost:3000`
    *   Backend API: `http://localhost:3001`

## Project Structure

This is a monorepo managed with Turborepo for optimal build caching and task orchestration.

```
collection/
├── apps/
│   ├── web/                 # Next.js/React frontend application
│   └── api/                 # Hono backend API (Levels 1-3 of Pentagon Architecture)
├── packages/
│   ├── ui/                  # Shared React component library (Canvas renderer, design system)
│   ├── config-eslint/       # Shared ESLint configuration
│   ├── config-typescript/   # Shared TypeScript configuration
│   └── database/            # Shared Drizzle ORM schema and client
├── src/                     # Legacy structure (referenced in Pentagon docs)
│   ├── Level1_CentralController/ # API Gateway, Auth, Rate Limiting
│   ├── Level2_TransmissionNetwork/ # WebSockets, Event Bus, Sync Engine
│   └── Level3_Substation/   # Business Logic (Products, Cart, Payments, Canvas Processor)
├── docker-compose.yml       # Local development services (Postgres, Redis)
├── package.json
└── turbo.json              # Turborepo pipeline configuration
```

## Scripts

Run these commands from the project root using `pnpm`.

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Starts all applications (web, api) and their dependencies in development mode. |
| `pnpm build` | Builds all applications and packages for production. |
| `pnpm start` | Starts all applications in production mode (must run `build` first). |
| `pnpm lint` | Runs ESLint on all workspaces. |
| `pnpm type-check` | Runs TypeScript compiler checks across the monorepo. |
| `pnpm format` | Formats code with Prettier. |
| `pnpm db:generate` | Generates Drizzle ORM types from the database schema. |
| `pnpm db:push` | Pushes schema changes to the development database. |
| `pnpm docker:up` | Starts Docker services (Postgres, Redis). |
| `pnpm docker:down` | Stops Docker services. |

## Environment Variables

The core services require the following environment variables. Copy `.env.example` to `.env` and fill in the values.

| Variable | Description | Required For |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string. | API, Database |
| `REDIS_URL` | Redis connection string. | API, Transmission Network |
| `JWT_SECRET` | Secret key for signing JSON Web Tokens. | API (Auth) |
| `STRIPE_SECRET_KEY` | Stripe API secret key. | API (Payments) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret. | API (Payments) |
| `R2_ACCOUNT_ID` | Cloudflare R2 Account ID. | API (Storage) |
| `R2_ACCESS_KEY_ID` | Cloudflare R2 Access Key. | API (Storage) |
| `R2_SECRET_ACCESS_KEY` | Cloudflare R2 Secret Key. | API (Storage) |
| `R2_PUBLIC_URL` | Public URL for R2 bucket. | API, Web |
| `TELEGRAM_BOT_TOKEN` | Token for Telegram notifications. | API (Notifications) |
| `DISCORD_WEBHOOK_URL` | Webhook URL for Discord notifications. | API (Notifications) |
| `RESEND_API_KEY` | API key for Resend email service. | API (Notifications) |
| `RABBITMQ_URL` | RabbitMQ connection string. | API (Message Queue) |
| `NODE_ENV` | Environment (`development`, `production`). | All |

## Deployment

The project is configured for deployment on modern platforms like Vercel (Frontend) and Railway/Cloudflare Workers (Backend).

1.  **Build for Production:**
    ```bash
    pnpm build
    ```

2.  **Deploy Backend (API):**
    *   The `apps/api` is built as a standalone Hono server.
    *   Deploy the contents of the `apps/api` directory to your chosen Node.js/Edge platform (e.g., Railway, Fly.io, or a custom Docker container).
    *   Ensure all production environment variables are set.

3.  **Deploy Frontend (Web):**
    *   The `apps/web` is a Next.js application.
    *   Deploy directly to **Vercel** by linking your repository, or build and serve the static export from any static host.

4.  **Infrastructure:** The `docker-compose.prod.yml` (if provided) can be used to orchestrate database, cache, and queue services on a VM or managed cloud services.

## License

This project is proprietary and confidential. All rights reserved.