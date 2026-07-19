# canvasmoi - Autonomous Canvas-to-Code Platform

## Overview

canvasmoi is an elite frontend engineering platform that transforms visual Canvas UI definitions into production-ready, interactive web applications with absolute fidelity. It bridges the critical gap between design prototyping and functional implementation by autonomously parsing Canvas JSON specifications and generating fully interactive React applications with premium UI components, animations, and business logic.

Built for engineering teams and product developers who demand pixel-perfect translation from design to code without manual intervention, canvasmoi implements the Pentagon 2.0 architecture for enterprise-grade scalability from day one.

## Tech Stack

- **Frontend Framework:** Next.js 15 (App Router)
- **UI Library:** NextUI (v2) with Tailwind CSS
- **Animations:** Framer Motion
- **State Management:** React Context + Custom State Manager
- **Backend:** Node.js with Express.js
- **Type Safety:** TypeScript (strict mode)
- **Package Manager:** pnpm
- **Real-time Communication:** WebSocket
- **Payments:** Stripe Integration
- **Notifications:** Push Notification Service
- **Architecture:** Pentagon 2.0 (5-level scalability pattern)

## Prerequisites

- Node.js 20.x or later
- pnpm 9.x or later
- Git
- Stripe Account (for payment features)
- Environment variables configured (see Environment Variables section)

## Getting Started

1. **Clone the repository:**
```bash
git clone <repository-url>
cd canvasmoi
```

2. **Install dependencies:**
```bash
pnpm install
```

3. **Set up environment variables:**
```bash
cp .env.example .env.local
# Edit .env.local with your configuration
```

4. **Start the development server:**
```bash
pnpm dev
```

5. **Open your browser:**
```
http://localhost:3000
```

## Project Structure

```
canvasmoi/
├── .tiger/LLMDOC/                    # Architectural documentation
│   ├── INTERFACE_CONTRACTS.md        # TypeScript interfaces
│   ├── DATA_SCHEMA.md               # Database schema
│   └── UI_ATOMIC_CATALOG.md         # Design system tokens
├── src/
│   ├── CentralController/           # Level 1: Gateway
│   │   ├── AppRouter.js            # Main application router
│   │   ├── APIHandler.js           # API request handler
│   │   └── AuthGateway.js          # Authentication gateway
│   ├── TransmissionNetwork/         # Level 2: Events/Sockets
│   │   ├── EventBus.js             # Central event system
│   │   ├── WebSocketManager.js     # Real-time connections
│   │   └── PushNotificationService.js
│   ├── Substation/                  # Level 3: Business Logic
│   │   ├── CanvasParser.js         # Canvas JSON parsing
│   │   ├── ComponentFactory.js     # Dynamic component generation
│   │   ├── InteractionEngine.js    # Interaction logic
│   │   ├── PaymentProcessor.js     # Stripe integration
│   │   └── AdminService.js         # Admin functionality
│   ├── Microgrid/                   # Level 4: Data/Persistence
│   │   ├── StateManager.js         # Frontend state management
│   │   ├── LocalStorage.js         # Browser storage abstraction
│   │   └── DataValidator.js        # Data validation
│   └── EndUser/                     # Level 5: Frontend State
│       ├── CanvasRenderer.js       # Main rendering engine
│       ├── ComponentLibrary.js     # NextUI component wrappers
│       ├── InteractionHandlers.js  # User interaction handlers
│       └── AdminDashboard.js       # Admin interface components
├── app/                            # Next.js app directory
│   ├── api/                       # API routes
│   ├── canvas/                    # Canvas rendering pages
│   └── admin/                     # Admin dashboard pages
├── public/                        # Static assets
├── types/                         # TypeScript definitions
└── lib/                           # Shared utilities
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint |
| `pnpm type-check` | Run TypeScript type checking |
| `pnpm test` | Run test suite |
| `pnpm generate:component` | Generate new component template |
| `pnpm analyze` | Bundle analysis |

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NEXT_PUBLIC_APP_URL` | Application base URL | Yes | `http://localhost:3000` |
| `NEXT_PUBLIC_WS_URL` | WebSocket server URL | Yes | `ws://localhost:3001` |
| `STRIPE_PUBLIC_KEY` | Stripe publishable key | For payments | - |
| `STRIPE_SECRET_KEY` | Stripe secret key | For payments | - |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | For payments | - |
| `DATABASE_URL` | PostgreSQL connection string | Yes | - |
| `REDIS_URL` | Redis connection URL | For caching | - |
| `JWT_SECRET` | JWT signing secret | Yes | - |
| `NODE_ENV` | Environment mode | No | `development` |

## Deployment

### Vercel (Recommended)
1. Push your code to GitHub/GitLab/Bitbucket
2. Import project in Vercel dashboard
3. Configure environment variables
4. Deploy automatically on push to main branch

### Docker Deployment
```bash
# Build the Docker image
docker build -t canvasmoi .

# Run the container
docker run -p 3000:3000 --env-file .env.production canvasmoi
```

### Manual Deployment
1. Build the application:
```bash
pnpm build
```

2. Start the production server:
```bash
pnpm start
```

## License

Proprietary - All rights reserved. This software is protected by copyright and may not be redistributed without explicit permission.