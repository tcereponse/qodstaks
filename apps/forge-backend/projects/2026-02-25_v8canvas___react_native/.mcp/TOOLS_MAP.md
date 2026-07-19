# MCP Tools Map - v8canvas_

## Level 1: Central Controller Tools

### Filesystem Operations
- `read_file` - Read configuration files, design specs, component templates
- `write_file` - Write generated components, configuration updates
- `list_directory` - Browse project structure, check module organization

### Database Operations
- `execute_sql` - Query design projects, user data, tenant configurations
- `insert_design_spec` - Store new Canvas JSON specifications
- `get_tenant_limits` - Retrieve rate limiting and quota information

## Level 2: Transmission Network Tools

### HTTP Client
- `http_request` - Call external APIs (Stripe, Telegram, Discord, Cloudflare R2)
- `webhook_test` - Test webhook endpoints for payment/notification systems

### Design Parser Server
- `parse_canvas_json` - Convert Figma/Canvas JSON to React Native component tree
- `validate_design_spec` - Check design specification compliance
- `extract_interactions` - Parse interactions dictionary from Canvas

## Level 3: Processing Core Tools

### Real-time Server
- `create_websocket_channel` - Establish real-time design update channels
- `broadcast_design_update` - Push design changes to connected clients
- `monitor_session_health` - Track active design sessions and connections

### Media Processing
- `upload_to_r2` - Upload media files to Cloudflare R2
- `transcribe_audio` - Process audio files for transcription
- `optimize_image` - Compress and optimize image assets

## Level 4: Integration Layer Tools

### Notification System
- `send_push_notification` - Send mobile push notifications
- `send_telegram_message` - Broadcast to Telegram channels
- `send_discord_webhook` - Post to Discord webhooks

### Payment Integration
- `create_stripe_session` - Create Stripe checkout sessions
- `verify_payment` - Validate payment webhooks
- `get_subscription_status` - Check user subscription tiers

## Level 5: Edge Deployment Tools

### Cron Management
- `schedule_cron_job` - Set up scheduled tasks for analytics
- `run_maintenance_task` - Execute database cleanup, cache invalidation

### Health Monitoring
- `check_system_health` - Monitor all service health statuses
- `get_performance_metrics` - Retrieve latency and memory usage data

## Project-Specific Workflows

1. **Design-to-Code Pipeline**:
   - `parse_canvas_json` → `validate_design_spec` → `write_file` (generated components)

2. **Real-time Collaboration**:
   - `create_websocket_channel` → `broadcast_design_update` → `monitor_session_health`

3. **Multi-tenant Management**:
   - `execute_sql` (tenant data) → `get_tenant_limits` → `check_system_health`

4. **Media Processing Flow**:
   - `upload_to_r2` → `transcribe_audio` → `send_notification` (completion)

## Environment Variables Required

```bash
CANVAS_API_KEY=your_canvas_api_key
STRIPE_SECRET_KEY=sk_live_...
TELEGRAM_BOT_TOKEN=...
DISCORD_WEBHOOK_URL=...
CLOUDFLARE_R2_ACCESS_KEY=...
REDIS_URL=redis://...
JWT_SECRET=your_jwt_secret
```