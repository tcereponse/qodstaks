```markdown
# v2canvas - Deterministic Canvas-to-Code React Architecture

## Overview

v2canvas is a precision-engineered frontend architecture that transforms visual design specifications from canvas tools into fully functional, production-ready React applications with zero fidelity loss. It bridges the gap between design and development by providing a deterministic mapping system from visual canvas elements to interactive NextUI components.

This project is designed for:
- **Frontend Engineers** building complex, design-accurate applications
- **Design-to-Code Teams** requiring pixel-perfect implementation
- **Enterprise Teams** needing scalable architecture with premium UI/UX
- **Product Teams** requiring rapid prototyping with full interactivity

## Tech Stack

- **Frontend Framework**: React 18+ with TypeScript
- **UI Library**: NextUI with Tailwind CSS
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Routing**: React Router DOM
- **Real-time**: WebSocket for push notifications
- **Build Tool**: Vite
- **Package Manager**: pnpm
- **Architecture**: Pentagon 2.0 (5-level scalability pattern)

## Prerequisites

- Node.js 18.0.0 or higher
- pnpm 8.0.0 or higher
- Git
- Modern browser with ES2022 support

## Getting Started

1. **Clone the repository**
```bash
git clone <repository-url>
cd v2canvas
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Set up environment variables**
```bash
cp .env.example .env.local
# Edit .env.local with your configuration
```

4. **Start the development server**
```bash
pnpm dev
```

5. **Open your browser**
Navigate to `http://localhost:5173`

## Project Structure

```
v2canvas/
├── .tiger/                      # Architecture documentation
│   └── LLMDOC/
│       ├── INTERFACE_CONTRACTS.md
│       └── DATA_SCHEMA.md
├── src/
│   ├── gateway/                 # Level 1: Gateway Layer
│   │   ├── canvas-parser/       # Canvas JSON parsing
│   │   ├── api-client/          # External API integrations
│   │   ├── router/              # React Router configuration
│   │   └── providers/           # Context providers
│   ├── transmission/            # Level 2: Transmission Layer
│   │   ├── event-bus/           # Global event system
│   │   ├── websocket/           # Real-time communications
│   │   ├── notification-service/
│   │   └── interaction-handler/
│   ├── substation/              # Level 3: Substation Layer
│   │   ├── canvas-engine/       # Core rendering logic
│   │   ├── interaction-logic/   # Business rules
│   │   ├── admin-logic/         # Admin panel logic
│   │   └── validation/          # Data validation
│   ├── microgrid/               # Level 4: Microgrid Layer
│   │   ├── store/               # Zustand state management
│   │   ├── cache/               # Component caching
│   │   ├── localStorage/        # Client-side persistence
│   │   └── indexedDB/           # Offline storage
│   └── enduser/                 # Level 5: EndUser Layer
│       ├── components/          # React components
│       ├── hooks/               # Custom React hooks
│       ├── pages/               # Application pages
│       └── styles/              # Tailwind and custom styles
├── public/                      # Static assets
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm preview` | Preview production build |
| `pnpm lint` | Run ESLint |
| `pnpm type-check` | Run TypeScript type checking |
| `pnpm test` | Run test suite |
| `pnpm format` | Format code with Prettier |
| `pnpm analyze` | Analyze bundle size |

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `VITE_APP_NAME` | Yes | `v2canvas` | Application name |
| `VITE_API_BASE_URL` | Yes | `http://localhost:3000` | Backend API URL |
| `VITE_WS_URL` | No | `ws://localhost:3000` | WebSocket server URL |
| `VITE_ENABLE_ANALYTICS` | No | `false` | Enable analytics tracking |
| `VITE_SENTRY_DSN` | No | - | Sentry error tracking DSN |
| `VITE_GOOGLE_ANALYTICS_ID` | No | - | Google Analytics ID |

## Deployment

### Production Build
```bash
pnpm build
```

The build output will be in the `dist/` directory, ready for deployment to any static hosting service:

- **Vercel**: Automatic deployment with `vercel`
- **Netlify**: Drag and drop `dist/` folder
- **AWS S3**: Upload to S3 bucket with CloudFront
- **Docker**: Use provided Dockerfile

### Docker Deployment
```bash
# Build Docker image
docker build -t v2canvas .

# Run container
docker run -p 4173:4173 v2canvas
```

### CI/CD Pipeline
The project includes GitHub Actions workflow for automated testing and deployment. Push to `main` branch triggers:
1. Type checking and linting
2. Test suite execution
3. Production build
4. Deployment to staging/production

## License

MIT License - see LICENSE file for details.
```