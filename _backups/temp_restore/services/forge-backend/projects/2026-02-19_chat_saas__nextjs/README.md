# chat_saas

AI-powered customer support platform with seamless human fallback.

## Overview

chat_saas is an enterprise-grade customer support solution that combines instant AI responses with intelligent human escalation. It solves the core challenges of traditional support—high costs, slow response times, and inconsistent quality—by deploying a context-aware chat widget that learns from every human interaction.

**Built for:**
- **SaaS companies** (10-500 employees) needing scalable 24/7 support
- **E-commerce stores** with high-ticket items requiring personalized assistance
- **Content creators** and communities managing user inquiries

**Key Differentiators:**
- **AI-First Human Fallback**: Sub-100ms AI replies with seamless handoff to human agents when confidence is low.
- **Continuous Learning**: Every human response automatically becomes training data, improving future AI accuracy.
- **Real-Time Context**: Captures page metadata, user behavior, and session history for personalized support.
- **Enterprise Architecture**: A scalable five-layer system designed for high concurrency and reliability.

## Tech Stack

- **Full-Stack Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Backend & Database**: [Convex](https://www.convex.dev/) (Real-time database, serverless functions, scheduling)
- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
- **UI & Styling**: [Tailwind CSS](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/)
- **Package Manager**: [pnpm](https://pnpm.io/)
- **AI Integration**: OpenAI API (or compatible providers)
- **Object Storage**: Cloudflare R2 (for audio files)
- **Authentication**: [Clerk](https://clerk.com/)
- **Payments**: [Stripe](https://stripe.com/)
- **Deployment**: [Vercel](https://vercel.com/) (Frontend), Convex Cloud (Backend)

## Prerequisites

- **Node.js**: Version 20.x or later
- **pnpm**: Version 9.x or later (`npm install -g pnpm`)
- **Convex CLI**: (`pnpm add -g convex`)
- **Git**
- **Accounts**: You will need accounts for [Convex](https://www.convex.dev/), [OpenAI](https://platform.openai.com/), [Clerk](https://clerk.com/), [Stripe](https://stripe.com/), and [Cloudflare R2](https://www.cloudflare.com/products/r2/) (optional, for audio features).

## Getting Started

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd chat_saas
    ```

2.  **Install dependencies:**
    ```bash
    pnpm install
    ```

3.  **Set up environment variables:**
    Copy the example environment file and fill in your credentials.
    ```bash
    cp .env.example .env.local
    ```
    See the [Environment Variables](#environment-variables) section for required keys.

4.  **Push the Convex schema and deploy backend functions:**
    ```bash
    pnpm convex:dev
    # Follow the prompts to link your project if it's your first time.
    ```

5.  **Run the development server:**
    ```bash
    pnpm dev
    ```
    The application will be available at `http://localhost:3000`.

## Project Structure

This is a Next.js monorepo (using the `app` router) with integrated Convex backend.

```
chat_saas/
├── app/                          # Next.js 15 App Router pages & layouts
│   ├── (admin)/                  # Admin dashboard routes
│   ├── (marketing)/              # Public marketing pages
│   ├── api/                      # Public API routes (e.g., webhooks)
│   └── layout.tsx                # Root layout
├── components/                   # Shared React components
│   ├── ui/                       # shadcn/ui components
│   ├── admin/                    # Admin dashboard components
│   └── widget/                   # Chat widget components
├── convex/                       # Convex backend
│   ├── schema.ts                 # Database schema definition
│   ├── _generated/               # Convex-generated types (gitignored)
│   ├── lib/                      # Shared backend utilities
│   ├── websiteConfig/            # Queries/mutations for website settings
│   ├── conversations/            # Logic for conversations & messages
│   ├── aiPipeline/               # AI processing and memory management
│   └── scheduled/                # Cron jobs (memory consolidation, cleanup)
├── lib/                          # Shared frontend utilities
│   ├── utils.ts                  # Helper functions
│   └── validations.ts            # Zod validation schemas
├── public/                       # Static assets
├── styles/                       # Global CSS & Tailwind config
└── types/                        # Global TypeScript definitions
```

## Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Starts the Next.js development server. |
| `pnpm build` | Creates a production build of the application. |
| `pnpm start` | Runs the production build. |
| `pnpm lint` | Runs ESLint for code quality checks. |
| `pnpm convex:dev` | Starts the Convex development dashboard and pushes schema/functions. |
| `pnpm convex:deploy` | Deploys Convex functions to production. |
| `pnpm convex:logs` | Streams logs from your production Convex deployment. |

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

| Variable | Description | Required |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_CONVEX_URL` | Your Convex deployment URL (from dashboard). | Yes |
| `CONVEX_DEPLOYMENT` | Used by Convex CLI (`dev` or production URL). | Yes |
| `OPENAI_API_KEY` | API key for OpenAI or compatible service. | Yes |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Frontend key for Clerk authentication. | Yes |
| `CLERK_SECRET_KEY` | Backend secret key for Clerk. | Yes |
| `STRIPE_SECRET_KEY` | Secret key for Stripe API. | For Payments |
| `STRIPE_WEBHOOK_SECRET` | Signing secret for Stripe webhooks. | For Payments |
| `NEXT_PUBLIC_APP_URL` | The public URL of your app (e.g., `http://localhost:3000`). | Yes |
| `R2_ACCOUNT_ID` | Cloudflare R2 Account ID. | For Audio |
| `R2_ACCESS_KEY_ID` | Cloudflare R2 Access Key. | For Audio |
| `R2_SECRET_ACCESS_KEY` | Cloudflare R2 Secret Key. | For Audio |
| `R2_BUCKET_NAME` | Cloudflare R2 Bucket name for audio files. | For Audio |

## Deployment

### 1. Backend (Convex)
1.  Ensure your Convex project is linked (`pnpm convex:dev`).
2.  Deploy your schema and functions to production:
    ```bash
    pnpm convex:deploy --prod
    ```
3.  Retrieve your production deployment URL from the Convex dashboard and update `NEXT_PUBLIC_CONVEX_URL` and `CONVEX_DEPLOYMENT` in your production environment.

### 2. Frontend (Vercel)
1.  Push your code to a Git repository (GitHub, GitLab, Bitbucket).
2.  Import the project into [Vercel](https://vercel.com/).
3.  Configure the environment variables in the Vercel project settings.
4.  Deploy. Vercel will automatically run `pnpm build` and deploy your Next.js application.

### 3. Required Post-Deployment Steps
- **Clerk:** Configure your production instance and update the callback URLs in the Clerk dashboard.
- **Stripe:** Configure webhooks in the Stripe dashboard to point to your production `/api/stripe/webhook` endpoint.
- **Widget Integration:** Provide your customers with the production JavaScript snippet (containing their unique API key) to embed the chat widget on their sites.

## License

This project is proprietary software. All rights reserved.