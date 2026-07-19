# v7canvas - Production-Ready Canvas UI Implementation Platform

## Overview

v7canvas is a professional-grade web application framework that transforms designer-created Canvas UI specifications into fully functional, pixel-perfect web applications. Built for design teams and frontend developers, it ensures exact visual fidelity while implementing all interactive behaviors defined in the original design specifications.

The platform bridges the gap between design and development by providing:
- **Exact visual translation** of Canvas-defined styles, positions, and layouts
- **Complete interaction implementation** for all Canvas-defined triggers (onClick, onMount, onHover)
- **Premium design system** with NextUI components and glassmorphism effects
- **Production-ready architecture** with zero technical debt and full accessibility compliance

## Tech Stack

### Frontend
- **React 18** with functional components and Hooks
- **NextUI 2.0** for premium UI components
- **Framer Motion** for smooth animations and transitions
- **Lucide React** for consistent iconography
- **Vite** for fast development and optimized builds

### Backend
- **Node.js 18+** with Express.js
- **Modular architecture** with clear separation of concerns
- **Middleware-based** error handling, authentication, and logging

### Development & Tooling
- **TypeScript** for type safety and better developer experience
- **PNPM** for fast, disk-space efficient package management
- **ESLint & Prettier** for code quality and consistency
- **Vitest** for comprehensive testing

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js 18.0.0 or higher**
- **PNPM 8.0.0 or higher** (install via `npm install -g pnpm`)
- **Git** for version control
- **Modern web browser** (Chrome 90+, Firefox 88+, Safari 14+)

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/v7canvas.git
   cd v7canvas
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
   Navigate to `http://localhost:5173` to see the application running.

## Project Structure

```
v7canvas/
├── .tiger/                          # Architectural documentation
│   ├── LLMDOC/
│   │   ├── INTERFACE_CONTRACTS.md   # Component and handler interfaces
│   │   ├── DATA_SCHEMA.md           # Entity relationship diagrams
│   │   └── UI_ATOMIC_CATALOG.md     # Design tokens and atomic components
│   └── ARCHITECTURE.md              # Pentagon 2.0 architecture documentation
├── public/                          # Static assets
├── src/
│   ├── components/                  # Level 5: EndUser (Frontend State)
│   │   ├── CanvasRenderer.js        # Main Canvas rendering component
│   │   ├── CanvasButton.js          # Custom Button with NextUI integration
│   │   ├── GlassCard.js             # Card with glassmorphism effects
│   │   └── ui/ModalContainer.js     # Modal wrapper for dynamic content
│   ├── data/                        # Level 4: Microgrid (Data/Persistence)
│   │   ├── CanvasStore.js           # In-memory store for Canvas definitions
│   │   ├── InteractionState.js      # Interactive component state management
│   │   └── ThemeConfig.js           # Design system configuration
│   ├── logic/                       # Level 3: Substation (Business Logic)
│   │   ├── CanvasParser.js          # Parses Canvas JSON to component configs
│   │   ├── StyleMapper.js           # Maps Canvas styles to NextUI/Framer-Motion
│   │   └── InteractionBinder.js     # Binds Canvas interactions to event handlers
│   ├── events/                      # Level 2: Transmission (Events/Sockets)
│   │   ├── InteractionManager.js    # Centralized interaction handler
│   │   ├── NavigationService.js     # URL navigation and routing logic
│   │   └── ModalService.js          # Modal display and management
│   └── styles/                      # Level 1: Central (Gateway)
│       ├── globals.css              # Global styles and design tokens
│       └── glassmorphism.css        # Glassmorphism utility classes
├── server/                          # Backend Express application
│   ├── middleware/                  # Express middleware
│   ├── routes/                      # API routes
│   ├── controllers/                 # Route controllers
│   └── utils/                       # Server utilities
├── index.html                       # Application entry point
├── main.js                          # Application bootstrap
├── style.css                        # Global styles
├── package.json
├── vite.config.js
└── README.md
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server with hot reload |
| `pnpm build` | Build for production with optimization |
| `pnpm preview` | Preview production build locally |
| `pnpm lint` | Run ESLint to check code quality |
| `pnpm lint:fix` | Fix auto-fixable ESLint issues |
| `pnpm format` | Format code with Prettier |
| `pnpm test` | Run test suite |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm type-check` | Run TypeScript type checking |
| `pnpm analyze` | Analyze bundle size |

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `VITE_APP_NAME` | Yes | `v7canvas` | Application display name |
| `VITE_API_BASE_URL` | No | `http://localhost:3000/api` | Backend API base URL |
| `VITE_CANVAS_API_KEY` | Yes | - | Canvas API authentication key |
| `VITE_ENABLE_ANALYTICS` | No | `false` | Enable analytics tracking |
| `VITE_DEFAULT_THEME` | No | `light` | Default theme (`light`/`dark`) |
| `VITE_MAX_CANVAS_SIZE` | No | `10485760` | Maximum Canvas JSON size in bytes |

## Deployment

### Production Build
```bash
pnpm build
```

The build process generates optimized static files in the `dist/` directory with:
- **Code splitting** for optimal loading performance
- **Tree shaking** to eliminate unused code
- **Asset optimization** for images and fonts
- **Gzip compression** for reduced bundle sizes

### Deployment Options

1. **Static Hosting** (Vercel, Netlify, GitHub Pages):
   ```bash
   # Deploy to Vercel
   vercel --prod
   
   # Deploy to Netlify
   netlify deploy --prod
   ```

2. **Docker Container**:
   ```bash
   # Build Docker image
   docker build -t v7canvas .
   
   # Run container
   docker run -p 4173:4173 v7canvas
   ```

3. **Traditional Server**:
   - Copy the `dist/` directory to your web server
   - Configure your web server (nginx, Apache) to serve the static files
   - Set up proper caching headers for optimal performance

### Performance Targets
- **Initial Load**: < 100ms
- **Time to Interactive**: < 200ms
- **Bundle Size**: < 150KB gzipped
- **Lighthouse Score**: > 95 for all categories

## License

This project is proprietary software. All rights reserved.

© 2026 v7canvas Development Team. Unauthorized copying, distribution, or use of this software is strictly prohibited.