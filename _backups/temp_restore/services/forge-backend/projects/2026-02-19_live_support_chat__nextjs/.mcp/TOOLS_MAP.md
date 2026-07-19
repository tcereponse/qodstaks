# MCP Tools Map

## Project Development Tasks

### Database Operations
- **postgres/query**: Execute SQL queries for user data, conversations, memory training
- **postgres/schema**: Manage database schema for multi-tenant support
- **redis/get/set**: Handle real-time session data, conversation state

### File System Operations
- **filesystem/read**: Read configuration files, AI prompts, widget templates
- **filesystem/write**: Save generated code, configuration updates
- **filesystem/list**: Browse project structure for Next.js App Router

### Real-time & Events
- **convex/mutation**: Trigger Convex mutations for chat events
- **convex/query**: Fetch live conversation data for admin dashboard
- **convex/subscription**: Monitor real-time updates

### AI & Intelligence
- **ai-orchestrator/process**: Route queries through AI pipeline
- **ai-orchestrator/train**: Submit human responses for memory training
- **web-search/search**: External knowledge lookup for AI responses

### Monitoring & Debugging
- **redis/monitor**: Check real-time system performance
- **postgres/stats**: Analyze database performance metrics

## Common Workflows

1. **Widget Development**: filesystem → convex → redis
2. **AI Training Pipeline**: postgres → ai-orchestrator → filesystem
3. **Admin Dashboard**: convex → postgres → web-search
4. **Deployment Setup**: filesystem → postgres → redis

## Environment Variables Required
- OPENAI_API_KEY: For AI responses
- ANTHROPIC_API_KEY: For Claude integration
- BING_API_KEY: For web search context
- Database credentials in respective servers