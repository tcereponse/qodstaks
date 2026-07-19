# v3canvas

v3canvas is an elite frontend engineering system that transforms JSON Canvas UI definitions into production-ready React applications with pixel-perfect fidelity.

## Overview

v3canvas bridges the gap between visual design tools and functional code implementation by providing a direct 1:1 mapping from Canvas JSON to fully interactive React components. Designed for frontend engineers, product teams, and design-to-code workflows, it eliminates translation errors and accelerates development cycles while maintaining enterprise-grade scalability and interaction patterns.

The system implements complex UI behaviors including navigation, state management, API integrations, and real-time updates directly from Canvas definitions, making it suitable for rapid prototyping through to production deployment.

## Tech Stack

- **Frontend**: React 18+ with TypeScript, Functional Components & Hooks
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: Zustand for global state
- **Routing**: React Router v6
- **Backend**: Node.js with Express.js
- **Database**: PostgreSQL with JSONB support
- **Realtime**: Socket.io
- **Payments**: Stripe Integration
- **Build Tool**: Vite
- **Package Manager**: pnpm
- **Architecture**: Pentagon 2.0 (5-level scalability pattern)

## Prerequisites

- Node.js 18.0.0 or higher
- pnpm 8.0.0 or higher (`npm install -g pnpm`)
- PostgreSQL 14+ with JSONB support
- Git

## Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd v3canvas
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

4. **Set up database**
   ```bash
   pnpm db:setup
   ```

5. **Start development servers**
   ```bash
   pnpm dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:5173`

## Project Structure

```
v3canvas/
├── .tiger/                          # Nuclear Documentation
│   └── LLMDOC/                      # Interface contracts & schemas
├── src/
│   ├── gateway/                     # Level 1: Gateway (UI/API)
│   │   ├── canvas-parser/          # JSON Canvas → React AST
│   │   ├── api-client/             # External service integrations
│   │   ├── router/                 # React Router + interaction navigation
│   │   └── error-boundary/         # Graceful error handling
│   ├── transmission/                # Level 2: Transmission (Events/Sockets)
│   │   ├── event-bus/              # Pub/Sub for component interactions
│   │   ├── websocket-manager/      # Realtime updates
│   │   ├── notification-service/   # Push notification handlers
│   │   └── stripe-webhook/         # Payment event processing
│   ├── substation/                  # Level 3: Substation (Business Logic)
│   │   ├── interaction-engine/     # Trigger/binding execution
│   │   ├── state-manager/          # Global + local state
│   │   ├── validation-service/     # Canvas JSON validation
│   │   └── feature-flags/          # Conditional feature enabling
│   ├── microgrid/                   # Level 4: Microgrid (Data/Persistence)
│   │   ├── canvas-store/           # Canvas definitions persistence
│   │   ├── user-preferences/       # UI customization storage
│   │   ├── session-manager/        # User session handling
│   │   └── cache-layer/            # Performance optimization
│   └── enduser/                     # Level 5: EndUser (Frontend State)
│       ├── components/              # Generated + custom components
│       ├── hooks/                   # React hooks for Canvas interactions
│       ├── contexts/                # React contexts for state sharing
│       └── pages/                   # Application routes/pages
├── server/                          # Express.js backend
│   ├── middleware/                  # Authentication, logging, error handling
│   ├── routes/                      # API endpoints
│   ├── controllers/                 # Request handlers
│   └── models/                      # Data models
└── public/                          # Static assets
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development servers (frontend + backend) |
| `pnpm build` | Build for production |
| `pnpm preview` | Preview production build locally |
| `pnpm lint` | Run ESLint on all TypeScript files |
| `pnpm type-check` | Run TypeScript compiler checks |
| `pnpm test` | Run test suite |
| `pnpm db:setup` | Set up database schema and seed data |
| `pnpm db:migrate` | Run database migrations |
| `pnpm generate:component` | Generate new Canvas component template |
| `pnpm analyze` | Analyze bundle size |

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NODE_ENV` | Environment mode | Yes | `development` |
| `PORT` | Backend server port | No | `3001` |
| `DATABASE_URL` | PostgreSQL connection string | Yes | - |
| `JWT_SECRET` | Secret for JWT token signing | Yes | - |
| `STRIPE_SECRET_KEY` | Stripe API secret key | For payments | - |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | For payments | - |
| `SOCKET_PORT` | WebSocket server port | No | `3002` |
| `REDIS_URL` | Redis connection URL | For caching | - |
| `VITE_API_BASE_URL` | Frontend API base URL | Yes | `http://localhost:3001` |

## Deployment

### Production Build

1. **Build the application**
   ```bash
   pnpm build
   ```

2. **Set production environment variables**
   ```bash
   NODE_ENV=production
   DATABASE_URL=your_production_db_url
   JWT_SECRET=your_secure_secret
   ```

3. **Start the production server**
   ```bash
   pnpm start
   ```

### Docker Deployment

```bash
# Build the Docker image
docker build -t v3canvas .

# Run the container
docker run -p 3001:3001 -p 5173:5173 \
  -e DATABASE_URL=your_db_url \
  -e JWT_SECRET=your_secret \
  v3canvas
```

### Platform-Specific

- **Vercel**: Configure as Node.js application with build command `pnpm build`
- **AWS Elastic Beanstalk**: Use Node.js platform with Procfile
- **DigitalOcean App Platform**: Set build command and start command accordingly

## License

Proprietary - All rights reserved.