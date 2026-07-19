# BLUEPRINT - v7canvas (Standard Nuclear 2.0)

## 1. VISION & STRATEGIC POSITIONING

**Why:** Create a visually stunning, production-ready web application that faithfully translates a designer's Canvas UI specification into a fully functional implementation with premium aesthetics and interactive fidelity.

**Competitive Edge:**
- **Pixel-Perfect Fidelity:** Exact translation of Canvas-defined styles, positions, and interactions
- **Premium Design System:** Leveraging NextUI's polished components with glassmorphism effects
- **Interaction-First Development:** All Canvas-defined interactions (onClick, onMount) are fully implemented, not just mocked
- **Zero-TODO Architecture:** Production-ready code with complete implementation

## 2. CORE TECHNICAL OBJECTIVES

### Functional:
1. **Canvas Component Rendering:** Precisely render all UI components from Canvas specification
2. **Interaction Implementation:** Full implementation of all defined interactions (onClick bindings)
3. **Premium UI Components:** Use NextUI Card, Button, and glassmorphism effects
4. **Motion Integration:** Smooth animations using framer-motion
5. **Icon System:** Lucide-react for consistent iconography

### Non-Functional:
- **Latency:** <100ms initial render, <50ms interaction response
- **Bundle Size:** <150KB gzipped for core application
- **Cross-Platform:** Responsive design for desktop (1440px+) and tablet (768px+)
- **Browser Support:** Chrome 90+, Firefox 88+, Safari 14+
- **Accessibility:** WCAG 2.1 AA compliance for all interactive elements

## 3. PENTAGON ARCHITECTURE 2.0

### Level 1: Central (Gateway)
**Modules:**
- `index.html` - Application entry point with NextUI provider initialization
- `main.js` - Application bootstrap and router configuration
- `style.css` - Global styles, design tokens, and glassmorphism utilities

### Level 2: Transmission (Events/Sockets)
**Modules:**
- `src/events/InteractionManager.js` - Centralized interaction handler for all Canvas-defined triggers
- `src/events/NavigationService.js` - URL navigation and routing logic
- `src/events/ModalService.js` - Modal display and management system

### Level 3: Substation (Business Logic)
**Modules:**
- `src/logic/CanvasParser.js` - Parses Canvas JSON and generates component configurations
- `src/logic/StyleMapper.js` - Maps Canvas styles to NextUI/Framer-Motion compatible formats
- `src/logic/InteractionBinder.js` - Binds Canvas interactions to JavaScript event handlers

### Level 4: Microgrid (Data/Persistence)
**Modules:**
- `src/data/CanvasStore.js` - In-memory store for Canvas component definitions
- `src/data/InteractionState.js` - Manages state for interactive components
- `src/data/ThemeConfig.js` - Design system configuration and theme management

### Level 5: EndUser (Frontend State)
**Modules:**
- `src/components/CanvasRenderer.js` - Main component that renders Canvas specification
- `src/components/CanvasButton.js` - Custom Button component with NextUI integration
- `src/components/GlassCard.js` - Card component with glassmorphism effects
- `src/ui/ModalContainer.js` - Modal wrapper for dynamic content

## 4. NUCLEAR DOCUMENTATION PILLARS

### .tiger/LLMDOC/INTERFACE_CONTRACTS.md
```javascript
// Canvas Component Interface
interface CanvasComponent {
  type: 'Button' | 'Card' | 'Input' | 'Text';
  props: {
    children: string | ReactNode;
    [key: string]: any;
  };
  styles: {
    backgroundColor: string;
    color: string;
    fontSize: string;
    fontWeight: string;
    textAlign: string;
    padding: string;
    margin: string;
    borderRadius: string;
    width: string;
    height: string;
    position: string;
    top: string;
    left: string;
    zIndex: number;
    opacity: number;
    boxShadow: string;
    backdropFilter: string;
    background: string;
  };
  interactions?: Array<{
    trigger: 'onClick' | 'onMount' | 'onHover';
    binding: 'openUrl' | 'showModal' | 'updateState' | 'navigate';
    target: string;
    payload?: any;
  }>;
}

// Interaction Handler Interface
interface InteractionHandler {
  handleInteraction(trigger: string, binding: string, target: string, payload?: any): void;
  registerComponent(id: string, handler: Function): void;
  unregisterComponent(id: string): void;
}
```

### .tiger/LLMDOC/DATA_SCHEMA.md
```javascript
// Entity Relationship Diagram
CanvasDefinition {
  id: string (UUID)
  name: string
  components: CanvasComponent[]
  createdAt: timestamp
  updatedAt: timestamp
}

ComponentState {
  componentId: string
  parentCanvasId: string (FK → CanvasDefinition.id)
  currentProps: object
  currentStyles: object
  interactionState: 'idle' | 'hover' | 'active' | 'disabled'
  lastInteraction: timestamp
}

InteractionLog {
  id: string (UUID)
  componentId: string
  trigger: string
  binding: string
  target: string
  timestamp: timestamp
  userAgent: string
}
```

### .tiger/LLMDOC/UI_ATOMIC_CATALOG.md
```javascript
// Design Tokens
const designTokens = {
  colors: {
    primary: '#0f172a',
    secondary: '#1e293b',
    accent: '#3b82f6',
    text: {
      primary: '#e2e8f0',
      secondary: '#94a3b8'
    },
    glass: {
      light: 'rgba(255, 255, 255, 0.1)',
      medium: 'rgba(255, 255, 255, 0.05)',
      dark: 'rgba(15, 23, 42, 0.8)'
    }
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px'
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontSize: {
      xs: '12px',
      sm: '14px',
      base: '16px',
      lg: '18px',
      xl: '20px',
      xxl: '24px'
    },
    fontWeight: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700
    }
  },
  effects: {
    blur: {
      sm: 'blur(4px)',
      md: 'blur(8px)',
      lg: 'blur(12px)',
      xl: 'blur(16px)'
    },
    shadow: {
      sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
      xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
    }
  }
};

// Component Mapping
const componentMap = {
  Button: {
    library: '@nextui-org/button',
    props: {
      variant: 'shadow' | 'ghost' | 'flat' | 'solid',
      color: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger',
      size: 'sm' | 'md' | 'lg',
      radius: 'none' | 'sm' | 'md' | 'lg' | 'full',
      isIconOnly: boolean,
      isLoading: boolean,
      fullWidth: boolean
    },
    styleMapping: {
      backgroundColor: '--nextui-background',
      color: '--nextui-foreground',
      fontSize: 'font-size',
      fontWeight: 'font-weight',
      padding: 'padding',
      margin: 'margin',
      borderRadius: 'border-radius'
    }
  }
};
```

### .tiger/LLMDOC/DECISION_LOG.md
| Decision | Alternatives Considered | Rationale | Trade-offs |
|----------|------------------------|-----------|------------|
| **NextUI over Material-UI** | Material-UI, Chakra UI, Ant Design | NextUI offers superior glassmorphism support, better performance, and more modern aesthetics | Smaller community, less third-party integration |
| **Vanilla JS over React** | React, Vue, Svelte | Simpler architecture for Canvas rendering, no virtual DOM overhead, direct DOM manipulation | More manual state management, less component reusability |
| **CSS Custom Properties** | SASS, CSS-in-JS, Tailwind | Better performance, native browser support, easier theme switching | Less compile-time safety, manual vendor prefixing |
| **Event Delegation Pattern** | Individual event listeners, Observer pattern | Better performance for multiple interactive elements, centralized event handling | More complex debugging, potential event bubbling issues |

### .tiger/LLMDOC/VALIDATION_CHECKLIST.md
- [ ] All Canvas components render with pixel-perfect positioning
- [ ] All defined interactions (onClick bindings) function correctly
- [ ] NextUI components properly initialized with provider
- [ ] Glassmorphism effects render correctly across browsers
- [ ] No console errors or warnings
- [ ] Responsive design works at 1440px, 1024px, 768px breakpoints
- [ ] All external URLs open in new tab (security best practice)
- [ ] CSS custom properties properly scoped and applied
- [ ] Framer-motion animations smooth at 60fps
- [ ] Bundle size under 150KB gzipped

## 5. DATA MODELS

### Canvas Schema
```javascript
const canvasSchema = {
  type: 'object',
  required: ['components'],
  properties: {
    components: {
      type: 'array',
      items: {
        type: 'object',
        required: ['type', 'props', 'styles'],
        properties: {
          type: {
            type: 'string',
            enum: ['Button', 'Card', 'Input', 'Text', 'Container']
          },
          props: {
            type: 'object',
            properties: {
              children: {
                type: ['string', 'array']
              },
              id: {
                type: 'string'
              },
              className: {
                type: 'string'
              }
            }
          },
          styles: {
            type: 'object',
            properties: {
              backgroundColor: { type: 'string' },
              color: { type: 'string' },
              fontSize: { type: 'string' },
              fontWeight: { type: 'string' },
              textAlign: { type: 'string' },
              padding: { type: 'string' },
              margin: { type: 'string' },
              borderRadius: { type: 'string' },
              width: { type: 'string' },
              height: { type: 'string' },
              position: { type: 'string' },
              top: { type: 'string' },
              left: { type: 'string' },
              zIndex: { type: 'number' },
              opacity: { type: 'number' },
              boxShadow: { type: 'string' },
              backdropFilter: { type: 'string' },
              background: { type: 'string' }
            }
          },
          interactions: {
            type: 'array',
            items: {
              type: 'object',
              required: ['trigger', 'binding', 'target'],
              properties: {
                trigger: {
                  type: 'string',
                  enum: ['onClick', 'onMount', 'onHover', 'onFocus', 'onBlur']
                },
                binding: {
                  type: 'string',
                  enum: ['openUrl', 'showModal', 'updateState', 'navigate', 'callFunction']
                },
                target: { type: 'string' },
                payload: { type: 'object' }
              }
            }
          }
        }
      }
    }
  }
};
```

## 6. TECH STACK SELECTION

### Decision Matrix:
| Stack | Canvas Fidelity | Interaction Support | Performance | Bundle Size | Learning Curve |
|-------|----------------|---------------------|-------------|-------------|----------------|
| **Vanilla Web** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| React (Vite) | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ |
| Next.js | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐⭐ |
| Astro | ⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |

**Selected Stack: Vanilla Web (HTML/CSS/JS)**
- **Justification:** 
  1. **Direct DOM Manipulation:** Perfect for pixel-perfect Canvas rendering
  2. **Minimal Overhead:** No framework virtual DOM, faster initial render
  3. **Full Control:** Direct access to CSS properties for exact style matching
  4. **Simpler Architecture:** No build step required, immediate feedback loop
  5. **Bundle Size:** Zero framework overhead, smallest possible footprint

**Supporting Libraries:**
1. **NextUI (CDN):** Load specific components via CDN for premium UI elements
2. **Framer Motion (CDN):** Smooth animations for interactive elements
3. **Lucide Icons (CDN):** Consistent iconography system
4. **CSS Custom Properties:** For theme management and design tokens

## 7. IMPLEMENTATION BLUEPRINT

### File Structure:
```
v7canvas/
├── index.html                    # Main entry point with NextUI setup
├── style.css                     # Global styles, design tokens, glassmorphism
├── script.js                     # Application bootstrap and core logic
├── src/
│   ├── components/
│   │   ├── CanvasRenderer.js     # Main Canvas rendering engine
│   │   ├── CanvasButton.js       # Custom Button with NextUI integration
│   │   ├── GlassCard.js          # Card with glassmorphism effects
│   │   └── ModalContainer.js     # Dynamic modal system
│   ├── logic/
│   │   ├── CanvasParser.js       # Parse Canvas JSON to component configs
│   │   ├── StyleMapper.js        # Map Canvas styles to CSS/NextUI
│   │   └── InteractionBinder.js  # Bind interactions to event handlers
│   ├── events/
│   │   ├── InteractionManager.js # Centralized interaction handling
│   │   ├── NavigationService.js  # URL navigation and routing
│   │   └── ModalService.js       # Modal display management
│   └── data/
│       ├── CanvasStore.js        # In-memory store for Canvas definitions
│       ├── InteractionState.js   # State management for interactions
│       └── ThemeConfig.js        # Design system configuration
└── .tiger/
    └── LLMDOC/                   # Nuclear documentation pillars
```

### Core Implementation Details:

#### 1. Canvas Rendering Engine (`src/components/CanvasRenderer.js`)
```javascript
class CanvasRenderer {
  constructor(canvasSpec, containerId = 'app') {
    this.canvasSpec = canvasSpec;
    this.container = document.getElementById(containerId);
    this.interactionManager = new InteractionManager();
    this.styleMapper = new StyleMapper();
  }

  render() {
    this.container.innerHTML = '';
    
    this.canvasSpec.components.forEach((component, index) => {
      const element = this.createComponent(component, index);
      this.container.appendChild(element);
      
      // Register interactions
      if (component.interactions) {
        this.interactionManager.registerComponent(
          `component-${index}`,
          component.interactions
        );
      }
    });
  }

  createComponent(component, id) {
    switch (component.type) {
      case 'Button':
        return this.createButton(component, id);
      case 'Card':
        return this.createCard(component, id);
      default:
        return this.createGenericElement(component, id);
    }
  }

  createButton(component, id) {
    const button = document.createElement('button');
    button.id = `component-${id}`;
    button.className = 'nextui-button';
    button.textContent = component.props.children;
    
    // Apply styles
    const styles = this.styleMapper.mapToNextUI(component.styles, 'Button');
    Object.assign(button.style, styles);
    
    // Add glassmorphism
    if (component.styles.backdropFilter) {
      button.classList.add('glass-effect');
    }
    
    return button;
  }
}
```

#### 2. Interaction System (`src/events/InteractionManager.js`)
```javascript
class InteractionManager {
  constructor() {
    this.handlers = new Map();
    this.bindings = {
      openUrl: this.handleOpenUrl.bind(this),
      showModal: this.handleShowModal.bind(this),
      updateState: this.handleUpdateState.bind(this),
      navigate: this.handleNavigate.bind(this)
    };
    
    // Event delegation
    document.addEventListener('click', this.handleEvent.bind(this));
    document.addEventListener('mouseover', this.handleEvent.bind(this));
  }

  registerComponent(componentId, interactions) {
    this.handlers.set(componentId, interactions);
  }

  handleEvent(event) {
    const componentId = event.target.id;
    if (!this.handlers.has(componentId)) return;
    
    const interactions = this.handlers.get(componentId);
    const trigger = this.getTriggerFromEvent(event);
    
    interactions.forEach(interaction => {
      if (interaction.trigger === trigger) {
        this.executeBinding(interaction.binding, interaction.target, interaction.payload);
      }
    });
  }

  executeBinding(binding, target, payload) {
    if (this.bindings[binding]) {
      this.bindings[binding](target, payload);
    }
  }

  handleOpenUrl(url) {
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  handleShowModal(modalId) {
    const modalService = new ModalService();
   