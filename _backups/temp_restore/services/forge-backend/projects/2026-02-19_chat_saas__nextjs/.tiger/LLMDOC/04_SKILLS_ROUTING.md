# SKILLS MAP

## Priority Matrix
| Component | Skill | Priority | Usage |
|-----------|-------|----------|-------|
| Gateway | `auth-jwt` | HIGH | JWT validation, session management |
| Gateway | `rate-limiter` | HIGH | API rate limiting |
| Gateway | `security-filter` | MEDIUM | XSS/SQL injection protection |
| Transmission | `websocket-server` | HIGH | Real-time event distribution |
| Transmission | `pub-sub` | HIGH | Message routing, notifications |
| Transmission | `webhook-dispatcher` | MEDIUM | External system integrations |
| Substation | `ai-pipeline` | HIGH | Message → AI processing → Response |
| Substation | `memory-manager` | HIGH | Create/retrieve memories from human responses |
| Substation | `audio-processor` | MEDIUM | Audio recording/transcription handling |
| Microgrid | `conversation-store` | HIGH | Messages, sessions, metadata persistence |
| Microgrid | `memory-repository` | HIGH | Training data storage |
| Microgrid | `user-profile-cache` | MEDIUM | Cached user data for performance |
| EndUser | `widget-state` | HIGH | Chat bubble state, visibility |
| EndUser | `session-tracker` | HIGH | User session data collection |
| EndUser | `audio-recorder` | MEDIUM | Client-side audio capture |
| EndUser | `context-collector` | MEDIUM | Page metadata, events, screenshots |

## Integration Guide

### Gateway (Level 1)
- **Authentication**: `e:/Qodstaks/skills/auth-jwt/` → JWT validation for API endpoints
- **Rate Limiting**: `e:/Qodstaks/skills/rate-limiter/` → Protect against API abuse
- **Security**: `e:/Qodstaks/skills/security-filter/` → Input validation and XSS protection

### Transmission (Level 2)
- **Real-time Events**: `e:/Qodstaks/skills/websocket-server/` → WebSocket connections for live chat
- **Message Routing**: `e:/Qodstaks/skills/pub-sub/` → Route messages to appropriate conversations
- **Notifications**: `e:/Qodstaks/skills/pub-sub/` → Push notifications to admin/users
- **Webhooks**: `e:/Qodstaks/skills/webhook-dispatcher/` → External system integrations

### Substation (Level 3)
- **AI Processing**: `e:/Qodstaks/skills/ai-pipeline/` → Message processing and response generation
- **Memory Management**: `e:/Qodstaks/skills/memory-manager/` → Create/retrieve memories from human responses
- **Audio Handling**: `e:/Qodstaks/skills/audio-processor/` → Audio recording and transcription

### Microgrid (Level 4)
- **Data Storage**: `e:/Qodstaks/skills/conversation-store/` → Messages, sessions, metadata persistence
- **Training Data**: `e:/Qodstaks/skills/memory-repository/` → Store human responses for AI training
- **Performance**: `e:/Qodstaks/skills/user-profile-cache/` → Cached user data for faster responses

### EndUser (Level 5)
- **Widget State**: `e:/Qodstaks/skills/widget-state/` → Manage chat bubble visibility and state
- **Session Tracking**: `e:/Qodstaks/skills/session-tracker/` → Collect user session data
- **Audio Capture**: `e:/Qodstaks/skills/audio-recorder/` → Client-side audio recording
- **Context Collection**: `e:/Qodstaks/skills/context-collector/` → Gather page metadata and events

## Implementation Notes
1. **High Priority Skills**: Focus on `auth-jwt`, `websocket-server`, `ai-pipeline`, and `conversation-store` for MVP
2. **Skill Dependencies**: `pub-sub` depends on `websocket-server` for real-time functionality
3. **Data Flow**: Messages flow from EndUser → Gateway → Transmission → Substation → Microgrid
4. **Performance**: Use `user-profile-cache` to reduce database queries and maintain <100ms response times
5. **Security**: Implement `security-filter` at Gateway level and validate all inputs at each level

## Next Steps
1. Set up core infrastructure with High priority skills
2. Implement data models in Convex based on the schema
3. Create integration tests for skill interactions
4. Monitor performance metrics to ensure <100ms AI response times
5. Implement fallback mechanisms for when skills fail or degrade