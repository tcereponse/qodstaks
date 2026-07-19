#!/bin/bash
# v5canvas-web Setup Script for Linux/Mac
# Standard Nuclear 2.0 - Pentagon Architecture

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}   v5canvas-web Setup Script${NC}"
echo -e "${GREEN}   Pentagon Architecture 2.0${NC}"
echo -e "${GREEN}========================================${NC}"

# Check for required tools
check_tool() {
    if ! command -v $1 &> /dev/null; then
        echo -e "${RED}Error: $1 is not installed${NC}"
        echo "Please install $1 and try again"
        exit 1
    fi
}

# Check for pnpm
if ! command -v pnpm &> /dev/null; then
    echo -e "${YELLOW}pnpm not found. Installing pnpm...${NC}"
    npm install -g pnpm
    echo -e "${GREEN}pnpm installed successfully${NC}"
fi

check_tool "node"
check_tool "npm"

# Verify Node.js version
NODE_VERSION=$(node --version | cut -d'v' -f2)
NODE_MAJOR=$(echo $NODE_VERSION | cut -d'.' -f1)
if [ $NODE_MAJOR -lt 16 ]; then
    echo -e "${RED}Error: Node.js version 16 or higher is required${NC}"
    echo "Current version: $NODE_VERSION"
    exit 1
fi

echo -e "${GREEN}✓ Node.js $NODE_VERSION detected${NC}"

echo -e "\n${YELLOW}Step 1: Installing dependencies...${NC}"
pnpm install

echo -e "\n${YELLOW}Step 2: Setting up environment...${NC}"
if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo -e "${GREEN}✓ Created .env file from .env.example${NC}"
    else
        echo -e "${YELLOW}⚠ No .env.example found. Creating minimal .env...${NC}"
        cat > .env << EOF
# v5canvas-web Environment Configuration
# Pentagon Architecture 2.0

# Application
NODE_ENV=development
PORT=3000

# Canvas Processing
MAX_CANVAS_SIZE=1000
PROCESSING_TIMEOUT=5000

# Memory Management
MAX_MEMORY_MB=10
CACHE_TTL=3600000

# Browser Compatibility
MIN_CHROME_VERSION=90
MIN_FIREFOX_VERSION=88
MIN_SAFARI_VERSION=14
EOF
        echo -e "${GREEN}✓ Created .env file${NC}"
    fi
else
    echo -e "${GREEN}✓ .env file already exists${NC}"
fi

echo -e "\n${YELLOW}Step 3: Setting up project structure...${NC}"
# Create Pentagon Architecture directories
mkdir -p src/gateway
mkdir -p src/transmission
mkdir -p src/substation
mkdir -p src/microgrid
mkdir -p src/enduser
mkdir -p public
mkdir -p test
mkdir -p scripts
mkdir -p logs

# Create basic structure files
cat > src/gateway/README.md << EOF
# Gateway Layer (Level 1)
UI/API layer for canvas parsing and component generation

Files:
- canvas-parser.js: Parse JSON Canvas files
- component-factory.js: Create HTML elements from specs
- style-engine.js: Apply CSS styles from canvas
- interaction-router.js: Route interactions to handlers
EOF

cat > src/transmission/README.md << EOF
# Transmission Layer (Level 2)
Events and state synchronization layer

Files:
- event-bus.js: Central event management
- interaction-dispatcher.js: Dispatch interaction events
- state-synchronizer.js: Sync UI state changes
- realtime-manager.js: WebSocket connections
EOF

cat > src/substation/README.md << EOF
# Substation Layer (Level 3)
Business logic layer for canvas processing

Files:
- canvas-processor.js: Business logic for canvas processing
- validation-engine.js: Validate canvas specifications
- transformation-logic.js: Transform canvas to components
- error-handler.js: Business error handling
EOF

cat > src/microgrid/README.md << EOF
# Microgrid Layer (Level 4)
Data and persistence layer

Files:
- canvas-store.js: In-memory canvas storage
- style-cache.js: Cache computed styles
- component-registry.js: Registry of generated components
- session-manager.js: User session management
EOF

cat > src/enduser/README.md << EOF
# EndUser Layer (Level 5)
Frontend state management

Files:
- ui-state.js: Manage UI state and user interactions
EOF

echo -e "${GREEN}✓ Pentagon architecture directories created${NC}"

echo -e "\n${YELLOW}Step 4: Creating initial files...${NC}"
# Create main HTML file
cat > public/index.html << EOF
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>v5canvas-web | Pentagon Architecture 2.0</title>
    <link rel="stylesheet" href="/css/styles.css">
    <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>⚡</text></svg>">
</head>
<body>
    <div id="app">
        <header class="app-header">
            <h1>v5canvas-web</h1>
            <p>Zero-Code to Full-Code Transformation Engine</p>
        </header>
        
        <main class="app-main">
            <div class="architecture-overview">
                <h2>Pentagon Architecture 2.0</h2>
                <div class="layers">
                    <div class="layer gateway">
                        <h3>Level 1: Gateway</h3>
                        <p>UI/API Layer</p>
                    </div>
                    <div class="layer transmission">
                        <h3>Level 2: Transmission</h3>
                        <p>Events & State Sync</p>
                    </div>
                    <div class="layer substation">
                        <h3>Level 3: Substation</h3>
                        <p>Business Logic</p>
                    </div>
                    <div class="layer microgrid">
                        <h3>Level 4: Microgrid</h3>
                        <p>Data & Persistence</p>
                    </div>
                    <div class="layer enduser">
                        <h3>Level 5: EndUser</h3>
                        <p>Frontend State</p>
                    </div>
                </div>
            </div>
            
            <div class="canvas-upload">
                <h3>Upload Canvas JSON</h3>
                <input type="file" id="canvasFile" accept=".json">
                <button id="processCanvas">Process Canvas</button>
                <div id="output"></div>
            </div>
        </main>
        
        <footer class="app-footer">
            <p>v5canvas-web | Standard Nuclear 2.0</p>
            <p>Latency: &lt;50ms | Memory: &lt;10MB | Components: Up to 1000</p>
        </footer>
    </div>
    
    <script src="/js/app.js" type="module"></script>
</body>
</html>
EOF

# Create basic CSS
mkdir -p public/css
cat > public/css/styles.css << EOF
/* v5canvas-web Styles - Pentagon Architecture */
:root {
    --gateway-color: #4a90e2;
    --transmission-color: #50e3c2;
    --substation-color: #f5a623;
    --microgrid-color: #b8e986;
    --enduser-color: #bd10e0;
    --background: #1a1a2e;
    --surface: #16213e;
    --text: #e6e6e6;
    --text-secondary: #8a8a8a;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
    background: var(--background);
    color: var(--text);
    line-height: 1.6;
    min-height: 100vh;
}

#app {
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem;
}

.app-header {
    text-align: center;
    margin-bottom: 3rem;
    padding-bottom: 2rem;
    border-bottom: 2px solid var(--gateway-color);
}

.app-header h1 {
    font-size: 3rem;
    background: linear-gradient(45deg, var(--gateway-color), var(--enduser-color));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    margin-bottom: 0.5rem;
}

.app-header p {
    color: var(--text-secondary);
    font-size: 1.2rem;
}

.architecture-overview {
    background: var(--surface);
    border-radius: 12px;
    padding: 2rem;
    margin-bottom: 2rem;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.architecture-overview h2 {
    text-align: center;
    margin-bottom: 2rem;
    color: var(--text);
}

.layers {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
}

.layer {
    padding: 1.5rem;
    border-radius: 8px;
    text-align: center;
    transition: transform 0.3s ease;
}

.layer:hover {
    transform: translateY(-5px);
}

.layer.gateway { background: var(--gateway-color); }
.layer.transmission { background: var(--transmission-color); }
.layer.substation { background: var(--substation-color); }
.layer.microgrid { background: var(--microgrid-color); }
.layer.enduser { background: var(--enduser-color); }

.layer h3 {
    font-size: 1.2rem;
    margin-bottom: 0.5rem;
}

.layer p {
    font-size: 0.9rem;
    opacity: 0.9;
}

.canvas-upload {
    background: var(--surface);
    border-radius: 12px;
    padding: 2rem;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.canvas-upload h3 {
    margin-bottom: 1rem;
    color: var(--text);
}

input[type="file"],
button {
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 6px;
    font-size: 1rem;
    cursor: pointer;
    margin-right: 1rem;
    margin-bottom: 1rem;
}

input[type="file"] {
    background: rgba(255, 255, 255, 0.1);
    color: var(--text);
}

button {
    background: var(--gateway-color);
    color: white;
    font-weight: 600;
    transition: opacity 0.3s ease;
}

button:hover {
    opacity: 0.9;
}

#output {
    margin-top: 2rem;
    padding: 1rem;
    background: rgba(0, 0, 0, 0.2);
    border-radius: 6px;
    min-height: 100px;
}

.app-footer {
    margin-top: 3rem;
    padding-top: 2rem;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    text-align: center;
    color: var(--text-secondary);
    font-size: 0.9rem;
}

.app-footer p {
    margin-bottom: 0.5rem;
}

@media (max-width: 768px) {
    .layers {
        grid-template-columns: 1fr;
    }
    
    .app-header h1 {
        font-size: 2rem;
    }
}
EOF

# Create package.json if not exists
if [ ! -f "package.json" ]; then
    cat > package.json << EOF
{
  "name": "v5canvas-web",
  "version": "1.0.0",
  "description": "Zero-Code to Full-Code Transformation Engine with Pentagon Architecture",
  "main": "src/gateway/canvas-parser.js",
  "type": "module",
  "scripts": {
    "dev": "node scripts/dev-server.js",
    "build": "node scripts/build.js",
    "test": "node scripts/test-runner.js",
    "lint": "eslint src/",
    "format": "prettier --write src/",
    "clean": "rm -rf dist build",
    "start": "node src/gateway/server.js"
  },
  "keywords": [
    "canvas",
    "zero-code",
    "pentagon-architecture",
    "ui-generation",
    "automation"
  ],
  "author": "v5canvas Team",
  "license": "MIT",
  "devDependencies": {
    "eslint": "^8.0.0",
    "prettier": "^3.0.0",
    "http-server": "^14.0.0"
  },
  "dependencies": {
    "chalk": "^5.0.0",
    "dotenv": "^16.0.0"
  },
  "engines": {
    "node": ">=16.0.0",
    "pnpm": ">=7.0.0"
  }
}
EOF
    echo -e "${GREEN}✓ Created package.json${NC}"
fi

echo -e "\n${YELLOW}Step 5: Creating development server script...${NC}"
cat > scripts/dev-server.js << EOF
import http from 'http';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
};

const server = http.createServer(async (req, res) => {
    try {
        // Default to index.html
        let filePath = req.url === '/' ? '/index.html' : req.url;
        filePath = path.join(__dirname, '..', 'public', filePath);
        
        // Check if file exists
        try {
            await fs.access(filePath);
        } catch {
            // Return 404 for missing files
            res.writeHead(404, { 'Content-Type': 'text/html' });
            res.end('<h1>404 - File Not Found</h1>');
            return;
        }
        
        // Read file
        const content = await fs.readFile(filePath);
        const ext = path