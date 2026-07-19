# BLUEPRINT - devgame

## 1. VISION & STRATEGIC POSITIONING

**Why devgame?**  
devgame is a production-grade gaming showcase platform that redefines the modern gaming website experience. Unlike generic gaming portals, devgame combines cinematic visual storytelling with enterprise-grade backend infrastructure, creating a seamless bridge between immersive frontend experiences and robust backend services.

**Competitive Edge:**
- **Cinematic Web Experience**: Pure HTML/CSS/JS implementation with professional-grade scroll animations and video transitions
- **Enterprise-Ready Backend**: Full-featured infrastructure supporting payments, real-time features, and multi-platform distribution
- **Developer-First Architecture**: Clean separation between presentation layer (vanilla web) and business logic (modern backend)
- **Multi-Channel Engagement**: Integrated Discord/Telegram notifications, mobile responsiveness, and widget SDK for third-party integration

## 2. CORE TECHNICAL OBJECTIVES

### Functional Requirements:
1. **Frontend Experience** (Primary from prompt):
   - Full-page dark layout with professional typography
   - Fixed header with logo, navigation, and products button
   - Hero section with auto-playing video background and "Next" button video switcher
   - About section with animated gradient titles and stone image overlay
   - Info/Features section with masonry grid of video cards
   - Contact section with organic clip-path images
   - Footer with social icons and privacy policy
   - Three scroll animation families: auto-blur, auto-take-full, auto-display
   - Responsive design for screens < 650px

2. **Backend Services** (User-confirmed requirements):
   - Stripe payment processing for premium features
   - Discord integration for community engagement
   - R2/S3 storage for video and image assets
   - Real-time notifications and updates
   - Mobile-optimized delivery

3. **Extended Enterprise Features** (Pentagon mandate):
   - Authentication system with multi-tenant support
   - Audio transcription services for video content
   - Widget SDK for third-party integration
   - Telegram notifications alongside Discord
   - Cron jobs for automated tasks
   - Admin UI for content management
   - CI/CD pipeline with monitoring

### Non-Functional Requirements:
- **Latency**: <100ms for API responses, <200ms for initial page load
- **Scalability**: Support 10,000+ concurrent users with horizontal scaling
- **Memory Hygiene**: Efficient video loading with lazy loading and cleanup
- **Cross-platform**: Full mobile responsiveness, progressive web app capabilities
- **Security**: PCI-DSS compliance for payments, encrypted storage

## 3. PENTAGON ARCHITECTURE

### Level 1: Central Controller (Gateway)
**Purpose**: Entry point and request routing
**Components**:
- `index.html` - Main entry point with semantic HTML structure
- `assets/css/main.css` - Central stylesheet with CSS custom properties
- `assets/js/app.js` - Main application controller
- `nginx.conf` - Production web server configuration
- `api-gateway/` - Backend API routing layer

### Level 2: Transmission Network (Events)
**Purpose**: Real-time communication and event distribution
**Components**:
- `src/modules/websocket/` - WebSocket server for real-time updates
- `src/modules/notifications/` - Discord/Telegram notification services
- `src/modules/events/` - Event bus for internal communication
- `assets/js/realtime.js` - Frontend WebSocket client

### Level 3: Substation (Business Logic)
**Purpose**: Core business logic and service orchestration
**Components**:
- `src/modules/payments/` - Stripe integration with webhook handlers
- `src/modules/storage/` - R2/S3 upload and management
- `src/modules/auth/` - Authentication and multi-tenant logic
- `src/modules/audio/` - Audio transcription services
- `src/modules/cron/` - Scheduled job management
- `src/modules/admin/` - Admin panel logic

### Level 4: Microgrid (Data Layer)
**Purpose**: Data persistence and state management
**Components**:
- `src/database/` - Database schemas and migrations
- `src/models/` - Data models and validation
- `src/cache/` - Redis caching layer
- `src/storage/` - File storage abstraction
- `assets/js/state.js` - Frontend state management

### Level 5: EndUser (Presentation)
**Purpose**: User interface and experience
**Components**:
- `components/` - Reusable UI components
- `sections/` - Page section components (hero, about, info, contact, footer)
- `animations/` - CSS animation keyframes and utilities
- `responsive/` - Mobile-specific styles and components
- `widget-sdk/` - Embeddable widget for third-party sites

## 4. DATA MODELS

### Core Entities:

```typescript
// User Model
interface User {
  id: string;
  email: string;
  username: string;
  tenant_id: string; // Multi-tenant support
  stripe_customer_id?: string;
  discord_id?: string;
  telegram_id?: string;
  created_at: Date;
  updated_at: Date;
}

// Payment Model
interface Payment {
  id: string;
  user_id: string;
  stripe_payment_intent_id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'succeeded' | 'failed' | 'refunded';
  metadata: Record<string, any>;
  created_at: Date;
}

// Video Asset Model
interface VideoAsset {
  id: string;
  title: string;
  description?: string;
  r2_key: string;
  url: string;
  duration: number;
  thumbnail_url: string;
  transcription?: string; // Audio transcription
  category: 'hero' | 'feature' | 'trailer';
  order: number;
  is_active: boolean;
  created_at: Date;
}

// Notification Model
interface Notification {
  id: string;
  user_id: string;
  type: 'discord' | 'telegram' | 'email' | 'in_app';
  channel: string;
  content: string;
  status: 'pending' | 'sent' | 'failed';
  sent_at?: Date;
  created_at: Date;
}

// Cron Job Model
interface CronJob {
  id: string;
  name: string;
  schedule: string; // Cron expression
  last_run?: Date;
  next_run: Date;
  is_active: boolean;
  config: Record<string, any>;
}
```

### Relationships:
- User 1:N Payment
- User 1:N Notification
- VideoAsset belongs to Category
- CronJob 1:N ExecutionLog

## 5. TECH STACK SELECTION

### Primary Stack: **vanilla-web** (HTML/CSS/JS)
**Justification**: The prompt explicitly requires "pur HTML + CSS + JavaScript (sans framework)" for the frontend. This aligns perfectly with the vanilla-web stack's simpleArch of `index.html, style.css, script.js` and complexArch of `index.html, assets/{css,js,img}, src/modules/, components/, .prettierrc`.

### Backend Extension Stack: **turborepo-python**
**Justification**: For the enterprise backend requirements (payments, real-time, storage, cron jobs), we need a robust backend. Turborepo-python provides:
- `apps/web/` for the vanilla frontend
- `services/api/` (FastAPI) for backend services
- `services/worker/` for background jobs
- `packages/{shared,types,config}` for shared logic
- Perfect for AI/Data services (audio transcription)

### File Structure Implementation:

```
devgame/
├── apps/
│   └── web/                    # Vanilla frontend (Level 1 & 5)
│       ├── index.html
│       ├── assets/
│       │   ├── css/
│       │   │   ├── main.css
│       │   │   ├── animations.css
│       │   │   └── responsive.css
│       │   ├── js/
│       │   │   ├── app.js
│       │   │   ├── realtime.js
│       │   │   ├── state.js
│       │   │   └── vendor/
│       │   └── media/
│       │       ├── videos/
│       │       │   ├── hero/
│       │       │   ├── features/
│       │       │   └── trailers/
│       │       └── images/
│       │           ├── logo.png
│       │           ├── stones.png
│       │           └── contact/
│       ├── components/         # Reusable components
│       │   ├── header/
│       │   ├── hero/
│       │   ├── card/
│       │   └── footer/
│       ├── sections/           # Page sections
│       │   ├── hero-section.html
│       │   ├── about-section.html
│       │   ├── info-section.html
│       │   ├── contact-section.html
│       │   └── footer-section.html
│       └── widget-sdk/         # Embeddable widget
│           ├── widget.js
│           ├── widget.css
│           └── demo.html
├── services/
│   ├── api/                    # Backend API (Level 2 & 3)
│   │   ├── src/
│   │   │   ├── main.py
│   │   │   ├── routers/
│   │   │   │   ├── payments.py
│   │   │   │   ├── auth.py
│   │   │   │   ├── storage.py
│   │   │   │   ├── notifications.py
│   │   │   │   └── admin.py
│   │   │   ├── models/
│   │   │   ├── services/
│   │   │   │   ├── stripe_service.py
│   │   │   │   ├── discord_service.py
│   │   │   │   ├── telegram_service.py
│   │   │   │   ├── r2_service.py
│   │   │   │   └── audio_service.py
│   │   │   └── core/
│   │   │       ├── config.py
│   │   │       ├── database.py
│   │   │       └── security.py
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   └── worker/                 # Background jobs (Level 3)
│       ├── src/
│       │   ├── cron/
│       │   │   ├── jobs/
│       │   │   │   ├── cleanup_jobs.py
│       │   │   │   ├── notification_jobs.py
│       │   │   │   └── report_jobs.py
│       │   │   └── scheduler.py
│       │   └── tasks/
│       │       ├── audio_transcription.py
│       │       └── video_processing.py
│       └── Dockerfile
├── packages/
│   ├── shared/                 # Shared code
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── schemas/
│   │   │   └── validation.py
│   │   └── utils/
│   │       └── helpers.py
│   ├── config/                 # Configuration
│   │   ├── development.yaml
│   │   ├── production.yaml
│   │   └── test.yaml
│   └── database/              # Database layer (Level 4)
│       ├── migrations/
│       ├── models.py
│       └── connection.py
├── infrastructure/
│   ├── docker-compose.yml
│   ├── nginx/
│   │   └── nginx.conf
│   ├── monitoring/
│   │   ├── prometheus.yml
│   │   └── grafana/
│   └── ci-cd/
│       ├── github-actions/
│       └── Dockerfile
├── .prettierrc
├── turbo.json
├── pyproject.toml
└── README.md
```

### Technology Justifications:

1. **Frontend (Vanilla HTML/CSS/JS)**:
   - **CSS Scroll-timeline**: For advanced scroll animations (auto-blur, auto-take-full, auto-display)
   - **CSS Grid & Flexbox**: For masonry layout and responsive design
   - **Intersection Observer API**: For scroll-triggered animations
   - **Video API**: For hero video switching and controls

2. **Backend (Python/FastAPI)**:
   - **FastAPI**: High performance, async support, automatic OpenAPI docs
   - **PostgreSQL**: Relational data with JSONB for flexibility
   - **Redis**: Caching and real-time pub/sub
   - **Celery**: Background task processing for cron jobs

3. **Integrations**:
   - **Stripe**: Payment processing with webhooks
   - **Discord API**: Bot integration for notifications
   - **Telegram Bot API**: Alternative notification channel
   - **Cloudflare R2**: S3-compatible storage for videos
   - **WebSocket**: Real-time updates for live features

4. **DevOps**:
   - **Docker**: Containerization for consistent environments
   - **GitHub Actions**: CI/CD pipeline
   - **Prometheus/Grafana**: Monitoring and alerting
   - **Nginx**: Reverse proxy and load balancing

## 6. AGENT CORE COMPETENCIES

### Required Skills (from detected relevant skills):

1. **frontend-design** (CRITICAL):
   - Create distinctive, production-grade gaming interface
   - Implement scroll animations with CSS scroll-timeline
   - Design responsive masonry grid for video cards
   - Create organic clip-path shapes for contact section
   - Ensure high performance with optimized video loading

2. **multi-agent-patterns**:
   - Design notification system with multiple delivery agents (Discord, Telegram, Email)
   - Implement payment webhook handler as independent agent
   - Create audio transcription service as separate processing agent
   - Design cron job scheduler with fault-tolerant execution agents

3. **composition-patterns**:
   - Build reusable UI components (cards, buttons, sections)
   - Implement flexible animation system with composable CSS classes
   - Design widget SDK with pluggable components
   - Create responsive design system with mobile-first composition

4. **planning-with-files**:
   - Implement complex video processing pipeline with task planning
   - Create migration system for database schema evolution
   - Design deployment pipeline with rollback planning
   - Implement monitoring dashboard with alert escalation plans

### Implementation Priority:

**Phase 1 (Weeks 1-2)**: Core Frontend Experience
- Complete HTML structure with all sections
- CSS implementation with scroll animations
- JavaScript for video switching and basic interactions
- Mobile responsive design

**Phase 2 (Weeks 3-4)**: Backend Foundation
- FastAPI setup with basic endpoints
- Database schema and migrations
- Authentication system
- Basic file upload to R2

**Phase 3 (Weeks 5-6)**: Payment & Notifications
- Stripe integration with webhooks
- Discord/Telegram bot setup
- Real-time WebSocket server
- Admin UI foundation

**Phase 4 (Weeks 7-8)**: Advanced Features
- Audio transcription service
- Cron job scheduler
- Widget SDK
- Monitoring and CI/CD

**Phase 5 (Weeks 9-10)**: Polish & Scale
- Performance optimization
- Security hardening
- Load testing
- Documentation and deployment

This blueprint provides a complete, production-ready architecture for devgame that satisfies all requirements from the prompt while maintaining the vanilla web frontend as specified. The Pentagon architecture ensures scalability, while the tech stack choices provide the necessary enterprise features without compromising on the requested simplicity of the frontend implementation.