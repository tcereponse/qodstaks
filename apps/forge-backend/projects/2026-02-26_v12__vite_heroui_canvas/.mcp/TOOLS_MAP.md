# MCP Tools Map - Anti-Aveugle Frontend System

## Pentagon Architecture Level Mapping

### Level 1: CentralController Tools
- **filesystem.read** - Read configuration files, schema definitions
- **filesystem.write** - Update gateway configurations, validation schemas
- **postgres.query** - Access user/organization data for auth gateway
- **web_search.search** - Research enterprise integration patterns, security best practices

### Level 2: TransmissionNetwork Tools
- **canvas_engine.parse_canvas** - Convert Canvas JSON to React components
- **canvas_engine.validate_bindings** - Verify interaction bindings integrity
- **notification_hub.send** - Test multi-channel notification delivery
- **notification_hub.configure** - Setup notification templates and routing

### Level 3: CoreProcessingEngine Tools
- **postgres.query** - Access application state, component data
- **filesystem.read/write** - Manage business logic modules
- **canvas_engine.execute_binding** - Test interaction bindings (openUrl, navigate, etc.)

### Level 4: ComponentFactory Tools
- **canvas_engine.generate_component** - Create HeroUI components from Canvas specs
- **filesystem.write** - Write generated component files
- **web_search.search** - Find UI pattern implementations, accessibility guidelines

### Level 5: RenderingLayer Tools
- **filesystem.read** - Access component templates, style definitions
- **canvas_engine.render_preview** - Generate component previews
- **postgres.query** - Fetch component rendering configurations

## Project-Specific Tasks

### Canvas-to-Code Conversion
1. Use `canvas_engine.parse_canvas` to analyze Canvas JSON
2. Use `canvas_engine.generate_component` to create React/TypeScript components
3. Use `filesystem.write` to save generated components
4. Use `canvas_engine.validate_bindings` to ensure interaction integrity

### Enterprise Integration Setup
1. Use `web_search.search` for Stripe/Cloudflare integration patterns
2. Use `notification_hub.configure` to setup multi-channel notifications
3. Use `postgres.query` to verify multi-tenant data structures

### Performance Optimization
1. Use `canvas_engine.render_preview` to test rendering performance
2. Use `postgres.query` to analyze component loading patterns
3. Use `filesystem.read` to review code-splitting configurations

### Security & Multi-Tenancy
1. Use `postgres.query` to validate tenant isolation
2. Use `web_search.search` for JWT best practices
3. Use `notification_hub.send` to test secure notifications

## Environment Variables Required
```bash
# Canvas & Engine
CANVAS_API_KEY=your_canvas_api_key

# Payments
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...

# Storage
CLOUDFLARE_R2_ACCESS_KEY=your_access_key
CLOUDFLARE_R2_SECRET_KEY=your_secret_key
CLOUDFLARE_R2_ACCOUNT_ID=your_account_id

# Notifications
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
EXPO_ACCESS_TOKEN=your_expo_access_token

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/anti_aveugle_db

# Search
BING_SEARCH_API_KEY=your_bing_search_key
```

## Server Implementation Notes

### Canvas Engine Server (`./mcp-servers/canvas-engine-server.js`)
```javascript
// This server implements Canvas JSON parsing, component generation,
// and interaction binding validation for the Pentagon Architecture

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

// Implement tools for:
// 1. Canvas JSON parsing and validation
// 2. React/HeroUI component generation
// 3. Interaction binding execution
// 4. Style preservation (CSS-in-JS)
// 5. Real-time preview rendering
```

### Notification Hub Server (`./mcp-servers/notification-server.js`)
```javascript
// This server handles multi-channel notifications for the TransmissionNetwork level

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

// Implement tools for:
// 1. Push notifications via Expo
// 2. Telegram bot messaging
// 3. Discord webhook integration
// 4. Notification templating and routing
// 5. Delivery status tracking
```