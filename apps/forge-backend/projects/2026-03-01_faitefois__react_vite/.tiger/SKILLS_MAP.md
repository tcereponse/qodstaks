# SKILLS MAP - LUXE Store E-commerce Platform

## Priority Matrix
| Component | Skill | Priority | Usage |
|-----------|-------|----------|-------|
| **Frontend Foundation** | `react-vite` | HIGH | Main frontend framework setup |
| **UI Components** | `heroui` | HIGH | Premium UI components library |
| **Canvas Engine** | `canvas-engine` | HIGH | Convert Canvas JSON to React components |
| **State Management** | `zustand` | HIGH | Global state management |
| **API Integration** | `react-query` | HIGH | Data fetching and caching |
| **Forms & Validation** | `react-hook-form` + `zod` | HIGH | Form handling and validation |
| **Routing** | `react-router` | HIGH | Client-side routing |
| **Animations** | `framer-motion` | HIGH | Smooth UI animations |
| **Styling** | `tailwindcss` | HIGH | Utility-first CSS framework |
| **Icons** | `lucide-react` | MEDIUM | Icon library |
| **Backend API** | `hono` | HIGH | Backend HTTP framework |
| **Database ORM** | `drizzle` | HIGH | Type-safe database operations |
| **Authentication** | `jwt-auth` | HIGH | JWT-based authentication system |
| **Payments** | `stripe-integration` | HIGH | Payment processing |
| **File Storage** | `cloudflare-r2` | HIGH | Cloud file storage |
| **Real-time** | `socketio` | MEDIUM | WebSocket communication |
| **Notifications** | `expo-push` + `telegram-bot` | MEDIUM | Multi-channel notifications |
| **Caching** | `redis` | MEDIUM | Session and data caching |
| **Task Scheduling** | `cron-jobs` | MEDIUM | Scheduled background tasks |
| **Containerization** | `docker` | HIGH | Application containerization |
| **CI/CD** | `github-actions` | MEDIUM | Automated deployment pipeline |
| **Error Tracking** | `sentry` | MEDIUM | Error monitoring and reporting |
| **Performance** | `logrocket` | LOW | User session recording and analytics |
| **Testing** | `vitest` + `react-testing-library` | MEDIUM | Unit and integration testing |

## Integration Guide

### Frontend (`luxe-store-frontend`)
```
src/
├── components/
│   ├── canvas/              # Canvas Engine integration
│   │   ├── CanvasRenderer.tsx      (uses: canvas-engine)
│   │   └── CanvasComponents.tsx    (uses: canvas-engine)
│   ├── ui/                  # UI Components
│   │   ├── Button.tsx             (uses: heroui, framer-motion)
│   │   ├── Card.tsx              (uses: heroui, framer-motion)
│   │   └── Modal.tsx             (uses: heroui, framer-motion)
│   └── layout/
│       └── Navigation.tsx         (uses: heroui, react-router)
├── hooks/
│   ├── useAuth.ts           (uses: zustand, react-query)
│   └── useCart.ts           (uses: zustand, react-query)
├── pages/
│   ├── Home.tsx             (uses: canvas-engine, heroui)
│   ├── ProductDetail.tsx    (uses: react-query, heroui)
│   ├── Checkout.tsx         (uses: react-hook-form, stripe-integration)
│   └── Admin/
│       └── Dashboard.tsx    (uses: react-query, heroui)
├── services/
│   ├── api.ts              (uses: react-query)
│   └── stripe.ts           (uses: stripe-integration)
├── store/
│   ├── authStore.ts        (uses: zustand)
│   └── cartStore.ts        (uses: zustand)
└── utils/
    └── validation.ts       (uses: zod)
```

### Backend (`luxe-store-backend`)
```
src/
├── Level1_CentralController/
│   ├── System.ts           # System initialization
│   ├── AuthGateway.ts      (uses: jwt-auth)
│   ├── APIGateway.ts       # API routing
│   ├── RateLimiter.ts      (uses: redis)
│   └── ErrorHandler.ts     # Centralized error handling
├── Level2_TransmissionNetwork/
│   ├── WebSocketManager.ts (uses: socketio)
│   ├── EventBus.ts         (uses: redis)
│   ├── NotificationHub.ts  (uses: expo-push, telegram-bot)
│   └── WebhookDispatcher.ts
├── Level3_ServiceLayer/
│   ├── AuthService.ts      (uses: jwt-auth, drizzle)
│   ├── ProductService.ts   (uses: drizzle, cloudflare-r2)
│   ├── OrderService.ts     (uses: drizzle, stripe-integration)
│   └── NotificationService.ts (uses: expo-push, telegram-bot)
├── Level4_DataLayer/
│   ├── database/
│   │   ├── schema.ts       (uses: drizzle)
│   │   └── migrations/     (uses: drizzle)
│   └── cache/
│       └── redis.ts        (uses: redis)
├── Level5_Infrastructure/
│   ├── cron/
│   │   └── tasks.ts        (uses: cron-jobs)
│   ├── storage/
│   │   └── r2.ts           (uses: cloudflare-r2)
│   └── monitoring/
│       ├── sentry.ts       (uses: sentry)
│       └── logger.ts
└── app.ts                  (uses: hono)
```

### Infrastructure
```
docker-compose.yml          (uses: docker)
├── frontend/
│   └── Dockerfile          (uses: docker)
├── backend/
│   └── Dockerfile          (uses: docker)
└── nginx/
    └── nginx.conf

.github/workflows/
├── ci.yml                  (uses: github-actions)
└── cd.yml                  (uses: github-actions)
```

### Key Integration Points

1. **Canvas to React Pipeline**:
   - `canvas-engine` → `CanvasRenderer.tsx` → `heroui` components
   - Priority: Ensure pixel-perfect conversion from Canvas JSON

2. **Authentication Flow**:
   - Frontend: `zustand` + `react-query` → `useAuth.ts`
   - Backend: `jwt-auth` → `AuthGateway.ts` → `AuthService.ts`
   - Database: `drizzle` for user data persistence

3. **Payment Processing**:
   - Frontend: `stripe-integration` in `Checkout.tsx`
   - Backend: `stripe-integration` in `OrderService.ts`
   - Webhooks: `WebhookDispatcher.ts` for Stripe events

4. **Real-time Updates**:
   - `socketio` in `WebSocketManager.ts`
   - Frontend connects via `useWebSocket` hook
   - Used for cart updates, order status, notifications

5. **File Uploads**:
   - Frontend: File input → `FormData` API
   - Backend: `cloudflare-r2` in storage service
   - Database: `drizzle` stores file metadata

6. **Multi-channel Notifications**:
   - `NotificationHub.ts` orchestrates `expo-push`, `telegram-bot`, Discord
   - Event-driven via `EventBus.ts` (Redis pub/sub)

7. **Scheduled Tasks**:
   - `cron-jobs` in `Level5_Infrastructure/cron/tasks.ts`
   - Examples: Order reminders, cleanup, daily reports

### Development Workflow

1. **Local Setup**:
   ```bash
   # Frontend
   cd luxe-store-frontend
   npm install  # Installs: react-vite, heroui, canvas-engine, etc.
   npm run dev

   # Backend
   cd luxe-store-backend
   npm install  # Installs: hono, drizzle, jwt-auth, etc.
   docker-compose up -d  # Starts PostgreSQL, Redis
   npm run dev
   ```

2. **Skill Dependencies**:
   - `canvas-engine` requires `heroui` for component rendering
   - `stripe-integration` requires backend environment variables
   - `expo-push` requires Expo project setup
   - `cloudflare-r2` requires Cloudflare account and bucket

3. **Testing Strategy**:
   - Unit tests: `vitest` for pure functions
   - Component tests: `react-testing-library` for UI
   - API tests: Integration tests with `hono` test client
   - E2E tests: Playwright for critical user flows

### Priority Implementation Order

1. **Week 1-2**: Core Foundation
   - `react-vite` + `heroui` setup
   - `canvas-engine` integration
   - Basic routing with `react-router`

2. **Week 3-4**: Backend Services
   - `hono` API server
   - `drizzle` + PostgreSQL setup
   - `jwt-auth` implementation

3. **Week 5-6**: Key Features
   - `stripe-integration` for payments
   - `cloudflare-r2` for file uploads
   - `zustand` + `react-query` state management

4. **Week 7-8**: Advanced Features
   - `socketio` real-time updates
   - Multi-channel notifications
   - Admin dashboard

5. **Week 9-10**: Polish & Deployment
   - `docker` containerization
   - `github-actions` CI/CD
   - Monitoring with `sentry`

This skills map provides a clear roadmap for implementing the LUXE Store platform with proper prioritization and integration guidance for each skill in the stack.