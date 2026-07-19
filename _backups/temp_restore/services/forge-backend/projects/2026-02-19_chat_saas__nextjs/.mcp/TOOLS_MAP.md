# MCP Tools Map - Chat SAAS Project

## Project Architecture Tasks

### Level 1: Central (Gateway)
- **filesystem**: Create/update API routes, middleware, auth controllers
- **postgres**: Manage user sessions, JWT tokens, rate limiting tables
- **http**: Test API endpoints, validate responses
- **github**: Version control for gateway components

### Level 2: Transmission (Events)
- **redis**: Manage WebSocket connections, pub/sub channels
- **postgres**: Store conversation events, notifications
- **filesystem**: Create WebSocket handlers, event processors
- **http**: Test real-time event delivery

### Level 3: Substation (Logic)
- **filesystem**: Implement business logic controllers, AI pipeline
- **postgres**: Manage conversation history, AI memory, training data
- **redis**: Cache AI responses, conversation context
- **http**: Test AI response latency (<100ms)

### Widget Integration
- **filesystem**: Create TypeScript SDK, React components
- **http**: Test widget loading, context capture
- **github**: Manage widget releases, versioning

### Admin Dashboard
- **filesystem**: Build Next.js admin pages, components
- **postgres**: Query real-time conversations, user analytics
- **redis**: Monitor system metrics, live updates
- **http**: Test dashboard responsiveness

### Audio Support
- **filesystem**: Implement audio recording components
- **postgres**: Store transcription data, audio metadata
- **http**: Test audio upload/transcription flow

### Scheduled Jobs
- **filesystem**: Create cron jobs, background workers
- **postgres**: Run memory consolidation queries
- **redis**: Manage job queues, notifications

## Development Workflow

1. **Database Schema**: Use `postgres` tools to design and migrate tables
2. **API Development**: Use `filesystem` + `http` for endpoint creation/testing
3. **Real-time Features**: Use `redis` for WebSocket/event management
4. **AI Integration**: Use `http` to test AI API responses
5. **Deployment**: Use `github` for CI/CD pipeline management

## Monitoring & Debugging

- **Performance**: Use `redis` to monitor cache hit rates
- **Errors**: Use `postgres` to query error logs
- **Latency**: Use `http` to test response times
- **Storage**: Use `filesystem` to check logs, analytics data

## Security Tasks

- **Auth**: Use `postgres` to manage JWT blacklists
- **Validation**: Use `filesystem` to implement input sanitization
- **Secrets**: Use environment variables (not in MCP config)
- **Audit**: Use `postgres` to track security events
