# live_support_chat - AI-first, human-fallback customer support chat SaaS

## Overview

Live Support Chat is a scalable, embeddable customer support solution designed for modern digital businesses. It combines an AI agent capable of handling the majority of common queries with a seamless human fallback system. When human operators intervene, their responses are automatically captured and used to train the AI, creating a continuously improving, proprietary knowledge base for each client.

The system is built for SaaS companies, e-commerce stores, and content creators who need to provide 24/7, high-quality support without the proportional increase in cost or staffing. Key features include a customizable chat widget, real-time messaging, automatic context capture (URL, screenshots, user events), an AI agent pipeline, a live admin dashboard, and multi-tenant support.

## Tech Stack

This is a modern, full-stack TypeScript monorepo built for performance and scalability.

*   **Framework:** [Next.js 15](https://nextjs.org/) (App Router) with [React 19](https://react.dev/)
*   **Real-time Database & Backend:** [Convex](https://www.convex.dev/)
*   **Styling:** [Tailwind CSS](https://tailwindcss.com/)
*   **UI Components:** [shadcn/ui](https://ui.shadcn.com/)
*   **Authentication:** [NextAuth.js](https://next-auth.js.org/)
*   **Package Manager:** [pnpm](https://pnpm.io/)
*   **Deployment:** [Vercel](https://vercel.com/) (Frontend & API Routes), [Convex Cloud](https://www.convex.dev/cloud) (Backend)
*   **AI Integration:** OpenAI / Anthropic Claude API
*   **File Storage:** Cloudflare R2 / AWS S3 (for audio, screenshots)
*   **Vector Database:** Pinecone / Weaviate (for semantic memory)

## Prerequisites

Before you begin, ensure you have the following installed on your system:

*   **Node.js:** Version 18.17 or later (LTS recommended)
*   **pnpm:** Version 8 or later (`npm install -g pnpm`)
*   **Convex CLI:** (`pnpm add -g convex`)
*   **Git**

## Getting Started

Follow these steps to set up the project locally for development.

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-url>
    cd live_support_chat
    ```

2.  **Install dependencies:**
    ```bash
    pnpm install
    ```

3.  **Set up environment variables:**
    *   Copy the example environment file: `cp .env.example .env.local`
    *   Fill in the required variables in `.env.local` (see the [Environment Variables](#environment-variables) section below).

4.  **Start the Convex development backend:**
    ```bash
    pnpm convex:dev
    ```
    In a new terminal, navigate to the project root and push the schema and functions:
    ```bash
    pnpm convex:push
    ```

5.  **Run the development server:**
    ```bash
    pnpm dev
    ```
    Your application should now be running on `http://localhost:3000`.

## Project Structure

The project follows a monorepo structure managed by pnpm workspaces.

```
live_support_chat/
├── apps/
│   ├── admin/              # Next.js Admin Dashboard (Primary App)
│   │   ├── app/            # App Router pages & layouts
│   │   ├── components/     # React components
│   │   └── lib/            # Utilities, hooks, configs
│   └── widget/             # Embeddable Chat Widget (Separate Next.js app)
├── packages/
│   ├── shared/             # Shared TypeScript types and utilities
│   ├── convex/             # Convex database schema, functions, and types
│   └── ui/                 # Reusable UI components (shadcn/ui based)
├── convex/                 # Convex configuration and generated types
├── public/                 # Static assets
└── package.json            # Root package.json with workspaces
```

## Scripts

Run these commands from the project root using `pnpm run <script>`.

| Command | Description |
| :--- | :--- |
| `dev` | Starts the Next.js development server for the admin app. |
| `build` | Builds the admin app for production. |
| `start` | Starts the production server for the admin app. |
| `lint` | Runs ESLint on the entire project. |
| `convex:dev` | Starts the Convex development backend. |
| `convex:push` | Deploys Convex functions and schema to your dev deployment. |
| `convex:deploy` | Deploys Convex functions to production. |
| `widget:dev` | Starts the development server for the embeddable widget app. |
| `widget:build` | Builds the widget app for production. |

## Environment Variables

Create a `.env.local` file in the project root. The following variables are required:

| Variable | Description | Example |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_CONVEX_URL` | The URL of your Convex deployment. | `https://unique-app-123.convex.cloud` |
| `CONVEX_DEPLOYMENT` | The Convex deployment name. | `unique-app-123` |
| `NEXTAUTH_URL` | The canonical URL of your site for NextAuth. | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | A secret string used to encrypt cookies/JSON Web Tokens. | `your-secret-key-here` |
| `GITHUB_CLIENT_ID` | OAuth Client ID for GitHub (or other providers). | `github_oauth_id` |
| `GITHUB_CLIENT_SECRET` | OAuth Client Secret for GitHub. | `github_oauth_secret` |
| `OPENAI_API_KEY` | API key for OpenAI GPT models. | `sk-...` |
| `ANTHROPIC_API_KEY` | API key for Anthropic Claude models. | `sk-ant-...` |
| `DATABASE_URL` | PostgreSQL connection string (if not using Convex as primary DB). | `postgresql://...` |
| `UPLOADTHING_SECRET` | Secret for UploadThing file uploads. | `sk_live_...` |
| `UPLOADTHING_APP_ID` | App ID for UploadThing. | `your_app_id` |
| `STRIPE_SECRET_KEY` | Secret key for Stripe API. | `sk_live_...` |
| `STRIPE_WEBHOOK_SECRET` | Signing secret for Stripe webhooks. | `whsec_...` |

## Deployment

### 1. Deploy Convex Backend
1.  Log in to the Convex CLI: `pnpm convex:login`
2.  Create a new project: `pnpm convex:create`
3.  Deploy to production: `pnpm convex:deploy --prod`

### 2. Deploy Next.js Apps to Vercel
1.  Push your code to a Git repository (GitHub, GitLab, Bitbucket).
2.  Import the project into Vercel.
3.  Configure the environment variables in the Vercel project settings.
4.  Deploy. The admin dashboard (`apps/admin`) will be deployed as the main application.

### 3. Deploy the Widget
The widget (`apps/widget`) is a separate Next.js application. It should be deployed to its own Vercel project (or subdomain) to obtain a stable, embeddable script URL (e.g., `https://widget.yoursaas.com/embed.js`).

## License

This project is proprietary software. All rights reserved.