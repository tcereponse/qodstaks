# MCP Tools Map

## Project: gzmre - Notion des jeux vidéo

### Core Development Tasks

#### 1. HTML/CSS/JS Development
- **filesystem:read_file** - Read HTML templates, CSS files, JS modules
- **filesystem:write_file** - Write UI components, styles, scripts
- **filesystem:list_files** - Browse project structure
- **filesystem:get_file_info** - Check file metadata

#### 2. Database Operations
- **sqlite:query** - Query game collection, user data, tags
- **sqlite:execute** - Create tables, insert games, update status
- **sqlite:list_tables** - View database schema
- **postgres:query** - For production database operations
- **postgres:execute** - Production data management

#### 3. API Integration
- **http:get** - Fetch game data from external APIs (RAWG, IGDB)
- **http:post** - Send data to cloud sync service
- **http:put** - Update user preferences
- **http:delete** - Remove game entries

#### 4. Data Management
- **filesystem:read_directory** - Browse data exports
- **filesystem:create_directory** - Organize export folders
- **sqlite:export** - Export collection to JSON/CSV
- **sqlite:import** - Import from other platforms

#### 5. Testing & Debugging
- **http:request** - Test API endpoints
- **filesystem:read_file** - Check logs, error files
- **sqlite:query** - Verify data integrity

#### 6. Build & Deployment
- **filesystem:list_files** - Check build artifacts
- **filesystem:write_file** - Update config files
- **http:get** - Verify deployment status

### Specific Use Cases

#### Game Collection Management
1. **Add Game**: sqlite:execute + http:get (fetch metadata)
2. **Update Status**: sqlite:execute
3. **Filter Games**: sqlite:query with WHERE clauses
4. **Generate Stats**: sqlite:query with aggregations

#### Widget SDK Development
1. **Read Component**: filesystem:read_file (widget.js)
2. **Test API**: http:request (widget endpoints)
3. **Update Docs**: filesystem:write_file (README.md)

#### Social Features
1. **Generate Image**: http:post (to image generation service)
2. **Share Data**: sqlite:query + http:post (to sharing API)

#### Cloud Sync
1. **Backup**: sqlite:export + http:post (to cloud)
2. **Restore**: http:get + sqlite:import

### Environment Setup
- **Development**: Use sqlite server for local testing
- **Production**: Use postgres server for cloud database
- **Filesystem**: All project files accessible
- **HTTP**: External API calls and cloud services

### Security Notes
- API keys should be managed via environment variables
- User data queries should include WHERE user_id = ?
- File operations limited to project directory
- HTTP requests validated for CORS and security