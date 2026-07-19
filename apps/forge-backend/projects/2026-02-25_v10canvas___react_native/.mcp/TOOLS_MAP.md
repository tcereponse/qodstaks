# MCP Tools Map - v9canvas_ (Standard Nuclear 2.0)

## Level 1: Central Controller Tools

### Filesystem Server
- **read_file**: Read configuration files, canvas specs, component templates
- **write_file**: Write generated components, configuration updates
- **list_directory**: Browse project structure, check file organization
- **search_files**: Find specific components, utilities, or configurations

### Web Search Server
- **search_web**: Research design patterns, React Native best practices, API documentation
- **get_search_context**: Gather technical specifications for integrations

## Level 2: Transmission Network Tools

### Redis Server
- **redis_get**: Retrieve cached canvas data, session information
- **redis_set**: Cache parsed components, user sessions
- **redis_publish**: Broadcast real-time collaboration events
- **redis_subscribe**: Listen for collaboration updates

## Level 3: Data Processing Layer Tools

### PostgreSQL Server
- **query**: Execute SQL for user data, canvas projects, tenant information
- **execute**: Run migrations, update schemas, manage multi-tenant data
- **list_tables**: Inspect database structure for debugging

### Stripe Server
- **stripe_create_customer**: Create tenant billing accounts
- **stripe_create_subscription**: Manage premium feature subscriptions
- **stripe_list_invoices**: Retrieve billing history
- **stripe_create_payment_intent**: Process payments

## Level 4: Business Logic Layer Tools

### Canvas Parser Server
- **parse_canvas_spec**: Convert JSON canvas to React Native component tree
- **validate_canvas**: Check canvas specification integrity
- **generate_component**: Create individual React Native components
- **map_interactions**: Bind canvas interactions to business logic

### Media Processor Server
- **transcribe_audio**: Process audio files for accessibility features
- **optimize_image**: Compress and optimize canvas images
- **extract_metadata**: Get media file information

## Level 5: Client Interface Tools

### Filesystem Server (Client-side)
- **read_file**: Access local component files, configuration
- **write_file**: Save generated components to project
- **list_directory**: Navigate React Native project structure

## Workflow Integration

### Canvas-to-Code Pipeline
1. **parse_canvas_spec** → Convert design to component tree
2. **generate_component** → Create React Native components
3. **write_file** → Save components to project
4. **redis_set** → Cache parsed components

### Multi-Tenant Management
1. **query** → Retrieve tenant data from PostgreSQL
2. **stripe_create_subscription** → Setup billing
3. **redis_set** → Cache tenant configuration

### Real-time Collaboration
1. **redis_publish** → Broadcast canvas changes
2. **redis_subscribe** → Listen for updates
3. **write_file** → Sync component changes

### Media Processing Workflow
1. **transcribe_audio** → Process uploaded audio
2. **optimize_image** → Compress canvas images
3. **query** → Store metadata in database

## Environment Variables Required

```bash
# Database
PGPASSWORD=your_postgres_password

# External APIs
SERPAPI_KEY=your_serpapi_key
STRIPE_SECRET_KEY=your_stripe_secret_key
CANVAS_API_KEY=your_canvas_parser_key

# AWS for Media Processing
AWS_ACCESS_KEY=your_aws_access_key
AWS_SECRET_KEY=your_aws_secret_key
```