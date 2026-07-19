# SKILLS MAP

## Priority Matrix
| Component | Skill | Priority | Usage |
|-----------|-------|----------|-------|
| Frontend (HTML/CSS/JS) | `vanilla_web` | HIGH | Main application structure, styling, and interactivity |
| Backend API Gateway | `nodejs` | HIGH | Request routing, middleware, and API orchestration |
| Real-time Communication | `websocket` | HIGH | Live updates, notifications, and chat features |
| Payment Processing | `stripe` | HIGH | Secure payment transactions and subscription management |
| File Storage | `r2_s3` | HIGH | Video, image, and asset storage with CDN delivery |
| Authentication | `auth` | HIGH | User authentication, authorization, and session management |
| Notifications | `discord` | MEDIUM | Community engagement and user notifications |
| Notifications | `telegram` | MEDIUM | Alternative notification channel for users |
| Audio Processing | `audio` | MEDIUM | Video transcription and audio analysis services |
| Scheduled Tasks | `cron` | MEDIUM | Automated jobs, cleanup, and reporting |
| Admin Interface | `admin_ui` | MEDIUM | Content management and system administration |
| Database | `database` | HIGH | Data persistence and business logic storage |
| Caching | `cache` | MEDIUM | Performance optimization with Redis caching |
| State Management | `state` | MEDIUM | Frontend application state management |
| Mobile Responsiveness | `responsive` | HIGH | Adaptive design for mobile and tablet devices |
| Widget SDK | `widget_sdk` | LOW | Embeddable components for third-party integration |
| CI/CD Pipeline | `ci_cd` | MEDIUM | Automated testing, building, and deployment |
| Monitoring | `monitoring` | LOW | System health checks and performance tracking |

## Integration Guide

### Level 1: Central Controller (Gateway)
- **`index.html`** → `vanilla_web` (e:/Qodstaks/skills/vanilla_web/html_structure)
- **`assets/css/main.css`** → `vanilla_web` (e:/Qodstaks/skills/vanilla_web/css_framework)
- **`assets/js/app.js`** → `vanilla_web` (e:/Qodstaks/skills/vanilla_web/js_controller)
- **`nginx.conf`** → `nodejs` (e:/Qodstaks/skills/nodejs/production_config)
- **`api-gateway/`** → `nodejs` (e:/Qodstaks/skills/nodejs/api_gateway)

### Level 2: Transmission Network (Events)
- **`src/modules/websocket/`** → `websocket` (e:/Qodstaks/skills/websocket/server)
- **`src/modules/notifications/`** → `discord` + `telegram` (e:/Qodstaks/skills/discord/bot, e:/Qodstaks/skills/telegram/bot)
- **`src/modules/events/`** → `nodejs` (e:/Qodstaks/skills/nodejs/event_bus)
- **`assets/js/realtime.js`** → `websocket` (e:/Qodstaks/skills/websocket/client)

### Level 3: Substation (Business Logic)
- **`src/modules/payments/`** → `stripe` (e:/Qodstaks/skills/stripe/integration)
- **`src/modules/storage/`** → `r2_s3` (e:/Qodstaks/skills/r2_s3/upload_management)
- **`src/modules/auth/`** → `auth` (e:/Qodstaks/skills/auth/multi_tenant)
- **`src/modules/audio/`** → `audio` (e:/Qodstaks/skills/audio/transcription)
- **`src/modules/cron/`** → `cron` (e:/Qodstaks/skills/cron/jobs)
- **`src/modules/admin/`** → `admin_ui` (e:/Qodstaks/skills/admin_ui/backend)

### Level 4: Microgrid (Data Layer)
- **`src/database/`** → `database` (e:/Qodstaks/skills/database/schemas_migrations)
- **`src/models/`** → `database` (e:/Qodstaks/skills/database/models_validation)
- **`src/cache/`** → `cache` (e:/Qodstaks/skills/cache/redis)
- **`src/storage/`** → `r2_s3` (e:/Qodstaks/skills/r2_s3/abstraction)
- **`assets/js/state.js`** → `state` (e:/Qodstaks/skills/state/management)

### Level 5: EndUser (Presentation)
- **`components/`** → `vanilla_web` (e:/Qodstaks/skills/vanilla_web/components)
- **`sections/`** → `vanilla_web` (e:/Qodstaks/skills/vanilla_web/sections)
- **`animations/`** → `vanilla_web` (e:/Qodstaks/skills/vanilla_web/animations)
- **`responsive/`** → `responsive` (e:/Qodstaks/skills/responsive/mobile_styles)
- **`widget-sdk/`** → `widget_sdk` (e:/Qodstaks/skills/widget_sdk/embeddable)

### DevOps & Infrastructure
- **CI/CD Pipeline** → `ci_cd` (e:/Qodstaks/skills/ci_cd/pipeline)
- **Monitoring** → `monitoring` (e:/Qodstaks/skills/monitoring/health_checks)

## Skill Implementation Notes

1. **`vanilla_web`** is the foundation skill - all frontend components should follow its patterns for consistency
2. **`nodejs`** serves as the backbone for backend services and API orchestration
3. **Priority HIGH** skills are critical for MVP launch and core functionality
4. **Priority MEDIUM** skills enhance user experience and system reliability
5. **Priority LOW** skills are for extended features and can be implemented post-launch
6. All skills should be integrated following the Pentagon Architecture layers for clean separation
7. Cross-skill dependencies should be managed through well-defined interfaces and event communication

## Skill Dependencies
- `websocket` depends on `nodejs` for server infrastructure
- `stripe` depends on `auth` for user identification
- `admin_ui` depends on `auth` for access control
- All backend modules depend on `database` for data persistence
- `widget_sdk` depends on `vanilla_web` for component patterns

This skills map provides a clear roadmap for implementing devgame with proper skill allocation and priority-based development sequencing.