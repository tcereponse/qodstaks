#!/bin/bash
# Setup script for v7canvas project - Linux/Mac

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Setting up v7canvas project...${NC}"

# Check for required tools
check_command() {
    if ! command -v $1 &> /dev/null; then
        echo -e "${RED}❌ $1 is not installed. Please install it first.${NC}"
        exit 1
    fi
}

check_command "node"
check_command "npm"

# Install pnpm if not present
if ! command -v pnpm &> /dev/null; then
    echo -e "${YELLOW}📦 Installing pnpm...${NC}"
    npm install -g pnpm
fi

# Create necessary directories
mkdir -p src/{events,logic,data,components}
mkdir -p scripts

# Copy environment template if .env doesn't exist
if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        echo -e "${YELLOW}📄 Copying .env.example to .env...${NC}"
        cp .env.example .env
    else
        echo -e "${YELLOW}📄 Creating .env file...${NC}"
        cat > .env << EOF
# v7canvas Environment Configuration
NODE_ENV=development
PORT=3000
CANVAS_API_URL=http://localhost:3000/api
ASSET_PREFIX=/assets
EOF
    fi
else
    echo -e "${GREEN}✓ .env file already exists${NC}"
fi

# Install dependencies
echo -e "${YELLOW}📦 Installing dependencies with pnpm...${NC}"
pnpm install

# Install development dependencies
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing dev dependencies...${NC}"
    pnpm add -D vite @vitejs/plugin-react eslint prettier
fi

# Create initial project structure files
create_initial_files() {
    # Create package.json if it doesn't exist
    if [ ! -f package.json ]; then
        cat > package.json << 'EOF'
{
  "name": "v7canvas",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "eslint src --ext .js,.jsx",
    "format": "prettier --write src/**/*.{js,jsx,css}"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "framer-motion": "^10.16.4",
    "lucide-react": "^0.309.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.0.0",
    "vite": "^4.4.0",
    "eslint": "^8.45.0",
    "prettier": "^3.0.0"
  }
}
EOF
    fi

    # Create vite.config.js
    cat > vite.config.js << 'EOF'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          animation: ['framer-motion'],
          icons: ['lucide-react']
        }
      }
    }
  }
})
EOF

    # Create index.html
    cat > index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>v7canvas - Premium Canvas Implementation</title>
    <link rel="stylesheet" href="/src/style.css">
</head>
<body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
</body>
</html>
EOF

    # Create main.jsx
    cat > src/main.jsx << 'EOF'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './style.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
EOF

    # Create App.jsx
    cat > src/App.jsx << 'EOF'
import React from 'react'
import CanvasRenderer from './components/CanvasRenderer'
import { InteractionProvider } from './events/InteractionManager'

export default function App() {
  return (
    <InteractionProvider>
      <div className="app-container">
        <CanvasRenderer />
      </div>
    </InteractionProvider>
  )
}
EOF

    # Create style.css
    cat > src/style.css << 'EOF'
/* v7canvas - Global Styles */
:root {
  /* Design Tokens */
  --color-primary: #0066ff;
  --color-secondary: #7928ca;
  --color-success: #17c964;
  --color-warning: #f5a524;
  --color-danger: #f31260;
  
  /* Glassmorphism Effects */
  --glass-bg: rgba(255, 255, 255, 0.1);
  --glass-border: rgba(255, 255, 255, 0.2);
  --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  
  /* Spacing */
  --space-xs: 0.25rem;
  --space-sm: 0.5rem;
  --space-md: 1rem;
  --space-lg: 1.5rem;
  --space-xl: 2rem;
  
  /* Typography */
  --font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-mono: 'SF Mono', Monaco, 'Courier New', monospace;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: var(--font-sans);
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  overflow-x: hidden;
}

.app-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: var(--space-lg);
}

/* Glassmorphism Utility Classes */
.glass-effect {
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-shadow);
  border-radius: 12px;
}

/* Animation Classes */
.fade-in {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Responsive Design */
@media (max-width: 768px) {
  .app-container {
    padding: var(--space-md);
  }
}
EOF
}

create_initial_files

# Set up ESLint and Prettier
setup_linting() {
    echo -e "${YELLOW}🔧 Setting up code quality tools...${NC}"
    
    # ESLint config
    cat > .eslintrc.json << 'EOF'
{
  "env": {
    "browser": true,
    "es2021": true
  },
  "extends": [
    "eslint:recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended"
  ],
  "parserOptions": {
    "ecmaVersion": "latest",
    "sourceType": "module",
    "ecmaFeatures": {
      "jsx": true
    }
  },
  "plugins": ["react"],
  "rules": {
    "react/react-in-jsx-scope": "off",
    "react/prop-types": "off"
  },
  "settings": {
    "react": {
      "version": "detect"
    }
  }
}
EOF

    # Prettier config
    cat > .prettierrc << 'EOF'
{
  "semi": false,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
EOF

    # Create .gitignore
    cat > .gitignore << 'EOF'
# Dependencies
node_modules/
pnpm-lock.yaml

# Build outputs
dist/
build/

# Environment variables
.env
.env.local

# IDE
.vscode/
.idea/

# OS
.DS_Store
Thumbs.db

# Logs
npm-debug.log*
EOF
}

setup_linting

# Create stub files for Pentagon Architecture modules
create_stub_files() {
    echo -e "${YELLOW}📁 Creating architecture stub files...${NC}"
    
    # Level 2: Transmission
    cat > src/events/InteractionManager.jsx << 'EOF'
import React, { createContext, useContext, useCallback } from 'react'

const InteractionContext = createContext({})

export function InteractionProvider({ children }) {
  const handleInteraction = useCallback((type, payload) => {
    console.log(`Interaction: ${type}`, payload)
    // Implement interaction logic here
  }, [])

  return (
    <InteractionContext.Provider value={{ handleInteraction }}>
      {children}
    </InteractionContext.Provider>
  )
}

export function useInteraction() {
  return useContext(InteractionContext)
}
EOF

    cat > src/events/NavigationService.js << 'EOF'
// Navigation Service - Singleton Pattern
export class NavigationService {
  static instance = null

  static getInstance() {
    if (!NavigationService.instance) {
      NavigationService.instance = new NavigationService()
    }
    return NavigationService.instance
  }

  navigateTo(path) {
    window.history.pushState({}, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  getCurrentPath() {
    return window.location.pathname
  }
}
EOF

    # Level 3: Substation
    cat > src/logic/CanvasParser.js << 'EOF'
// CanvasParser - Factory Pattern
export class CanvasParser {
  static parse(jsonSpec) {
    try {
      const spec = typeof jsonSpec === 'string' ? JSON.parse(jsonSpec) : jsonSpec
      return {
        components: this.parseComponents(spec.components || []),
        styles: this.parseStyles(spec.styles || {}),
        interactions: this.parseInteractions(spec.interactions || [])
      }
    } catch (error) {
      console.error('Failed to parse Canvas spec:', error)
      return { components: [], styles: {}, interactions: [] }
    }
  }

  static parseComponents(components) {
    return components.map(comp => ({
      id: comp.id,
      type: comp.type,
      props: comp.props || {},
      children: comp.children || []
    }))
  }

  static parseStyles(styles) {
    return Object.entries(styles).reduce((acc, [key, value]) => {
      acc[key] = this.mapCanvasStyleToCSS(value)
      return acc
    }, {})
  }

  static parseInteractions(interactions) {
    return interactions.map(interaction => ({
      trigger: interaction.trigger,
      action: interaction.action,
      target: interaction.target
    }))
  }

  static mapCanvasStyleToCSS(canvasStyle) {
    // Map Canvas style properties to CSS
    const styleMap = {
      'backgroundColor': 'background-color',
      'textColor': 'color',
      'borderRadius': 'border-radius',
      'padding': 'padding'
    }

    return Object.entries(canvasStyle).reduce((acc, [key, value]) => {
      const cssKey = styleMap[key] || key
      acc[cssKey] = value
      return acc
    }, {})
  }
}
EOF

    cat > src/logic/StyleMapper.js << 'EOF'
// StyleMapper - Strategy Pattern
export class StyleMapper {
  constructor(strategy = 'default') {
    this.strategy = strategy
  }

  map(styleObject) {
    switch (this.strategy) {
      case 'glassmorphism':
        return this.applyGlassmorphism(styleObject)
      case 'nextui':
        return this.mapToNextUI(styleObject)
      default:
        return styleObject
    }
  }

  applyGlassmorphism(style) {
    return {
      ...style,
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
    }
  }

  mapToNextUI(style) {
    // Map to NextUI compatible styles
    const mapping = {
      'primary': 'bg-blue-500',
      'secondary': 'bg-purple-500',
      'success': 'bg-green-500',
      'warning': 'bg-yellow-500',
      'danger': 'bg-red-500'
    }

    return Object.entries(style).reduce((acc, [key, value]) => {
      if (mapping[value]) {
        acc[key] = mapping[value]
      } else {
        acc[key] = value
      }
      return acc
    }, {})
  }
}
EOF

    # Level 4: Microgrid
    cat > src/data/CanvasStore.js << 'EOF'
// CanvasStore - Singleton Pattern for in-memory storage
export class CanvasStore {
  static instance = null
  
  constructor() {
    if (CanvasStore.instance) {
      return CanvasStore.instance
    }
    
    this.components = new Map()
    this.styles = new Map()
    this.interactions = new Map()
    CanvasStore.instance = this
  }

  static getInstance() {
    if (!CanvasStore.instance) {
      CanvasStore.instance = new CanvasStore()
    }
    return CanvasStore.instance
  }

  setComponent(id, component) {
    this.components.set(id, component)
  }

  getComponent(id) {
    return this.components.get(id)
  }

  getAllComponents() {
    return Array.from(this.components.values())
  }

  clear() {
    this.components.clear()
    this.styles.clear()
    this.interactions.clear()
  }
}
EOF

    # Level 5: EndUser
    cat > src/components/CanvasRenderer.jsx << 'EOF'
import React, { useEffect, useState } from 'react'
import { CanvasParser } from '../logic/CanvasParser'
import { CanvasStore } from '../data/CanvasStore'
import CanvasButton from './CanvasButton'

const COMPONENT_MAP = {
  'button': CanvasButton,
  'card': ({ children, ...props }) => (
    <div className="glass-effect p-4" {...props}>
      {children}
    </div>
  ),
  'text': ({ content, ...props }) => (
    <p {...props}>{content}</p>
  )
}

export default function CanvasRenderer({ canvasSpec }) {
  const [parsedSpec, setParsedSpec] = useState(null)
  const store = CanvasStore.getInstance()

  useEffect