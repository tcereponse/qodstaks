# SKILLS MAP - gzmre

## Priority Matrix
| Component | Skill | Priority | Usage |
|-----------|-------|----------|-------|
| **Niveau 1: Central** | | | |
| `router.js` | `vanilla_spa_router` | HIGH | Client-side routing with hash/history API |
| `app-controller.js` | `vanilla_state_machine` | HIGH | Application orchestration and flow control |
| `ui-manager.js` | `vanilla_modal_system` | HIGH | Modal, drawer, and notification management |
| `keyboard-shortcuts.js` | `vanilla_keyboard_nav` | HIGH | Global keyboard shortcuts system |
| `theme-manager.js` | `vanilla_theme_switcher` | MEDIUM | Dark/light mode and custom themes |
| | | | |
| **Niveau 2: Transmission** | | | |
| `event-bus.js` | `vanilla_event_bus` | HIGH | Pub/Sub system for component communication |
| `websocket-client.js` | `vanilla_websocket_client` | MEDIUM | Real-time notifications and updates |
| `sync-manager.js` | `vanilla_offline_sync` | HIGH | Cloud synchronization (IndexedDB ↔ API) |
| `notification-center.js` | `vanilla_toast_notifications` | MEDIUM | Toast notifications and Push API integration |
| `telegram-bot.js` | `vanilla_telegram_bot` | LOW | Telegram alerts integration |
| `discord-webhook.js` | `vanilla_discord_webhook` | LOW | Discord sharing integration |
| | | | |
| **Niveau 3: Substation** | | | |
| `game-manager.js` | `vanilla_crud_operations` | HIGH | Game CRUD operations and validation |
| `collection-logic.js` | `vanilla_data_aggregation` | HIGH | Collection management and statistics |
| `search-engine.js` | `vanilla_search_filter` | HIGH | Full-text search and advanced filtering |
| `recommendation-engine.js` | `vanilla_recommendation_engine` | MEDIUM | Game recommendation algorithms |
| `image-generator.js` | `vanilla_canvas_image_gen` | MEDIUM | Social image generation with Canvas API |
| `review-system.js` | `vanilla_rating_system` | MEDIUM | Rating and review system |
| `import-export.js` | `vanilla_data_import_export` | HIGH | JSON/CSV import/export transformations |
| | | | |
| **Niveau 4: Microgrid** | | | |
| `local-database.js` | `vanilla_indexeddb_wrapper` | HIGH | IndexedDB wrapper with schema management |
| `cache-manager.js` | `vanilla_cache_manager` | MEDIUM | LRU cache for API data |
| `state-store.js` | `vanilla_state_management` | HIGH | Redux-like global state management |
| `file-upload.js` | `vanilla_file_upload` | MEDIUM | Image upload to R2/S3 with presigned URLs |
| `cron-scheduler.js` | `vanilla_cron_scheduler` | LOW | Periodic tasks (cleanup, backup) |
| `analytics-tracker.js` | `vanilla_privacy_analytics` | LOW | Privacy-friendly analytics |
| | | | |
| **Niveau 5: EndUser** | | | |
| `components/game-card.js` | `vanilla_web_components` | HIGH | Reusable game card component |
| `components/search-bar.js` | `vanilla_search_filter` | HIGH | Search bar with autocomplete |
| `components/filter-panel.js` | `vanilla_dynamic_filters` | HIGH | Advanced filtering interface |
| `components/stats-dashboard.js` | `vanilla_charts_visualization` | MEDIUM | Visual statistics dashboard |
| `components/tag-system.js` | `vanilla_tag_system` | HIGH | Intelligent tag system with autocomplete |
| `components/widget-sdk.js` | `vanilla_web_components` | MEDIUM | Embeddable widget SDK |
| `components/image-generator-ui.js` | `vanilla_canvas_image_gen` | MEDIUM | UI for social image generation |

## Integration Guide

### Core Architecture Integration
1. **Application Bootstrap** (`index.html` → `app-controller.js`)
   - Use `vanilla_state_machine` for application lifecycle management
   - Initialize `vanilla_event_bus` for component communication
   - Set up `vanilla_state_management` for global state

2. **Routing System** (`router.js`)
   - Implement `vanilla_spa_router` for client-side navigation
   - Integrate with `vanilla_state_machine` for route-based state transitions
   - Add `vanilla_keyboard_nav` for keyboard-based routing shortcuts

3. **Data Layer** (`local-database.js` + `sync-manager.js`)
   - Combine `vanilla_indexeddb_wrapper` with `vanilla_offline_sync`
   - Use `vanilla_cache_manager` for API response caching
   - Implement `vanilla_state_management` for reactive data updates

### Business Logic Integration
4. **Game Management** (`game-manager.js`)
   - Use `vanilla_crud_operations` for game CRUD
   - Integrate `vanilla_search_filter` for game search
   - Connect to `vanilla_indexeddb_wrapper` for local storage

5. **Collection System** (`collection-logic.js`)
   - Implement `vanilla_data_aggregation` for statistics
   - Use `vanilla_recommendation_engine` for game suggestions
   - Connect to `vanilla_charts_visualization` for dashboard

### UI Components Integration
6. **Component Architecture** (`components/`)
   - Build all UI components using `vanilla_web_components`
   - Use `vanilla_modal_system` for modals and drawers
   - Implement `vanilla_toast_notifications` for user feedback

7. **Search & Filter** (`search-engine.js` + `components/search-bar.js`)
   - Combine `vanilla_search_filter` with `vanilla_dynamic_filters`
   - Add `vanilla_tag_system` for tag-based filtering
   - Use `vanilla_keyboard_nav` for search shortcuts

### Special Features
8. **Social Features** (`image-generator.js`)
   - Use `vanilla_canvas_image_gen` for social image creation
   - Integrate with `vanilla_file_upload` for image saving
   - Connect to `vanilla_discord_webhook` for sharing

9. **Widget SDK** (`components/widget-sdk.js`)
   - Build using `vanilla_web_components` for encapsulation
   - Use `vanilla_event_bus` for widget communication
   - Implement `vanilla_theme_switcher` for widget theming

### Performance & Offline
10. **Offline-First Strategy**
    - Use `vanilla_indexeddb_wrapper` for local data persistence
    - Implement `vanilla_offline_sync` for background synchronization
    - Add `vanilla_cache_manager` for asset caching

11. **Performance Optimization**
    - Use `vanilla_web_components` for efficient DOM updates
    - Implement `vanilla_search_filter` with debouncing
    - Add `vanilla_charts_visualization` with lazy loading

### File Structure Mapping
```
src/
├── core/
│   ├── router.js              (vanilla_spa_router)
│   ├── app-controller.js      (vanilla_state_machine)
│   ├── event-bus.js           (vanilla_event_bus)
│   └── state-store.js         (vanilla_state_management)
├── services/
│   ├── game-manager.js        (vanilla_crud_operations)
│   ├── search-engine.js       (vanilla_search_filter)
│   ├── sync-manager.js        (vanilla_offline_sync)
│   └── local-database.js      (vanilla_indexeddb_wrapper)
├── components/
│   ├── game-card/            (vanilla_web_components)
│   ├── search-bar/           (vanilla_search_filter)
│   ├── tag-system/           (vanilla_tag_system)
│   └── stats-dashboard/      (vanilla_charts_visualization)
└── utils/
    ├── keyboard-shortcuts.js  (vanilla_keyboard_nav)
    ├── theme-manager.js       (vanilla_theme_switcher)
    └── image-generator.js     (vanilla_canvas_image_gen)
```

### Priority Implementation Order
1. **WEEK 1-2**: Core architecture (Niveau 1 + 4)
   - `vanilla_state_management` + `vanilla_spa_router`
   - `vanilla_indexeddb_wrapper` + `vanilla_event_bus`

2. **WEEK 3-4**: Basic functionality (Niveau 3)
   - `vanilla_crud_operations` + `vanilla_search_filter`
   - `vanilla_data_aggregation` for basic stats

3. **WEEK 5-6**: UI Components (Niveau 5)
   - `vanilla_web_components` for all core components
   - `vanilla_tag_system` + `vanilla_dynamic_filters`

4. **WEEK 7-8**: Advanced features
   - `vanilla_canvas_image_gen` for social sharing
   - `vanilla_offline_sync` for cloud backup
   - `vanilla_recommendation_engine` for discovery

5. **WEEK 9-10**: Polish & optimization
   - `vanilla_keyboard_nav` for complete keyboard support
   - `vanilla_theme_switcher` for customization
   - Performance optimizations and testing

This skills map ensures that gzmre leverages existing expertise while maintaining the "Notion for games" vision with a focus on minimalism, speed, and customization.