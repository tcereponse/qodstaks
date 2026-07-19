# MCP Tools Map - SAAS CONVEX

## Project Architecture Tasks

### File System Operations
- **filesystem/list_directory**: Browse project structure
- **filesystem/read_file**: View source code, configs, documentation
- **filesystem/write_file**: Create/update files
- **filesystem/delete_file**: Remove files

### Database Management
- **postgres/query**: Query user data, conversations, analytics
- **postgres/execute**: Update user settings, conversation states
- **postgres/list_tables**: View database schema

### Convex Backend Operations
- **convex/query**: Query real-time chat data, user sessions
- **convex/mutation**: Update conversation states, AI memory
- **convex/action**: Execute scheduled jobs, notifications
- **convex/list_functions**: View available Convex functions

### Web & Research
- **web-search/search**: Research competitors, support solutions
- **web-search/news**: Stay updated on AI support trends

### Version Control
- **github/list_issues**: Track development tasks
- **github/create_issue**: Log bugs or feature requests
- **github/list_pull_requests**: Review code changes
- **github/create_pull_request**: Submit code changes

## Common Workflows

### 1. Development & Debugging
```
1. filesystem/read_file → View error logs
2. postgres/query → Check database state
3. convex/query → Verify real-time data
4. github/create_issue → Log bug
```

### 2. Feature Implementation
```
1. web-search/search → Research best practices
2. filesystem/write_file → Create new components
3. convex/mutation → Add new backend functions
4. github/create_pull_request → Submit changes
```

### 3. Production Support
```
1. postgres/query → Analyze conversation metrics
2. convex/query → Monitor real-time chat load
3. filesystem/read_file → Check system logs
4. web-search/search → Troubleshoot issues
```

### 4. AI Training Pipeline
```
1. postgres/query → Fetch human responses for training
2. convex/mutation → Update AI memory system
3. filesystem/write_file → Update training datasets
```

## Environment Variables Required

```bash
# PostgreSQL
PGPASSWORD=your_postgres_password

# Convex
CONVEX_DEPLOY_KEY=your_convex_deploy_key

# Web Search
SERPER_API_KEY=your_serper_api_key

# GitHub
GITHUB_TOKEN=your_github_token
```