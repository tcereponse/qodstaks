# LLMDOC - Technical Context & Development Standards

## 1. PROJECT IDENTITY
**Project Name:** devgame  
**Stack:** vanilla_web (Frontend), turborepo-python (Backend Services)  
**Date:** 2026-02-20  
**Lead AI Engineer:** Author of LLMDOC Standard  
**Status:** Active Development  

## 2. ARCHITECTURAL MANDATES (PENTAGON MODEL)

### Level 1: Central Controller (Gateway)
**Entry Point:** `index.html`  
**Routing:** `api-gateway` package handles all backend API requests.  
**Configuration:** `nginx.conf` for production routing and static file serving.  
**Frontend Controller:** `assets/js/app.js` initializes the application and manages high-level state.

### Level 2: Transmission Network (Events)
**Real-time:** `websocket` service manages persistent connections for live updates.  
**Notifications:** `notifications` service dispatches messages to Discord and Telegram.  
**Frontend Integration:** `assets/js/realtime.js` subscribes to WebSocket events.

### Level 3: Substation (Business Logic)
**Payments:** `payments` service integrates with Stripe, handles webhooks, and manages subscriptions.  
**Storage:** `storage` service provides an abstraction layer for R2/S3 operations.  
**Authentication:** `auth` service manages user sessions, JWT tokens, and multi-tenancy.  
**Audio Processing:** `audio` service handles transcription and analysis of video assets.  
**Scheduling:** `cron` service manages and executes scheduled background jobs.

### Level 4: Microgrid (Data Layer)
**Database:** Prisma (`dbEngine: "prisma"`) defines all data models and migrations.  
**Caching:** Redis integration for session storage and frequent query results.  
**State Management:** `assets/js/state.js` implements a lightweight, observable store for frontend data.

### Level 5: EndUser (Presentation)
**UI Components:** Located in `apps/web/components/` (e.g., header, video-card).  
**Page Sections:** Built as modular HTML in `apps/web/sections/`.  
**Styling:** Central `assets/css/main.css` with Tailwind for utilities; `animations.css` for keyframes.  
**Responsive Design:** `assets/css/responsive.css` handles breakpoints (<650px).  
**SDK:** `widget-sdk` package allows embedding core features into third-party sites.

## 3. OPERATIONAL RULES

### Zero Todo Policy
All code must be complete and production-ready. Placeholder functions, incomplete logic, or `// TODO` comments are strictly prohibited. If a feature is partially implemented, it must be behind a feature flag with a clear activation path.

### Error Handling as First-Class Citizen
**Frontend (JS):** All asynchronous operations (fetch, WebSocket) must use try/catch. Errors must be logged to a monitoring service and displayed to the user via a non-blocking UI pattern.
**Backend (Python):** Use structured logging. All endpoints must have comprehensive error handling, returning appropriate HTTP status codes and JSON error responses.
**Database:** Prisma errors must be caught and transformed into user-friendly messages. Use transactions where data integrity is critical.

### State Management
- Use the observable pattern in `state.js` for global frontend state.
- Services manage their own internal state; communicate via events or API calls.
- Avoid prop drilling; use a state manager for shared data across components.

## 4. NEXUS PROTOCOL (SOP MANAGEMENT)

### /SOP/solutions_fournies
**SOP-001: Video Background Switching**
*   **Problem:** Hero section requires smooth switching between auto-playing background videos.
*   **Solution:** Implement a video pool in `app.js`. Preload next video, use CSS fade transition on switch. Clean up `blob:` URLs to prevent memory leaks.
*   **Location:** `apps/web/assets/js/app.js` -> `VideoBackgroundManager` class.

**SOP-002: Scroll Animation Orchestration**
*   **Problem:** Three distinct animation families (auto-blur, auto-take-full, auto-display) must trigger based on scroll position.
*   **Solution:** Use Intersection Observer API with multiple thresholds. Assign data attributes (`data-animate="blur"`) to sections. Central controller in `app.js` applies CSS classes.
*   **Location:** `apps/web/assets/js/app.js` -> `ScrollAnimationController`.

**SOP-003: Masonry Layout for Video Cards**
*   **Problem:** Info/Features section requires a responsive masonry grid without external libraries.
*   **Solution:** Use CSS `grid-template-rows: masonry` (with fallback for older browsers using `flexbox` and column calculation).
*   **Location:** `apps/web/assets/css/main.css` -> `.masonry-grid`.

**SOP-004: Backend Service Communication**
*   **Problem:** Frontend needs to communicate with multiple backend services (auth, payments, websocket).
*   **Solution:** Implement a central `ApiClient` in `app.js` that standardizes requests, handles auth headers, and manages base URLs for different services (via API Gateway).
*   **Location:** `apps/web/assets/js/app.js` -> `ApiClient`.

### /SOP/erreurs_rencontrees
*No critical errors have been encountered in the initial architecture phase. This section will be updated during development with any significant issues, their root cause, and the applied fix.*

## 5. SKILLS INTEGRATION
Refer to `.tiger/SKILLS_MAP.md` for task assignment. Key specializations required:
- **Frontend/Animation:** For implementing CSS scroll animations and video transitions.
- **Backend/WebSockets:** For building the real-time `websocket` service.
- **Backend/Payments:** For integrating and securing the Stripe `payments` service.
- **DevOps/Storage:** For configuring R2/S3 in the `storage` service.

## 6. COORDINATE & RENDERING

### Environment Awareness
- **Development:** Frontend proxies API calls to `localhost` services. Uses unminified assets.
- **Production:** Served via `nginx.conf`. All API calls route through the `api-gateway`. Assets are minified and versioned.

### UI/View Rendering
- Views are primarily server-generated HTML (`index.html` includes sections).
- Dynamic content (e.g., user dashboard, payment status) is fetched via `ApiClient` and rendered using vanilla JS DOM manipulation.
- The `admin-ui` app is a separate SPA (React-based) for complex management interfaces.

## 7. DEVELOPMENT WORKFLOW

### Monorepo Management
- Use Turborepo for task orchestration across `apps` and `packages`.
- Shared types and configuration are in the `packages` directory.
- Run `turbo run dev` to start all frontend and backend services in development.

### Git Strategy
- `main` branch is always deployable.
- Feature branches follow `feat/description` or `fix/description`.
- All merges require a pull request and successful CI pipeline.

### CI/CD Pipeline
1.  **Lint:** Check code style (Prettier, ESLint for JS).
2.  **Test:** Run unit and integration tests.
3.  **Build:** Build all apps and packages.
4.  **Deploy:** Deploy to staging/production environments based on branch.

---
*This LLMDOC will be updated upon project completion to reflect final architectural decisions and SOP evolution.*