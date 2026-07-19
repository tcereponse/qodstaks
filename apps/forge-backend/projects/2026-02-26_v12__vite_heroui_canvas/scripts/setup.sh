#!/bin/bash

# Anti-Aveugle Frontend System - Setup Script (Linux/Mac)
# DevOps Engineer: Standard Nuclear 2.0

set -e  # Exit on error

echo "🚀 Anti-Aveugle Frontend System - Standard Nuclear 2.0"
echo "===================================================="

# Check Node.js version
REQUIRED_NODE="18.0.0"
CURRENT_NODE=$(node -v | cut -d'v' -f2)
if [ "$(printf '%s\n' "$REQUIRED_NODE" "$CURRENT_NODE" | sort -V | head -n1)" != "$REQUIRED_NODE" ]; then
    echo "❌ Node.js $REQUIRED_NODE or higher required. Current: $CURRENT_NODE"
    exit 1
fi

# Check pnpm
if ! command -v pnpm &> /dev/null; then
    echo "📦 Installing pnpm..."
    npm install -g pnpm
fi

# Install dependencies
echo "📦 Installing project dependencies..."
pnpm install

# Setup environment
if [ ! -f ".env.local" ]; then
    echo "⚙️  Creating environment configuration..."
    cp .env.example .env.local
    
    echo "\n⚠️  Please configure the following in .env.local:"
    echo "   - VITE_API_URL: Your backend API URL"
    echo "   - VITE_WS_URL: WebSocket server URL"
    echo "   - VITE_STRIPE_PUBLIC_KEY: Stripe public key"
    echo "   - VITE_CLOUDFLARE_R2_URL: Cloudflare R2 endpoint"
    echo "   - VITE_SENTRY_DSN: Sentry DSN for error tracking"
    echo "\nAfter configuration, run: pnpm dev"
else
    echo "✅ Environment already configured"
fi

# Generate TypeScript types
echo "📝 Generating TypeScript types..."
pnpm run types:generate

# Build Pentagon architecture levels
echo "🏗️  Building Pentagon Architecture levels..."
# Level 1: CentralController
mkdir -p src/Level1_CentralController
# Level 2: TransmissionNetwork
mkdir -p src/Level2_TransmissionNetwork
# Level 3: CanvasEngine
mkdir -p src/Level3_CanvasEngine
# Level 4: ComponentFactory
mkdir -p src/Level4_ComponentFactory
# Level 5: InterfaceRenderer
mkdir -p src/Level5_InterfaceRenderer

# Create core engine files
if [ ! -f "src/Level3_CanvasEngine/CanvasEngine.ts" ]; then
    echo "🎨 Creating Canvas Engine core..."
    cat > src/Level3_CanvasEngine/CanvasEngine.ts << 'EOF'
// Canvas Engine - Pentagon Level 3
// Zero-loss Canvas-to-Code conversion engine

import { CanvasObject, CanvasStyle } from '../types/canvas';
import { ComponentBlueprint } from '../types/components';

export class CanvasEngine {
  private static instance: CanvasEngine;
  
  private constructor() {
    // Singleton pattern
  }
  
  public static getInstance(): CanvasEngine {
    if (!CanvasEngine.instance) {
      CanvasEngine.instance = new CanvasEngine();
    }
    return CanvasEngine.instance;
  }
  
  public convertToComponent(
    canvasObject: CanvasObject,
    parentId?: string
  ): ComponentBlueprint {
    // Implementation of zero-loss conversion
    return {
      id: canvasObject.id,
      type: this.mapCanvasType(canvasObject.type),
      props: this.extractProps(canvasObject),
      styles: this.convertStyles(canvasObject.styles),
      children: canvasObject.children?.map(child => 
        this.convertToComponent(child, canvasObject.id)
      ) || [],
      parentId
    };
  }
  
  private mapCanvasType(type: string): string {
    // Map Canvas types to HeroUI components
    const typeMap: Record<string, string> = {
      'rectangle': 'Box',
      'text': 'Text',
      'button': 'Button',
      'input': 'Input',
      'image': 'Image'
    };
    return typeMap[type] || 'Box';
  }
  
  private extractProps(canvasObject: CanvasObject): Record<string, any> {
    // Extract and transform Canvas props to component props
    return {
      ...canvasObject.props,
      onClick: canvasObject.bindings?.click,
      onHover: canvasObject.bindings?.hover
    };
  }
  
  private convertStyles(styles: CanvasStyle): Record<string, any> {
    // Convert Canvas styles to CSS-in-JS format
    return {
      position: styles.position || 'relative',
      top: styles.y,
      left: styles.x,
      width: styles.width,
      height: styles.height,
      backgroundColor: styles.fill,
      color: styles.textColor,
      fontSize: styles.fontSize,
      // ... other style conversions
    };
  }
}
EOF
fi

# Setup development tools
echo "🔧 Setting up development tools..."

# Husky for git hooks
if [ ! -f ".husky/pre-commit" ]; then
    pnpm husky install
    pnpm husky add .husky/pre-commit "pnpm lint-staged"
fi

# Create Vite configuration if not exists
if [ ! -f "vite.config.ts" ]; then
    cat > vite.config.ts << 'EOF'
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@Level1': path.resolve(__dirname, './src/Level1_CentralController'),
      '@Level2': path.resolve(__dirname, './src/Level2_TransmissionNetwork'),
      '@Level3': path.resolve(__dirname, './src/Level3_CanvasEngine'),
      '@Level4': path.resolve(__dirname, './src/Level4_ComponentFactory'),
      '@Level5': path.resolve(__dirname, './src/Level5_InterfaceRenderer'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'pentagon-level1': ['@Level1'],
          'pentagon-level2': ['@Level2'],
          'pentagon-level3': ['@Level3'],
          'pentagon-level4': ['@Level4'],
          'pentagon-level5': ['@Level5'],
          'vendor': ['react', 'react-dom', '@heroicons/react'],
        },
      },
    },
    target: 'es2020',
    minify: 'terser',
    sourcemap: true,
  },
  server: {
    port: 3000,
    host: true,
    open: true,
  },
});
EOF
fi

# Create tsconfig.json if not exists
if [ ! -f "tsconfig.json" ]; then
    cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@Level1/*": ["src/Level1_CentralController/*"],
      "@Level2/*": ["src/Level2_TransmissionNetwork/*"],
      "@Level3/*": ["src/Level3_CanvasEngine/*"],
      "@Level4/*": ["src/Level4_ComponentFactory/*"],
      "@Level5/*": ["src/Level5_InterfaceRenderer/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
EOF
fi

# Create package.json scripts if not exists
if [ -f "package.json" ]; then
    echo "📋 Updating package.json scripts..."
    # This would typically be done with jq, but for simplicity we'll just note it
    echo "\nPlease ensure package.json has these scripts:"
    echo "  \"scripts\": {"
    echo "    \"dev\": \"vite\","
    echo "    \"build\": \"tsc && vite build\","
    echo "    \"lint\": \"eslint src --ext ts,tsx --report-unused-disable-directives --max-warnings 0\","
    echo "    \"preview\": \"vite preview\","
    echo "    \"types:generate\": \"tsc --noEmit --generateTrace\","
    echo "    \"test\": \"vitest\","
    echo "    \"test:coverage\": \"vitest run --coverage\","
    echo "    \"analyze\": \"ANALYZE=true vite build\""
    echo "  }"
fi

# Create .env.example
cat > .env.example << 'EOF'
# Anti-Aveugle Frontend System - Environment Variables
# Pentagon Architecture 2.0 - Standard Nuclear

# API Configuration
VITE_API_URL=http://localhost:3001/api
VITE_WS_URL=ws://localhost:3001

# Authentication
VITE_AUTH_DOMAIN=your-auth-domain.com
VITE_AUTH_CLIENT_ID=your-client-id
VITE_AUTH_AUDIENCE=your-api-audience

# Payment Gateway
VITE_STRIPE_PUBLIC_KEY=pk_test_your_stripe_key

# Cloud Storage
VITE_CLOUDFLARE_R2_URL=https://your.r2.cloudflarestorage.com
VITE_CLOUDFLARE_R2_PUBLIC_URL=https://pub.your-cdn.com

# Monitoring & Analytics
VITE_SENTRY_DSN=https://your-sentry-dsn.ingest.sentry.io/your-project
VITE_GA_MEASUREMENT_ID=G-YOUR_GA_ID

# Feature Flags
VITE_ENABLE_TELEGRAM_NOTIFICATIONS=false
VITE_ENABLE_DISCORD_WEBHOOKS=false
VITE_ENABLE_AUDIO_TRANSCRIPTION=false

# Development
VITE_DEBUG=true
VITE_LOG_LEVEL=debug
EOF

# Create directory structure
mkdir -p src/types
mkdir -p src/hooks
mkdir -p src/utils
mkdir -p src/components/common
mkdir -p src/components/layout
mkdir -p src/services
mkdir -p src/contexts
mkdir -p src/store

# Create basic type definitions
cat > src/types/canvas.ts << 'EOF'
// Canvas Object Types - Pentagon Level 3

export interface CanvasStyle {
  x: number;
  y: number;
  width: number;
  height: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  fontSize?: number;
  fontFamily?: string;
  textColor?: string;
  position?: 'absolute' | 'relative' | 'fixed';
  // ... other style properties
}

export interface CanvasBinding {
  type: 'openUrl' | 'navigate' | 'updateStore' | 'showNotification' | 'openModal';
  target: string;
  payload?: Record<string, any>;
}

export interface CanvasObject {
  id: string;
  type: string;
  props: Record<string, any>;
  styles: CanvasStyle;
  children?: CanvasObject[];
  bindings?: {
    click?: CanvasBinding;
    hover?: CanvasBinding;
    // ... other interactions
  };
}

export interface CanvasJSON {
  version: string;
  objects: CanvasObject[];
  metadata: {
    width: number;
    height: number;
    backgroundColor: string;
    name: string;
  };
}
EOF

cat > src/types/components.ts << 'EOF'
// Component Types - Pentagon Level 4

export interface ComponentBlueprint {
  id: string;
  type: string;
  props: Record<string, any>;
  styles: Record<string, any>;
  children: ComponentBlueprint[];
  parentId?: string;
}

export interface ComponentFactoryConfig {
  strictMode: boolean;
  enableSSR: boolean;
  enableErrorBoundaries: boolean;
  defaultErrorComponent: string;
}

export type ComponentMap = Record<string, React.ComponentType<any>>;
EOF

# Create a basic App.tsx
cat > src/App.tsx << 'EOF'
import React from 'react';
import { SystemGateway } from './Level1_CentralController/SystemGateway';
import { CanvasEngine } from './Level3_CanvasEngine/CanvasEngine';
import { ComponentFactory } from './Level4_ComponentFactory/ComponentFactory';
import { InterfaceRenderer } from './Level5_InterfaceRenderer/InterfaceRenderer';

function App() {
  // Initialize Pentagon Architecture
  React.useEffect(() => {
    SystemGateway.initialize();
    
    // Initialize Canvas Engine (Singleton)
    const canvasEngine = CanvasEngine.getInstance();
    
    // Initialize Component Factory (Factory Pattern)
    const componentFactory = ComponentFactory.getInstance();
    
    // Initialize Interface Renderer
    const interfaceRenderer = InterfaceRenderer.getInstance();
    
    return () => {
      SystemGateway.shutdown();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto py-6 px-4">
          <h1 className="text-3xl font-bold text-gray-900">
            Anti-Aveugle Frontend System
          </h1>
          <p className="text-gray-600">Standard Nuclear 2.0 - Pentagon Architecture</p>
        </div>
      </header>
      <main>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          {/* InterfaceRenderer will render canvas components here */}
          <InterfaceRenderer />
        </div>
      </main>
    </div>
  );
}

export default App;
EOF

# Create main.tsx
cat > src/main.tsx << 'EOF'
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Error Boundary for Pentagon Level 1
class PentagonErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Send to CentralController error handler
    console.error('Pentagon Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-red-50">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-red-600 mb-4">
              System Error - Pentagon Architecture
            </h1>
            <p className="text-gray-700">
              The Anti-Aveugle system encountered a critical error.
            </p>
            <button
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              onClick={() => window.location.reload()}
            >
              Reload System
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PentagonErrorBoundary>
      <App />
    </PentagonErrorBoundary>
  </React.St