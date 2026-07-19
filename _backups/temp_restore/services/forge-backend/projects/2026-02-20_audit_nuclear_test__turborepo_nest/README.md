# audit_nuclear_test

A multi-tenant SaaS platform for real-time nuclear audit and surveillance, combining advanced AI, big data analytics, and collaborative interfaces.

## Overview

`audit_nuclear_test` is a comprehensive, secure platform designed for organizations in the nuclear sector requiring continuous monitoring, regulatory compliance, and operational intelligence. It provides real-time data surveillance, contextual AI analysis powered by a domain-specific RAG (Retrieval-Augmented Generation) system, and granular multi-tenant isolation. The platform features live dashboards, automated reporting, multi-channel alerts, and an extensible widget SDK for seamless integration into existing client systems.

**Target Users**: Nuclear facility operators, regulatory bodies, safety auditors, and compliance officers.

## Tech Stack

The project is built as a modern, full-stack TypeScript monorepo using a variety of specialized technologies:

*   **Framework**: Next.js 14 (App Router), NestJS
*   **Language**: TypeScript
*   **Database**: PostgreSQL (Primary), Redis (Caching/Queue)
*   **ORM**: Prisma
*   **Authentication**: NextAuth.js, Passport.js (OAuth2: Google, GitHub, Microsoft)
*   **Payments**: Stripe
*   **Realtime**: Socket.io
*   **AI/ML**: LangChain, OpenAI/Other LLMs, Vector Stores (e.g., Pinecone, pgvector)
*   **Styling**: Tailwind CSS, Shadcn/ui
*   **State Management**: TanStack Query, Zustand
*   **Job Queue**: BullMQ
*   **Notifications**: Resend (Email), Telegraf (Telegram), Discord.js
*   **Storage**: Cloudflare R2 / AWS S3
*   **Package Manager**: pnpm
*   **Monorepo Tooling**: Turborepo

## Prerequisites

Ensure you have the following installed on your system:

*   **Node.js**: Version 18.17 or later (LTS recommended)
*   **pnpm**: Version 8 or later (`npm install -g pnpm`)
*   **Docker & Docker Compose** (for local database and Redis)
*   **Git**

## Getting Started

Follow these steps to set up the project locally:

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd audit_nuclear_test
    ```

2.  **Set up environment variables:**
    Copy the example environment file and fill in the required values.
    ```bash
    cp .env.example .env
    ```
    Edit the `.env` file with your specific configuration (API keys, database URLs, etc.).

3.  **Start the database and cache services:**
    ```bash
    docker-compose up -d
    ```

4.  **Install dependencies and set up the database:**
    ```bash
    pnpm install
    pnpm db:push
    ```

5.  **Run the development servers:**
    ```bash
    pnpm dev
    ```
    This command starts both the Next.js frontend (`apps/web`) and the NestJS backend (`apps/api`) in development mode.

6.  **Access the application:**
    *   Frontend (Web Dashboard): [http://localhost:3000](http://localhost:3000)
    *   Backend API: [http://localhost:3001](http://localhost:3001)
    *   API Documentation (Swagger): [http://localhost:3001/api](http://localhost:3001/api)

## Project Structure

This is a Turborepo-powered monorepo with the following key workspaces:

```
audit_nuclear_test/
├── apps/
│   ├── web/                      # Next.js 14 Frontend Application (Gateway)
│   │   ├── src/app/              # App Router pages & layouts
│   │   ├── src/components/       # React components (UI, Dashboard, Admin)
│   │   └── src/lib/              # Client-side libraries (auth, stripe, websocket)
│   │
│   └── api/                      # NestJS Backend Application (Core Logic)
│       └── src/modules/          # Feature modules (Auth, Billing, AI Agent, etc.)
│
├── packages/
│   ├── shared/                   # Shared TypeScript types and utilities
│   ├── database/                 # Prisma schema and client
│   └── config/                   # Shared ESLint, TypeScript configurations
│
├── docker-compose.yml            # Local service definitions (Postgres, Redis)
├── package.json                  # Root package.json with workspace scripts
└── turbo.json                    # Turborepo pipeline configuration
```

## Scripts

The following `pnpm` scripts are available from the project root:

| Command | Description |
| :--- | :--- |
| `pnpm install` | Installs dependencies for all workspaces. |
| `pnpm dev` | Starts the frontend and backend in development mode with Turborepo. |
| `pnpm build` | Builds all applications and packages for production. |
| `pnpm start` | Starts the production server for all applications. |
| `pnpm lint` | Runs ESLint across all workspaces. |
| `pnpm format` | Formats code with Prettier. |
| `pnpm db:push` | Pushes the Prisma schema to the database. |
| `pnpm db:studio` | Opens Prisma Studio for database management. |
| `pnpm clean` | Cleans build artifacts and `node_modules` from all workspaces. |

## Environment Variables

The `.env` file in the root directory configures the application. Key variables include:

| Variable | Description | Required |
| :--- | :--- | :--- |
| `DATABASE_URL` | Connection URL for PostgreSQL. | Yes |
| `REDIS_URL` | Connection URL for Redis. | Yes |
| `NEXTAUTH_SECRET` | Secret for NextAuth.js encryption. | Yes |
| `NEXTAUTH_URL` | Base URL of your application. | Yes |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | OAuth credentials for Google. | For Auth |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | OAuth credentials for GitHub. | For Auth |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | Keys for Stripe payment processing. | For Billing |
| `OPENAI_API_KEY` | API key for OpenAI (or alternative LLM provider). | For AI Agent |
| `RESEND_API_KEY` | API key for Resend email service. | For Notifications |
| `TELEGRAM_BOT_TOKEN` | Token for the Telegram Bot. | For Notifications |
| `DISCORD_WEBHOOK_URL` | Webhook URL for Discord notifications. | For Notifications |
| `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` | Credentials for Cloudflare R2 storage. | For File Uploads |

Refer to `.env.example` for a complete list.

## Deployment

The project is designed for deployment on modern cloud platforms (Vercel, AWS, GCP) or using container orchestration (Kubernetes).

1.  **Build:** Run `pnpm build` to create production-ready artifacts.
2.  **Environment:** Ensure all production environment variables are set on your hosting platform.
3.  **Database:** Provision a production PostgreSQL database and Redis instance. Run migrations (`pnpm db:push` or `prisma migrate deploy`).
4.  **Start:** Use `pnpm start` or the platform-specific command to start the application.

**Recommended:** Deploy the `apps/web` frontend to Vercel for optimal Next.js performance and the `apps/api` backend to a Node.js-compatible platform (Railway, Render, AWS App Runner) or as a Docker container.

## License

This project is proprietary and confidential. All rights reserved.