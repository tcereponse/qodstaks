#!/bin/bash
# canvasmoi - Setup Script for Linux/Mac
# Pentagon Architecture 2.0 - DevOps Automation

echo "🚀 Starting canvasmoi setup (Pentagon Architecture 2.0)..."

# Check for pnpm
if ! command -v pnpm &> /dev/null; then
    echo "⚠️  pnpm not found. Installing..."
    npm install -g pnpm
fi

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

# Setup environment
if [ ! -f .env ]; then
    echo "⚙️  Creating environment configuration..."
    cp .env.example .env 2>/dev/null || echo "# canvasmoi Environment Variables" > .env
    echo "✅ Environment file created. Please configure .env as needed."
else
    echo "✅ Environment file already exists."
fi

# Pentagon Architecture directory structure
echo "🏗️  Setting up Pentagon Architecture directories..."
mkdir -p src/CentralController
mkdir -p src/TransmissionNetwork
mkdir -p src/Substation
mkdir -p src/Microgrid
mkdir -p src/Components
mkdir -p public
mkdir -p tests

# Create essential files
echo "📄 Creating essential architecture files..."

# Central Controller
cat > src/CentralController/AppRouter.js << 'EOF'
// Pentagon Level 1: Central Controller - App Router
// Singleton Pattern Implementation
export class AppRouter {
    static instance = null;
    
    constructor() {
        if (AppRouter.instance) {
            return AppRouter.instance;
        }
        this.routes = new Map();
        AppRouter.instance = this;
    }
    
    static getInstance() {
        if (!AppRouter.instance) {
            AppRouter.instance = new AppRouter();
        }
        return AppRouter.instance;
    }
    
    register(path, component) {
        this.routes.set(path, component);
    }
    
    navigate(path) {
        const component = this.routes.get(path);
        if (component) {
            // Implementation for navigation
            console.log(`Navigating to: ${path}`);
        }
    }
}
EOF

# Transmission Network
cat > src/TransmissionNetwork/EventBus.js << 'EOF'
// Pentagon Level 2: Transmission Network - Event Bus
// Observer Pattern Implementation
export class EventBus {
    constructor() {
        this.listeners = new Map();
    }
    
    subscribe(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }
    
    publish(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => callback(data));
        }
    }
}
EOF

# Substation
cat > src/Substation/ComponentFactory.js << 'EOF'
// Pentagon Level 3: Substation - Component Factory
// Factory Pattern Implementation
export class ComponentFactory {
    static createComponent(type, config) {
        switch(type) {
            case 'button':
                return this.createButton(config);
            case 'input':
                return this.createInput(config);
            case 'modal':
                return this.createModal(config);
            default:
                throw new Error(`Unknown component type: ${type}`);
        }
    }
    
    static createButton(config) {
        // Button creation logic
        return {
            type: 'button',
            ...config
        };
    }
    
    static createInput(config) {
        // Input creation logic
        return {
            type: 'input',
            ...config
        };
    }
    
    static createModal(config) {
        // Modal creation logic
        return {
            type: 'modal',
            ...config
        };
    }
}
EOF

# Microgrid
cat > src/Microgrid/StateManager.js << 'EOF'
// Pentagon Level 4: Microgrid - State Manager
// Strategy Pattern Implementation
export class StateManager {
    constructor(strategy) {
        this.strategy = strategy;
        this.state = {};
    }
    
    setStrategy(strategy) {
        this.strategy = strategy;
    }
    
    updateState(key, value) {
        this.state[key] = value;
        this.strategy.persist(this.state);
    }
    
    getState(key) {
        return this.state[key];
    }
}

// Local Storage Strategy
export class LocalStorageStrategy {
    persist(state) {
        localStorage.setItem('canvasmoi_state', JSON.stringify(state));
    }
}
EOF

# Main entry point
cat > src/main.js << 'EOF'
// canvasmoi - Main Application Entry
// Pentagon Architecture 2.0 Implementation

import { AppRouter } from './CentralController/AppRouter.js';
import { EventBus } from './TransmissionNetwork/EventBus.js';
import { ComponentFactory } from './Substation/ComponentFactory.js';
import { StateManager, LocalStorageStrategy } from './Microgrid/StateManager.js';

// Initialize Pentagon Architecture
class CanvasMoiApp {
    constructor() {
        this.initializePentagon();
        this.setupEventListeners();
        this.startApplication();
    }
    
    initializePentagon() {
        // Level 1: Central Controller
        this.router = AppRouter.getInstance();
        
        // Level 2: Transmission Network
        this.eventBus = new EventBus();
        
        // Level 3: Substation
        this.componentFactory = ComponentFactory;
        
        // Level 4: Microgrid
        this.stateManager = new StateManager(new LocalStorageStrategy());
        
        console.log('✅ Pentagon Architecture 2.0 initialized');
    }
    
    setupEventListeners() {
        // Setup global event listeners
        document.addEventListener('DOMContentLoaded', () => {
            this.onDOMReady();
        });
    }
    
    onDOMReady() {
        console.log('🚀 canvasmoi application ready');
        // Initial render logic here
    }
    
    startApplication() {
        // Application startup logic
        console.log('🎨 canvasmoi starting...');
    }
}

// Start the application
new CanvasMoiApp();
EOF

# HTML entry point
cat > index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>canvasmoi | Pentagon Architecture 2.0</title>
    <meta name="description" content="Elite frontend engineering platform with Pentagon Architecture">
    
    <!-- Pentagon Architecture CSS -->
    <style>
        :root {
            --pentagon-primary: #6366f1;
            --pentagon-secondary: #8b5cf6;
            --pentagon-dark: #1e293b;
            --pentagon-light: #f8fafc;
            --glass-bg: rgba(255, 255, 255, 0.1);
            --glass-border: rgba(255, 255, 255, 0.2);
        }
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            color: var(--pentagon-light);
            min-height: 100vh;
        }
        
        .pentagon-header {
            background: var(--glass-bg);
            backdrop-filter: blur(10px);
            border-bottom: 1px solid var(--glass-border);
            padding: 1.5rem 2rem;
        }
        
        .pentagon-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 2rem;
        }
        
        .architecture-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 1.5rem;
            margin-top: 2rem;
        }
        
        .pentagon-level {
            background: var(--glass-bg);
            backdrop-filter: blur(10px);
            border: 1px solid var(--glass-border);
            border-radius: 12px;
            padding: 1.5rem;
            transition: transform 0.3s ease;
        }
        
        .pentagon-level:hover {
            transform: translateY(-5px);
        }
        
        .level-number {
            display: inline-block;
            background: linear-gradient(135deg, var(--pentagon-primary), var(--pentagon-secondary));
            color: white;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            text-align: center;
            line-height: 32px;
            font-weight: bold;
            margin-bottom: 1rem;
        }
    </style>
</head>
<body>
    <header class="pentagon-header">
        <div class="pentagon-container">
            <h1>🎨 canvasmoi</h1>
            <p>Pentagon Architecture 2.0 - Elite Frontend Engineering Platform</p>
        </div>
    </header>
    
    <main class="pentagon-container">
        <section class="architecture-overview">
            <h2>🏗️ Pentagon Architecture Levels</h2>
            <div class="architecture-grid">
                <div class="pentagon-level">
                    <div class="level-number">1</div>
                    <h3>Central Controller</h3>
                    <p>Gateway and routing layer</p>
                </div>
                <div class="pentagon-level">
                    <div class="level-number">2</div>
                    <h3>Transmission Network</h3>
                    <p>Real-time communication layer</p>
                </div>
                <div class="pentagon-level">
                    <div class="level-number">3</div>
                    <h3>Substation</h3>
                    <p>Business logic layer</p>
                </div>
                <div class="pentagon-level">
                    <div class="level-number">4</div>
                    <h3>Microgrid</h3>
                    <p>Data persistence layer</p>
                </div>
            </div>
        </section>
        
        <section style="margin-top: 3rem;">
            <h2>🚀 Application Output</h2>
            <div id="app-output" style="background: var(--glass-bg); padding: 2rem; border-radius: 12px; margin-top: 1rem;">
                <!-- Dynamic content will be rendered here -->
            </div>
        </section>
    </main>
    
    <!-- Pentagon Architecture JavaScript -->
    <script type="module" src="./src/main.js"></script>
</body>
</html>
EOF

# Package.json configuration
cat > package.json << 'EOF'
{
  "name": "canvasmoi",
  "version": "1.0.0",
  "description": "Elite frontend engineering platform with Pentagon Architecture 2.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "lint": "eslint src/**/*.js",
    "format": "prettier --write src/**/*.js",
    "analyze": "webpack-bundle-analyzer dist/stats.json"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "vitest": "^1.0.0",
    "@vitest/ui": "^1.0.0",
    "eslint": "^8.0.0",
    "prettier": "^3.0.0"
  },
  "keywords": [
    "pentagon-architecture",
    "canvas",
    "frontend",
    "engineering",
    "scalable"
  ],
  "author": "canvasmoi",
  "license": "MIT",
  "engines": {
    "node": ">=18.0.0",
    "pnpm": ">=8.0.0"
  }
}
EOF

# Vite configuration
cat > vite.config.js << 'EOF'
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 3000,
    open: true,
    host: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'pentagon-central': ['src/CentralController/**/*.js'],
          'pentagon-transmission': ['src/TransmissionNetwork/**/*.js'],
          'pentagon-substation': ['src/Substation/**/*.js'],
          'pentagon-microgrid': ['src/Microgrid/**/*.js']
        }
      }
    }
  },
  test: {
    globals: true,
    environment: 'jsdom'
  }
});
EOF

# Create test structure
cat > tests/pentagon.test.js << 'EOF'
import { describe, it, expect, beforeEach } from 'vitest';
import { AppRouter } from '../src/CentralController/AppRouter.js';
import { EventBus } from '../src/TransmissionNetwork/EventBus.js';
import { ComponentFactory } from '../src/Substation/ComponentFactory.js';
import { StateManager, LocalStorageStrategy } from '../src/Microgrid/StateManager.js';

describe('Pentagon Architecture 2.0', () => {
    describe('Level 1: Central Controller', () => {
        it('should implement Singleton pattern for AppRouter', () => {
            const router1 = AppRouter.getInstance();
            const router2 = AppRouter.getInstance();
            expect(router1).toBe(router2);
        });
        
        it('should register and navigate routes', () => {
            const router = AppRouter.getInstance();
            const mockComponent = {};
            router.register('/test', mockComponent);
            expect(router.routes.has('/test')).toBe(true);
        });
    });
    
    describe('Level 2: Transmission Network', () => {
        it('should implement EventBus with publish/subscribe', () => {
            const eventBus = new EventBus();
            let receivedData = null;
            
            eventBus.subscribe('test-event', (data) => {
                receivedData = data;
            });
            
            eventBus.publish('test-event', { message: 'test' });
            expect(receivedData).toEqual({ message: 'test' });
        });
    });
    
    describe('Level 3: Substation', () => {
        it('should implement Factory pattern for components', () => {
            const button = ComponentFactory.createComponent('button', { label: 'Click me' });
            expect(button.type).toBe('button');
            expect(button.label).toBe('Click me');
            
            const input = ComponentFactory.createComponent('input', { placeholder: 'Enter text' });
            expect(input.type).toBe('input');
            expect(input.placeholder).toBe('Enter text');
        });
    });
    
    describe('Level 4: Microgrid', () => {
        it('should implement Strategy pattern for StateManager', () => {
            const strategy = new LocalStorageStrategy();
            const stateManager = new StateManager(strategy);
            
            stateManager.updateState('user', { name: 'Test User' });
            expect(stateManager.getState('user')).toEqual({ name: 'Test User' });
        });
    });
});
EOF

# Create .env.example
cat > .env.example << 'EOF'
# canvasmoi Environment Configuration
# Pentagon Architecture 2.0

# Application
APP_NAME="canvasmoi"
APP_ENV=development
APP_VERSION=1.0.0

# API Configuration