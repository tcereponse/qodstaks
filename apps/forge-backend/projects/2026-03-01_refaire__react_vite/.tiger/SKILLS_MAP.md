# SKILLS MAP

## Priority Matrix
| Component | Skill | Priority | Usage |
|-----------|-------|----------|-------|
| **Level 1: Central Controller** | `react_vite` | HIGH | Main application framework for all UI components |
| **Level 1: Central Controller** | `typescript` | HIGH | Type safety across all levels, especially gateway types |
| **Level 1: Central Controller** | `node_express` | HIGH | API Gateway server implementation |
| **Level 1: Central Controller** | `jwt_auth` | HIGH | Authentication & session management in AuthGateway |
| **Level 2: Transmission Network** | `socket_io` | HIGH | WebSocketManager for real-time communication |
| **Level 2: Transmission Network** | `redis` | HIGH | EventBus pub/sub and NotificationHub backend |
| **Level 3: Substation** | `react_vite` | HIGH | All feature components (dashboard, auth forms, etc.) |
| **Level 3: Substation** | `stripe_api` | HIGH | PaymentService integration |
| **Level 3: Substation** | `openai_whisper` | MEDIUM | AudioTranscriber for voice features |
| **Level 3: Substation** | `canvas_api` | MEDIUM | CanvasProcessor for JSON rendering |
| **Level 4: Industrial Supply** | `postgresql` | HIGH | DatabaseClient for primary data store |
| **Level 4: Industrial Supply** | `redis` | HIGH | RedisCache for session & data caching |
| **Level 4: Industrial Supply** | `cloudflare_r2` | MEDIUM | R2Storage for media uploads |
| **Level 4: Industrial Supply** | `sqlite` | LOW | SQLiteLocal for PWA offline support |
| **Cross-Level** | `docker` | HIGH | Containerization for all services |
| **Cross-Level** | `github_actions` | MEDIUM | CI/CD pipeline automation |
| **Cross-Level** | `jest` | MEDIUM | Unit & integration testing |

## Integration Guide

### Level 1: Central Controller
- **`src/Level1_CentralController/System.ts`** → Use `node_express` for server setup, `typescript` for type definitions.
- **`src/Level1_CentralController/AuthGateway.ts`** → Use `jwt_auth` for token validation, `redis` for session storage.
- **`src/Level1_CentralController/APIGateway.ts`** → Use `node_express` routing middleware.
- **`src/Level1_CentralController/RateLimiter.ts`** → Use `redis` for token bucket implementation.
- **`src/Level1_CentralController/types/gateway.types.ts`** → Use `typescript` for interface definitions.

### Level 2: Transmission Network
- **`src/Level2_TransmissionNetwork/WebSocketManager.ts`** → Use `socket_io` for WebSocket server/client management.
- **`src/Level2_TransmissionNetwork/EventBus.ts`** → Use `redis` pub/sub for cross-service events.
- **`src/Level2_TransmissionNetwork/SyncEngine.ts`** → Use `socket_io` for real-time sync, `redis` for state management.
- **`src/Level2_TransmissionNetwork/NotificationHub.ts`** → Use `redis` for queue, integrate with email/Telegram/Discord APIs.
- **`src/Level2_TransmissionNetwork/api/`** → Use `node_express` for REST endpoints, `socket_io` for WebSocket routes.

### Level 3: Substation
- **`src/Level3_Substation/features/`** → Use `react_vite` for all React components, `typescript` for type safety.
- **`src/Level3_Substation/CanvasProcessor.ts`** → Use `canvas_api` for rendering, `typescript` for JSON schema validation.
- **`src/Level3_Substation/InteractionMapper.ts`** → Use `typescript` for mapping logic.
- **`src/Level3_Substation/PaymentService.ts`** → Use `stripe_api` for payment processing & webhooks.
- **`src/Level3_Substation/AudioTranscriber.ts`** → Use `openai_whisper` or Deepgram API for voice transcription.
- **`src/Level3_Substation/WidgetSDK.ts`** → Use `react_vite` for embeddable components, `typescript` for SDK types.

### Level 4: Industrial Supply
- **`src/Level4_IndustrialSupply/DatabaseClient.ts`** → Use `postgresql` with connection pooling.
- **`src/Level4_IndustrialSupply/RedisCache.ts`** → Use `redis` client for caching layer.
- **`src/Level4_IndustrialSupply/R2Storage.ts`** → Use `cloudflare_r2` SDK for file uploads.
- **`src/Level4_IndustrialSupply/SQLiteLocal.ts`** → Use `sqlite` for local PWA database.
- **`src/Level4_IndustrialSupply/shared/db/schema.ts`** → Use `typescript` for database schema definitions.

### DevOps & Cross-Cutting
- **Dockerization** → Use `docker` to containerize each level independently.
- **CI/CD** → Use `github_actions` for automated testing & deployment.
- **Testing** → Use `jest` for unit/integration tests across all levels.
- **Monitoring** → Implement logging & metrics using existing `node_express` middleware.