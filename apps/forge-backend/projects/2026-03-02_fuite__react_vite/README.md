# fuite - Canvas-to-Code E-Commerce Platform

## Overview

**fuite** is a premium "Canvas-to-Code" e-commerce platform that transforms visual design specifications into a complete, pixel-perfect production application. It is designed for digital agencies and product teams seeking to accelerate frontend development while maintaining enterprise-grade quality and fidelity.

The platform provides a 1:1 conversion of Canvas JSON into a fully interactive React interface, powered by a scalable distributed architecture and intelligent interaction engine.

## Tech Stack

- **Framework:** React 18 + Vite 5
- **Language:** TypeScript 5.3
- **UI Library:** @heroui/react (NextUI v2)
- **Animations:** framer-motion 11
- **Styling:** Tailwind CSS 3.4 + PostCSS
- **Icons:** lucide-react
- **State Management:** Zustand 4.5
- **Routing:** React Router DOM 6.22
- **HTTP Client:** Axios 1.6
- **Forms:** React Hook Form 7.49 + Zod
- **Notifications:** Notistack 3.0
- **Payments:** Stripe.js + @stripe/react-stripe-js
- **Real-time:** Socket.IO Client 4.7
- **File Upload:** Uppy 3.6
- **Charts:** Recharts 2.10
- **Tables:** TanStack Table 8.11

## Prerequisites

- **Node.js:** Version 18.x or higher
- **Package Manager:** pnpm 8.x or higher
- **Stripe Account:** For payment processing
- **Cloudflare R2 / AWS S3:** For media storage (optional)

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd fuite
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

3. **Set up environment variables:**
   Copy `.env.example` to `.env` and configure the required values.

4. **Start the development server:**
   ```bash
   pnpm dev
   ```

5. **Open your browser:**
   Navigate to `http://localhost:5173`

## Project Structure

The project follows a Pentagon Architecture 2.0 with clear separation of concerns:

```
src/
├── Level1_CentralController/     # Global orchestration, auth gateway, rate limiting
├── Level2_TransmissionNetwork/   # Real-time communication, notifications, event bus
├── Level3_Substation/            # Business logic, domain services
│   ├── features/
│   │   ├── auth/                 # Authentication flows
│   │   ├── dashboard/            # Admin dashboard logic
│   │   ├── products/             # Product catalog management
│   │   ├── payments/             # Stripe integration
│   │   └── ...
│   └── services/                 # Core business services
├── Level4_Transformer/           # Data transformation, canvas rendering engine
├── Level5_UserInterface/         # UI components, pages, layouts
├── shared/                       # Shared utilities, types, constants
└── App.tsx                       # Application entry point
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm preview` | Preview production build locally |
| `pnpm lint` | Run ESLint |
| `pnpm type-check` | Run TypeScript compiler check |
| `pnpm test` | Run test suite |
| `pnpm format` | Format code with Prettier |

## Environment Variables

Create a `.env` file in the root directory with the following variables:

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_API_BASE_URL` | Backend API base URL | Yes |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key | Yes |
| `VITE_SOCKET_URL` | WebSocket server URL | Yes |
| `VITE_R2_PUBLIC_URL` | Cloudflare R2 public URL | No |
| `VITE_TELEGRAM_BOT_TOKEN` | Telegram bot token for notifications | No |
| `VITE_DISCORD_WEBHOOK_URL` | Discord webhook URL | No |
| `VITE_SENTRY_DSN` | Sentry DSN for error tracking | No |

## Deployment

### Production Build

1. Build the application:
   ```bash
   pnpm build
   ```

2. The built files will be in the `dist/` directory, ready to be served by any static hosting service (Vercel, Netlify, Cloudflare Pages, etc.).

### Docker Deployment

A `Dockerfile` is provided for containerized deployments:

```bash
docker build -t fuite-app .
docker run -p 3000:3000 fuite-app
```

### Platform-Specific Guides

- **Vercel:** Connect your repository and deploy with zero configuration
- **Netlify:** Set build command to `pnpm build` and publish directory to `dist`
- **Cloudflare Pages:** Configure build command and output directory accordingly

## License

This project is proprietary software. All rights reserved.