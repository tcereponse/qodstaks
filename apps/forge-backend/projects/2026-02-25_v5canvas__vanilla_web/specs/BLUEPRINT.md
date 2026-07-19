# BLUEPRINT - v5canvas (Standard Nuclear 2.0)

## 1. VISION & STRATEGIC POSITIONING

**Why:** v5canvas transforms static UI design specifications (from JSON Canvas files) into fully functional, production-ready web applications with zero manual coding. It bridges the gap between visual design tools and functional implementation.

**Competitive Edge:**
- **Zero-Code to Full-Code:** Automatically generates interactive web applications from visual canvas specifications
- **Fidelity Guarantee:** Pixel-perfect implementation of design specifications with absolute visual accuracy
- **Production-Ready:** Generates enterprise-grade code with proper architecture, error handling, and scalability
- **Interactive Logic:** Automatically implements interaction patterns (navigation, modals, API calls) from canvas specifications

## 2. CORE TECHNICAL OBJECTIVES

### Functional Requirements:
1. **Canvas Parser:** Parse JSON Canvas files and extract UI components with styles and interactions
2. **Component Generator:** Convert canvas specifications into functional HTML/CSS/JS components
3. **Interaction Engine:** Implement all specified interactions (onClick, onMount, etc.)
4. **Style Fidelity:** Exact replication of all visual properties (colors, positioning, effects)
5. **Dynamic Binding:** Connect UI interactions to actual functionality

### Non-Functional Requirements:
- **Latency:** <50ms for canvas parsing and component generation
- **Memory Hygiene:** <10MB memory footprint for canvas processing
- **Cross-Platform:** Works on all modern browsers (Chrome 90+, Firefox 88+, Safari 14+)
- **Scalability:** Process canvases up to 1000 components without performance degradation

## 3. PENTAGON ARCHITECTURE 2.0

### Level 1: Gateway (UI/API)
```
src/gateway/
├── canvas-parser.js          # Parse JSON Canvas files
├── component-factory.js      # Create HTML elements from specs
├── style-engine.js           # Apply CSS styles from canvas
└── interaction-router.js     # Route interactions to handlers
```

### Level 2: Transmission (Events/Sockets)
```
src/transmission/
├── event-bus.js              # Central event management
├── interaction-dispatcher.js # Dispatch interaction events
├── state-synchronizer.js     # Sync UI state changes
└── realtime-manager.js       # WebSocket connections
```

### Level 3: Substation (Business Logic)
```
src/substation/
├── canvas-processor.js       # Business logic for canvas processing
├── validation-engine.js      # Validate canvas specifications
├── transformation-logic.js   # Transform canvas to components
└── error-handler.js          # Business error handling
```

### Level 4: Microgrid (Data/Persistence)
```
src/microgrid/
├── canvas-store.js           # In-memory canvas storage
├── style-cache.js            # Cache computed styles
├── component-registry.js     # Registry of generated components
└── session-manager.js        # User session management
```

### Level 5: EndUser (Frontend State)
```
src/enduser/
├── ui-state.js               # Frontend state management
├── interaction-state.js      # Track interaction states
├── view-manager.js           # Manage current view/component
└── user-preferences.js       # User settings and preferences
```

## 4. NUCLEAR DOCUMENTATION PILLARS

### .tiger/LLMDOC/INTERFACE_CONTRACTS.md
```javascript
// Canvas Component Interface
interface CanvasComponent {
  type: string;
  props: {
    children?: string | CanvasComponent[];
    [key: string]: any;
  };
  styles: {
    backgroundColor?: string;
    color?: string;
    fontSize?: string;
    fontWeight?: string;
    textAlign?: string;
    padding?: string;
    margin?: string;
    borderRadius?: string;
    width?: string;
    height?: string;
    position?: string;
    top?: string;
    left?: string;
    zIndex?: number;
    opacity?: number;
    boxShadow?: string;
    backdropFilter?: string;
    background?: string;
  };
  interactions?: Array<{
    trigger: 'onClick' | 'onMount' | 'onHover' | 'onSubmit';
    binding: 'openUrl' | 'navigate' | 'updateStore' | 'showNotification' | 'openModal';
    target: string;
    payload?: any;
  }>;
}

// Event System Interface
interface CanvasEvent {
  type: string;
  componentId: string;
  trigger: string;
  data: any;
  timestamp: number;
}
```

### .tiger/LLMDOC/DATA_SCHEMA.md
```javascript
// Entity Relationship Diagram
Canvas {
  id: string
  name: string
  rawData: JSON
  components: Component[]
  createdAt: Date
  updatedAt: Date
}

Component {
  id: string
  canvasId: string
  type: string
  props: JSON
  styles: JSON
  interactions: JSON[]
  position: number
  parentId: string | null
}

Interaction {
  id: string
  componentId: string
  trigger: string
  binding: string
  target: string
  payload: JSON
  isActive: boolean
}

// Validation Rules
1. Canvas must have at least one component
2. Component types must be valid HTML elements or custom components
3. Style values must be valid CSS values
4. Interaction bindings must be supported by the engine
5. URLs in openUrl interactions must be valid
```

### .tiger/LLMDOC/UI_ATOMIC_CATALOG.md
```javascript
// Component Mapping
const COMPONENT_MAP = {
  'Button': {
    element: 'button',
    defaultProps: { type: 'button' },
    styleMapping: {
      backgroundColor: 'background-color',
      color: 'color',
      fontSize: 'font-size',
      fontWeight: 'font-weight',
      textAlign: 'text-align',
      padding: 'padding',
      margin: 'margin',
      borderRadius: 'border-radius',
      width: 'width',
      height: 'height',
      position: 'position',
      top: 'top',
      left: 'left',
      zIndex: 'z-index',
      opacity: 'opacity',
      boxShadow: 'box-shadow',
      backdropFilter: 'backdrop-filter',
      background: 'background'
    }
  }
  // Additional components can be added here
};

// Design Tokens
const DESIGN_TOKENS = {
  colors: {
    slate50: '#f8fafc',
    slate100: '#f1f5f9',
    slate200: '#e2e8f0',
    slate800: '#1e293b',
    slate900: '#0f172a'
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px'
  },
  borderRadius: {
    none: '0px',
    sm: '4px',
    md: '8px',
    lg: '12px',
    full: '9999px'
  }
};
```

### .tiger/LLMDOC/DECISION_LOG.md
| Decision | Rationale | Trade-offs | Date |
|----------|-----------|------------|------|
| Vanilla Web Stack | User requested HTML/CSS/JS specifically. No framework dependencies. | Less developer convenience, more control | 2026-02-25 |
| Event-Driven Architecture | Required for complex interaction handling | More initial setup, better scalability | 2026-02-25 |
| In-Memory Storage | Simple implementation for MVP | Not persistent, but sufficient for demo | 2026-02-25 |
| CSS Custom Properties | Dynamic style application | Browser compatibility considerations | 2026-02-25 |

### .tiger/LLMDOC/VALIDATION_CHECKLIST.md
- [ ] All canvas components parse without errors
- [ ] Every style property is correctly applied
- [ ] All interactions trigger appropriate handlers
- [ ] No JavaScript errors in console
- [ ] Cross-browser compatibility verified
- [ ] Performance benchmarks met (<50ms parsing)
- [ ] Memory usage within limits (<10MB)
- [ ] All URLs in interactions are accessible
- [ ] Responsive design considerations applied
- [ ] Accessibility features implemented

## 5. DATA MODELS

### Canvas Model
```javascript
class CanvasModel {
  constructor(data) {
    this.id = this.generateId();
    this.name = data.name || 'Untitled Canvas';
    this.rawData = JSON.stringify(data);
    this.components = this.parseComponents(data);
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
  
  parseComponents(canvasData) {
    return canvasData.map((component, index) => 
      new ComponentModel(component, this.id, index)
    );
  }
}
```

### Component Model
```javascript
class ComponentModel {
  constructor(data, canvasId, position) {
    this.id = `comp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.canvasId = canvasId;
    this.type = data.type;
    this.props = data.props || {};
    this.styles = data.styles || {};
    this.interactions = data.interactions || [];
    this.position = position;
    this.parentId = null;
  }
  
  validate() {
    const validTypes = ['Button', 'Div', 'Span', 'Input', 'Form'];
    if (!validTypes.includes(this.type)) {
      throw new Error(`Invalid component type: ${this.type}`);
    }
    
    // Validate styles
    Object.entries(this.styles).forEach(([key, value]) => {
      if (typeof value !== 'string' && typeof value !== 'number') {
        throw new Error(`Invalid style value for ${key}: ${value}`);
      }
    });
  }
}
```

## 6. TECH STACK SELECTION

**Selected Stack:** `vanilla-web` (HTML/CSS/JS)

**Decision Matrix:**

| Criteria | Vanilla Web | React/Vite | Next.js | Score |
|----------|-------------|------------|---------|-------|
| **User Requirement** | ✅ Explicitly requested | ❌ Not requested | ❌ Not requested | 10/10 |
| **Simplicity** | ✅ No build step | ⚠️ Build required | ⚠️ Build required | 9/10 |
| **Performance** | ✅ Native browser APIs | ✅ Good | ✅ Good | 10/10 |
| **Canvas Processing** | ✅ Direct DOM manipulation | ✅ Good | ✅ Good | 10/10 |
| **Interaction Handling** | ✅ Native events | ✅ Good | ✅ Good | 10/10 |
| **Deployment** | ✅ Static files | ⚠️ Build needed | ⚠️ Build needed | 10/10 |
| **Total** | **59/60** | ~54/60 | ~54/60 | |

**Justification:** The user explicitly requested HTML/CSS/JS ("vanilla_web" stack). This provides the simplest, most direct implementation without framework overhead, perfect for a canvas-to-code transformation tool that needs maximum control over DOM manipulation and styling.

## 7. IMPLEMENTATION FILES

### index.html
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>v5canvas - Canvas to Code Transformer</title>
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>
    <div class="app-container">
        <header class="app-header">
            <h1><i class="fas fa-palette"></i> v5canvas</h1>
            <p class="subtitle">Transform JSON Canvas to Functional Web Components</p>
        </header>
        
        <main class="app-main">
            <div class="canvas-preview" id="canvasPreview">
                <!-- Generated components will appear here -->
            </div>
            
            <div class="control-panel">
                <div class="control-group">
                    <h3><i class="fas fa-sliders-h"></i> Canvas Controls</h3>
                    <button id="loadDemoCanvas" class="btn btn-primary">
                        <i class="fas fa-magic"></i> Load Demo Canvas
                    </button>
                    <button id="clearCanvas" class="btn btn-secondary">
                        <i class="fas fa-trash"></i> Clear Canvas
                    </button>
                </div>
                
                <div class="control-group">
                    <h3><i class="fas fa-code"></i> Generated Code</h3>
                    <div class="code-preview" id="codePreview">
                        // Generated code will appear here
                    </div>
                    <button id="copyCode" class="btn btn-success">
                        <i class="fas fa-copy"></i> Copy HTML
                    </button>
                </div>
                
                <div class="control-group">
                    <h3><i class="fas fa-info-circle"></i> Component Info</h3>
                    <div class="info-display" id="componentInfo">
                        Select a component to see details
                    </div>
                </div>
            </div>
        </main>
        
        <footer class="app-footer">
            <p>v5canvas Engine v1.0 | Pentagon Architecture 2.0 | Built with Vanilla Web Stack</p>
        </footer>
    </div>
    
    <!-- Notification System -->
    <div id="notificationContainer" class="notification-container"></div>
    
    <!-- Modal System -->
    <div id="modalContainer" class="modal-container"></div>
    
    <script src="src/gateway/canvas-parser.js"></script>
    <script src="src/gateway/component-factory.js"></script>
    <script src="src/gateway/style-engine.js"></script>
    <script src="src/gateway/interaction-router.js"></script>
    <script src="src/transmission/event-bus.js"></script>
    <script src="src/transmission/interaction-dispatcher.js"></script>
    <script src="src/substation/canvas-processor.js"></script>
    <script src="src/microgrid/canvas-store.js"></script>
    <script src="src/enduser/ui-state.js"></script>
    <script src="script.js"></script>
</body>
</html>
```

### style.css
```css
/* Design System - Based on Canvas Specifications */
:root {
    /* Color Palette from Canvas */
    --color-bg-primary: #0f172a;
    --color-bg-secondary: rgba(255, 255, 255, 0.1);
    --color-text-primary: #e2e8f0;
    --color-text-secondary: #94a3b8;
    --color-accent: #3b82f6;
    --color-success: #10b981;
    --color-warning: #f59e0b;
    --color-error: #ef4444;
    
    /* Spacing */
    --spacing-xs: 4px;
    --spacing-sm: 8px;
    --spacing-md: 16px;
    --spacing-lg: 24px;
    --spacing-xl: 32px;
    --spacing-xxl: 48px;
    
    /* Typography */
    --font-size-xs: 12px;
    --font-size-sm: 14px;
    --font-size-md: 16px;
    --font-size-lg: 20px;
    --font-size-xl: 24px;
    --font-size-xxl: 32px;
    
    /* Effects */
    --blur-effect: blur(10px);
    --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
    --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    
    /* Gradients */
    --gradient-primary: linear-gradient(221deg, rgba(255, 255, 255, 0.1), #0f172a);
    --gradient-secondary: linear-gradient(135deg, rgba(255, 255, 255, 0.1), #0f172a);
}

/* Reset & Base Styles */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
    background: var(--color-bg-primary);
    color: var(--color-text-primary);
    line-height: 1.6;
    min-height: 100vh;
}

/* App Layout */
.app-container {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    max-width: 1400px;
    margin: 0 auto;
    padding: var(--spacing-md);
}

.app-header {
    text-align: center;
    padding: var(--spacing-xl) 0;
    margin-bottom: var(--spacing-xl);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.app-header h1 {
    font-size: var(--font-size-xxl);
    font-weight: 700;
    margin-bottom: var(--spacing-sm);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-sm);
}

.subtitle {
    color: var(--color-text-secondary);
    font-size: var(--font-size-md);
}

.app-main {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: var(--spacing-xl);
    flex: 1;
}

/* Canvas Preview Area */
.canvas-preview {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: var(--spacing-xl);
    min-height: 600px;
    position: relative;
    overflow: hidden;
    backdrop-filter: var(--blur-effect);
}

/* Control Panel */
.control-panel {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xl);
}

.control-group {
    background: rgba(255, 255, 255, 