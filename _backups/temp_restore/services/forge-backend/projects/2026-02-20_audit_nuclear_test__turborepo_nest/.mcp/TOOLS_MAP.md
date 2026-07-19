# MCP Tools Map - Nuclear Audit Platform

## Project Structure Overview

### Core Applications
- `apps/web/` - Next.js 14 frontend (Gateway)
- `apps/api/` - NestJS backend (Central)
- `apps/ai-agent/` - AI RAG agent (Intelligence)
- `apps/websocket/` - Real-time monitoring (Surveillance)
- `apps/worker/` - Background jobs (Operations)

### Shared Packages
- `packages/config/` - Shared configurations
- `packages/types/` - TypeScript definitions
- `packages/ui/` - Shared UI components
- `packages/db/` - Database schemas & migrations
- `packages/auth/` - Authentication utilities
- `packages/ai/` - AI/ML utilities
- `packages/notifications/` - Notification services

## MCP Tools Mapping

### Filesystem Tools
- **list_directory** - Explore project structure
- **read_file** - View configuration files, source code
- **write_file** - Update configurations, create new files
- **search_files** - Find specific implementations

**Common Tasks:**
- View Next.js app router structure
- Check NestJS module configurations
- Review shared package exports
- Examine database migration files

### PostgreSQL Tools
- **query** - Execute SQL queries on nuclear_audit database
- **list_tables** - View database schema
- **describe_table** - Examine table structures

**Database Schema Areas:**
1. **Multi-tenancy Tables**
   - `tenants` - Client organizations
   - `tenant_users` - User-tenant mappings
   - `tenant_configs` - Per-client configurations

2. **Authentication & RBAC**
   - `users` - User accounts
   - `roles` - Role definitions
   - `permissions` - Fine-grained permissions
   - `sessions` - Active sessions

3. **Nuclear Audit Data**
   - `audit_logs` - Audit trail entries
   - `sensor_readings` - Real-time monitoring data
   - `compliance_checks` - Regulatory compliance records
   - `incident_reports` - Incident documentation

4. **AI & RAG System**
   - `document_chunks` - Vectorized document chunks
   - `embeddings` - AI embeddings cache
   - `rag_sessions` - AI query sessions

5. **Billing & Subscriptions**
   - `subscriptions` - Stripe subscription data
   - `invoices` - Billing records
   - `usage_metrics` - Usage tracking

### Web Search Tools
- **search** - Search for nuclear regulations, IAEA standards
- **news** - Find latest nuclear industry news

**Search Use Cases:**
- IAEA safety standards updates
- Nuclear regulatory compliance changes
- Industry best practices
- Technical documentation

### GitHub Tools
- **list_repos** - View repository structure
- **read_file** - Access GitHub files
- **search_code** - Search across codebase

**GitHub Integration:**
- Review PRs and issues
- Check CI/CD workflows
- Access package.json dependencies

### Redis Tools
- **get** - Retrieve cached data
- **keys** - List cache keys
- **info** - Get Redis server info

**Redis Cache Areas:**
- User sessions
- Real-time monitoring data
- AI embeddings cache
- Rate limiting data
- WebSocket connections

## Common Development Workflows

### 1. Database Schema Updates
```
1. Use filesystem tools to view migration files
2. Use postgres tools to examine current schema
3. Create new migration with filesystem tools
4. Test queries with postgres tools
```

### 2. AI RAG System Development
```
1. Search for regulations with web-search tools
2. View AI agent code with filesystem tools
3. Check embeddings in database with postgres tools
4. Monitor cache with redis tools
```

### 3. Multi-tenancy Implementation
```
1. Review tenant tables with postgres tools
2. Check auth middleware with filesystem tools
3. Test isolation with postgres queries
4. Verify cache separation with redis tools
```

### 4. Real-time Monitoring
```
1. Examine WebSocket server code
2. Check Redis for connection tracking
3. Review sensor data schema
4. Test notification integrations
```

## Environment Variables Required

```bash
# PostgreSQL
PGPASSWORD=your_password

# Web Search
BING_SEARCH_API_KEY=your_key

# GitHub
GITHUB_TOKEN=your_github_token

# Redis (optional, defaults to localhost:6379)
REDIS_URL=redis://localhost:6379
```

## Security Notes

1. **Database Access**: PostgreSQL server has read/write access to production-like schema
2. **File Access**: Filesystem tools can access entire project directory
3. **Search Limits**: Web search may have rate limits
4. **GitHub Permissions**: Token needs repo read access
5. **Redis Access**: Full access to Redis instance

## Troubleshooting

- Ensure all services are running locally
- Check environment variables are set
- Verify network connectivity between services
- Monitor MCP server logs for errors