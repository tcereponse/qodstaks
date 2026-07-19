# MCP Tools Map - v3canvas (Standard Nuclear 2.0)

## Gateway Layer Tools

### Canvas Parser Tools
- **parse_canvas_json** - Convert Canvas JSON to React AST
- **validate_canvas_schema** - Validate Canvas JSON against schema
- **generate_component_tree** - Generate React component hierarchy from AST
- **extract_styles** - Extract and normalize Canvas styles to Tailwind CSS

### API Client Tools
- **call_external_api** - Make authenticated API calls to external services
- **manage_api_keys** - Securely handle API credentials
- **mock_api_response** - Generate mock responses for development

### Router Tools
- **resolve_navigation** - Handle Canvas navigation triggers
- **generate_routes** - Create React Router routes from Canvas definitions
- **validate_route_permissions** - Check user permissions for routes

## Transmission Layer Tools

### Event Bus Tools
- **publish_event** - Publish events to the event bus
- **subscribe_to_event** - Subscribe to specific event types
- **list_event_handlers** - List all registered event handlers

### WebSocket Tools
- **establish_websocket** - Create WebSocket connections
- **send_realtime_update** - Send realtime updates to clients
- **manage_connections** - Manage active WebSocket connections

### Notification Tools
- **send_push_notification** - Send push notifications to users
- **schedule_notification** - Schedule future notifications
- **update_notification_preferences** - Manage user notification settings

## Substation Layer Tools

### Interaction Engine Tools
- **execute_trigger** - Execute Canvas interaction triggers
- **resolve_binding** - Resolve data bindings in components
- **validate_interaction** - Validate interaction patterns
- **simulate_interaction** - Simulate user interactions for testing

### State Management Tools
- **update_global_state** - Update Zustand global state
- **create_local_state** - Create component-local state
- **subscribe_to_state** - Subscribe to state changes
- **persist_state** - Persist state to storage

### Validation Tools
- **validate_canvas_json** - Comprehensive Canvas JSON validation
- **check_component_compatibility** - Verify component compatibility
- **audit_performance** - Performance audit for Canvas definitions

## Microgrid Layer Tools

### Canvas Store Tools
- **store_canvas_definition** - Persist Canvas definitions
- **retrieve_canvas** - Retrieve stored Canvas definitions
- **search_canvases** - Search through Canvas repository
- **version_canvas** - Create versioned Canvas snapshots

### User Preferences Tools
- **save_user_preferences** - Store user UI preferences
- **load_user_preferences** - Load user preferences
- **reset_preferences** - Reset to default preferences

### Cache Tools
- **cache_component** - Cache rendered components
- **invalidate_cache** - Invalidate stale cache entries
- **monitor_cache_performance** - Monitor cache hit/miss rates

## EndUser Layer Tools

### Component Tools
- **generate_component** - Generate React component from AST
- **apply_styles** - Apply Tailwind styles to components
- **wire_interactions** - Wire up interaction handlers
- **test_component** - Run component tests

### Hook Tools
- **create_custom_hook** - Create custom React hooks
- **validate_hook_deps** - Validate hook dependencies
- **monitor_hook_performance** - Monitor hook performance

### Context Tools
- **create_context** - Create React contexts
- **provide_context** - Provide context values
- **consume_context** - Consume context in components

## Development Tools

### Testing Tools
- **run_unit_tests** - Run component unit tests
- **run_integration_tests** - Run integration tests
- **generate_test_data** - Generate test data for Canvas definitions

### Performance Tools
- **measure_render_time** - Measure component render times
- **analyze_bundle** - Analyze Webpack/Vite bundle
- **optimize_images** - Optimize Canvas images

### Deployment Tools
- **build_production** - Create production build
- **deploy_to_cdn** - Deploy assets to CDN
- **rollback_deployment** - Rollback to previous version

## Integration Tools

### Stripe Integration
- **create_checkout_session** - Create Stripe checkout sessions
- **handle_webhook** - Process Stripe webhooks
- **manage_subscriptions** - Manage user subscriptions

### Admin UI Tools
- **generate_admin_panel** - Generate admin interface
- **manage_users** - User management operations
- **view_analytics** - View system analytics

## Monitoring Tools

### Health Check Tools
- **check_system_health** - Overall system health check
- **monitor_memory** - Monitor memory usage
- **check_latency** - Check system latency

### Logging Tools
- **search_logs** - Search through system logs
- **set_log_level** - Set logging level
- **export_logs** - Export logs for analysis