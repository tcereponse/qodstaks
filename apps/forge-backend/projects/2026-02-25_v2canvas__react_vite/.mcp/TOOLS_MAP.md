# MCP Tools Map - v2canvas Project

## Project Architecture Overview

**Pentagon Architecture 2.0 Implementation:**

### Level 1: Gateway Layer Tools
| Task | MCP Tool | Server | Description |
|------|----------|--------|-------------|
| Canvas JSON Parsing | `parse_canvas_json` | canvas-parser | Convert canvas JSON to React component structure |
| API Client Management | `list_apis`, `call_api` | filesystem | Manage API client configurations |
| Router Configuration | `read_file`, `write_file` | filesystem | Edit React Router configurations |
| Theme Provider Setup | `read_file`, `write_file` | filesystem | Configure NextUI and theme providers |

### Level 2: Transmission Layer Tools
| Task | MCP Tool | Server | Description |
|------|----------|--------|-------------|
| Event Bus Management | `list_events`, `emit_event` | filesystem | Manage global event system |
| WebSocket Connections | `manage_websocket` | notification-service | Handle real-time connections |
| Push Notifications | `send_notification`, `list_notifications` | notification-service | Deliver and manage notifications |
| Interaction Binding | `bind_interaction`, `list_bindings` | canvas-parser | Map canvas interactions to handlers |

### Level 3: Substation Layer Tools
| Task | MCP Tool | Server | Description |
|------|----------|--------|-------------|
| Canvas Rendering Logic | `render_canvas`, `optimize_rendering` | canvas-parser | Core canvas engine operations |
| Business Rule Validation | `validate_interaction`, `check_business_rules` | canvas-parser | Validate triggers and bindings |
| Admin Logic Operations | `execute_admin_logic` | filesystem | Admin panel business operations |
| Performance Monitoring | `monitor_performance` | filesystem | Track latency and memory usage |

### Level 4: Microgrid Layer Tools
| Task | MCP Tool | Server | Description |
|------|----------|--------|-------------|
| State Management | `query_state`, `update_state` | filesystem | Zustand store operations |
| Database Operations | `query_db`, `execute_sql` | postgres | PostgreSQL database interactions |
| Cache Management | `get_cache`, `set_cache` | filesystem | Component and data caching |
| Local Storage | `read_local_storage`, `write_local_storage` | filesystem | Browser storage operations |

### Level 5: Core Layer Tools
| Task | MCP Tool | Server | Description |
|------|----------|--------|-------------|
| Component Generation | `generate_component` | canvas-parser | Create React components from canvas specs |
| Design System Sync | `sync_design_system` | filesystem | Maintain NextUI consistency |
| Glassmorphism Effects | `apply_glassmorphism` | canvas-parser | Apply glassmorphism styling |
| Animation Configuration | `configure_animations` | canvas-parser | Setup Framer Motion animations |

## Development Workflow Tools

### Canvas-to-Code Translation
| Task | MCP Tool | Server |
|------|----------|--------|
| Import Canvas JSON | `import_canvas` | canvas-parser |
| Map to NextUI Components | `map_components` | canvas-parser |
| Generate React Code | `generate_react_code` | canvas-parser |
| Validate Fidelity | `validate_fidelity` | canvas-parser |

### Interaction Implementation
| Task | MCP Tool | Server |
|------|----------|--------|
| Define Triggers | `define_trigger` | canvas-parser |
| Create Bindings | `create_binding` | canvas-parser |
| Test Interactions | `test_interaction` | canvas-parser |
| Debug Bindings | `debug_binding` | canvas-parser |

### Performance Optimization
| Task | MCP Tool | Server |
|------|----------|--------|
| Monitor Latency | `check_latency` | filesystem |
| Optimize Rendering | `optimize_render` | canvas-parser |
| Memory Analysis | `analyze_memory` | filesystem |
| Bundle Optimization | `optimize_bundle` | filesystem |

### Cross-Platform Development
| Task | MCP Tool | Server |
|------|----------|--------|
| Responsive Testing | `test_responsive` | filesystem |
| Mobile Optimization | `optimize_mobile` | filesystem |
| Desktop Testing | `test_desktop` | filesystem |
| Breakpoint Management | `manage_breakpoints` | filesystem |

## Administrative Tools

| Task | MCP Tool | Server |
|------|----------|--------|
| User Management | `manage_users` | postgres |
| Analytics Review | `get_analytics` | postgres |
| Notification Management | `manage_notifications` | notification-service |
| System Configuration | `configure_system` | filesystem |

## External Integration Tools

| Task | MCP Tool | Server |
|------|----------|--------|
| Web Search | `search_web` | web-search |
| Documentation Lookup | `search_docs` | web-search |
| API Documentation | `get_api_docs` | web-search |
| Design System Reference | `search_design_system` | web-search |

## File Structure Operations

| Task | MCP Tool | Server |
|------|----------|--------|
| Browse Project | `list_directory` | filesystem |
| Read Source Files | `read_file` | filesystem |
| Write Components | `write_file` | filesystem |
| Create Directories | `create_directory` | filesystem |
| Delete Files | `delete_file` | filesystem |

---

**Usage Notes:**
1. All canvas-related operations use the `canvas-parser` server
2. Database operations use the `postgres` server
3. Real-time features use the `notification-service` server
4. File operations use the `filesystem` server
5. External research uses the `web-search` server

**Environment Variables Required:**
- `PGPASSWORD`: PostgreSQL database password
- `SERPAPI_API_KEY`: For web search functionality
- `PUSHER_*`: For real-time notification service

**Performance Targets:**
- Canvas parsing: <50ms
- Component generation: <100ms
- State updates: <50ms
- Notification delivery: <200ms