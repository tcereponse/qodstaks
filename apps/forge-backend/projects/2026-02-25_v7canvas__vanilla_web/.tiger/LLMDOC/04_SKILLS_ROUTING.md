# SKILLS MAP - v7canvas

## Priority Matrix
| Component | Skill | Priority | Usage |
|-----------|-------|----------|-------|
| **Level 1: Central (Gateway)** |
| index.html | HTML5/CSS3 | HIGH | Main entry point with NextUI setup |
| main.js | JavaScript ES6+ | HIGH | App bootstrap, router config |
| style.css | CSS3 (Glassmorphism) | HIGH | Global styles, design tokens, utilities |
| **Level 2: Transmission (Events)** |
| InteractionManager.js | Event Handling | HIGH | Centralized interaction handler |
| NavigationService.js | Routing/History API | HIGH | URL navigation logic |
| ModalService.js | DOM Manipulation | MEDIUM | Modal management system |
| **Level 3: Substation (Logic)** |
| CanvasParser.js | JSON Parsing | HIGH | Parse Canvas JSON to component configs |
| StyleMapper.js | CSS-in-JS Mapping | HIGH | Map Canvas styles to NextUI/Framer-Motion |
| InteractionBinder.js | Event Binding | HIGH | Bind Canvas interactions to JS handlers |
| **Level 4: Microgrid (Data)** |
| CanvasStore.js | State Management | HIGH | In-memory store for Canvas definitions |
| InteractionState.js | Reactive State | HIGH | Manage interactive component states |
| ThemeConfig.js | Design Systems | MEDIUM | Theme management and configuration |
| **Level 5: EndUser (Frontend)** |
| CanvasRenderer.js | Component Architecture | HIGH | Main Canvas rendering component |
| CanvasButton.js | UI Components | HIGH | Custom Button with NextUI integration |
| GlassCard.js | Advanced CSS | HIGH | Card with glassmorphism effects |
| ModalContainer.js | Portal/DOM | MEDIUM | Modal wrapper for dynamic content |
| **Supporting Infrastructure** |
| Build System | Vite/Rollup | HIGH | Module bundling and optimization |
| Testing | Jest/Vitest | MEDIUM | Unit and integration tests |
| Linting | ESLint/Prettier | LOW | Code quality and formatting |

## Integration Guide

### Core Skills Mapping

**HTML5/CSS3 (e:/Qodstaks/skills/html_css/)**
- `index.html` - Structure with semantic HTML, meta tags, and NextUI CDN
- `style.css` - Global styles, CSS custom properties (design tokens), glassmorphism utilities
- `src/components/GlassCard.js` - Advanced CSS for backdrop-filter, gradients, shadows

**JavaScript ES6+ (e:/Qodstaks/skills/javascript/)**
- `main.js` - Application bootstrap with module imports
- `src/events/*.js` - All event services using classes/modules
- `src/logic/*.js` - Business logic with functional programming patterns
- `src/data/*.js` - State management with reactive patterns

**React Patterns (e:/Qodstaks/skills/react/)**
- `src/components/CanvasRenderer.js` - Functional component with hooks
- `src/components/CanvasButton.js` - Reusable component with props validation
- Custom hooks for interaction state management

**Design Systems (e:/Qodstaks/skills/design_systems/)**
- `src/data/ThemeConfig.js` - Centralized design tokens
- Consistent spacing, typography, and color systems
- NextUI component theming integration

**Performance Optimization (e:/Qodstaks/skills/performance/)**
- Lazy loading for modal components
- Debounced event handlers in InteractionManager
- CSS containment for CanvasRenderer
- Bundle optimization via code splitting

### File Path Implementation Guide

**Level 1 - Gateway:**
```
/index.html (root)
/src/main.js
/public/styles/global.css (renamed from style.css for better organization)
```

**Level 2 - Transmission:**
```
/src/services/InteractionService.js (consolidated manager)
/src/services/NavigationService.js  
/src/services/ModalService.js
```

**Level 3 - Substation:**
```
/src/core/CanvasParser.js
/src/core/StyleMapper.js
/src/core/InteractionBinder.js
```

**Level 4 - Microgrid:**
```
/src/store/CanvasStore.js (using singleton pattern)
/src/store/InteractionState.js (using observable pattern)
/src/theme/ThemeConfig.js
```

**Level 5 - EndUser:**
```
/src/components/canvas/CanvasRenderer.js
/src/components/ui/CanvasButton.js
/src/components/ui/GlassCard.js
/src/components/ui/ModalContainer.js
```

### Skill Priority Justification

**HIGH PRIORITY (Must-have for MVP):**
1. **JavaScript ES6+** - Core application logic and event handling
2. **HTML5/CSS3** - Pixel-perfect Canvas translation and glassmorphism effects
3. **React Patterns** - Component architecture and state management
4. **JSON Parsing** - Canvas specification interpretation

**MEDIUM PRIORITY (Enhancements):**
1. **Design Systems** - Consistent theming across components
2. **Testing** - Ensure interaction fidelity
3. **Routing** - Navigation between Canvas views

**LOW PRIORITY (Polish):**
1. **Linting/Formatting** - Code quality maintenance
2. **Advanced Animations** - Beyond basic Framer-Motion

### Critical Integration Points

1. **CanvasParser → StyleMapper → CanvasRenderer**
   - Chain of transformation from Canvas JSON to rendered components
   - Requires tight coupling between parsing logic and style mapping

2. **InteractionBinder → InteractionService → Component State**
   - Event flow from component triggers to state updates
   - Bidirectional communication needed

3. **ThemeConfig → All UI Components**
   - Central design tokens must propagate to all visual elements
   - CSS custom properties for runtime theming

### Risk Mitigation Skills

**Fallback Skills (if primary unavailable):**
- Use vanilla CSS instead of CSS-in-JS for StyleMapper
- Replace NextUI with custom styled components
- Implement simple event delegation instead of complex InteractionService

**Performance Critical Skills:**
- Debouncing in InteractionManager (prevents event flooding)
- Virtual scrolling for large Canvas specifications
- CSS will-change properties for smooth animations

This skills map ensures the v7canvas project maintains architectural integrity while leveraging available skills for production-ready implementation. The priority matrix guides resource allocation to critical path components first.