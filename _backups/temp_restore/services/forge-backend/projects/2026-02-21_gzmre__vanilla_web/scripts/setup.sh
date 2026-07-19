#!/bin/bash
# Setup script for gzmre-web project
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Setting up gzmre-web project...${NC}"

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+${NC}"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}❌ Node.js version must be 18 or higher. Current: $(node -v)${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Node.js $(node -v) detected${NC}"

# Check for pnpm
if ! command -v pnpm &> /dev/null; then
    echo -e "${YELLOW}📦 pnpm not found. Installing pnpm...${NC}"
    npm install -g pnpm
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Failed to install pnpm${NC}"
        exit 1
    fi
echo -e "${GREEN}✓ pnpm installed${NC}"
fi

echo -e "${GREEN}✓ pnpm $(pnpm --version) detected${NC}"

# Install dependencies
echo -e "${YELLOW}📦 Installing dependencies...${NC}"
pnpm install

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install dependencies${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Dependencies installed${NC}"

# Create environment files
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}📄 Creating .env file from example...${NC}"
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo -e "${GREEN}✓ .env file created${NC}"
        echo -e "${YELLOW}⚠️  Please update .env with your configuration${NC}"
    else
        echo -e "${YELLOW}📄 Creating default .env file...${NC}"
        cat > .env << EOF
# gzmre-web Environment Variables
NODE_ENV=development
PORT=3000

# API Configuration (if needed later)
# API_BASE_URL=http://localhost:3001
# API_KEY=your_api_key_here

# Feature Flags
ENABLE_OFFLINE_MODE=true
ENABLE_PWA=true
ENABLE_ANALYTICS=false

# UI Configuration
DEFAULT_THEME=dark
ANIMATIONS_ENABLED=true
EOF
        echo -e "${GREEN}✓ .env file created${NC}"
    fi
else
    echo -e "${GREEN}✓ .env file already exists${NC}"
fi

# Create necessary directories
echo -e "${YELLOW}📁 Creating project directories...${NC}"
mkdir -p dist
mkdir -p public
mkdir -p src/components
mkdir -p src/styles
mkdir -p src/utils
mkdir -p src/api
mkdir -p src/data
mkdir -p tests

echo -e "${GREEN}✓ Directories created${NC}"

# Setup development tools
echo -e "${YELLOW}🔧 Setting up development tools...${NC}"

# Create basic project structure if needed
if [ ! -f "index.html" ]; then
    echo -e "${YELLOW}📄 Creating basic HTML structure...${NC}"
    cat > index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>gzmre - Your Game Collection</title>
    <link rel="stylesheet" href="/src/styles/main.css">
    <link rel="icon" type="image/x-icon" href="/public/favicon.ico">
</head>
<body>
    <div id="app">
        <header class="app-header">
            <h1>gzmre</h1>
            <p class="subtitle">Your minimalist game collection</p>
        </header>
        <main>
            <div class="loading">Loading your collection...</div>
        </main>
        <footer>
            <p>gzmre &copy; 2024 - The Notion for Games</p>
        </footer>
    </div>
    <script type="module" src="/src/main.js"></script>
</body>
</html>
EOF
    echo -e "${GREEN}✓ Basic HTML structure created${NC}"
fi

# Create basic CSS if needed
if [ ! -f "src/styles/main.css" ]; then
    echo -e "${YELLOW}🎨 Creating basic CSS...${NC}"
    cat > src/styles/main.css << 'EOF'
/* gzmre - Main Styles */
:root {
    --primary-color: #2563eb;
    --secondary-color: #7c3aed;
    --background-color: #0f172a;
    --surface-color: #1e293b;
    --text-color: #f8fafc;
    --text-secondary: #94a3b8;
    --border-color: #334155;
    --success-color: #10b981;
    --warning-color: #f59e0b;
    --error-color: #ef4444;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
    background-color: var(--background-color);
    color: var(--text-color);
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
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--border-color);
}

.app-header h1 {
    font-size: 3rem;
    font-weight: 800;
    background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.subtitle {
    color: var(--text-secondary);
    font-size: 1.1rem;
    margin-top: 0.5rem;
}

.loading {
    text-align: center;
    padding: 3rem;
    color: var(--text-secondary);
    font-style: italic;
}

footer {
    margin-top: 3rem;
    padding-top: 1rem;
    border-top: 1px solid var(--border-color);
    text-align: center;
    color: var(--text-secondary);
    font-size: 0.9rem;
}

/* Utility classes */
.hidden { display: none !important; }
.text-center { text-align: center; }
.text-muted { color: var(--text-secondary); }

/* Responsive design */
@media (max-width: 768px) {
    #app {
        padding: 1rem;
    }
    
    .app-header h1 {
        font-size: 2rem;
    }
}
EOF
    echo -e "${GREEN}✓ Basic CSS created${NC}"
fi

# Create basic JavaScript if needed
if [ ! -f "src/main.js" ]; then
    echo -e "${YELLOW}📝 Creating main JavaScript file...${NC}"
    cat > src/main.js << 'EOF'
// gzmre - Main Application Entry Point
console.log('gzmre application starting...');

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing app...');
    
    // Initialize theme
    initTheme();
    
    // Initialize keyboard shortcuts
    initKeyboardShortcuts();
    
    // Load initial data
    loadInitialData();
    
    console.log('gzmre application initialized');
});

function initTheme() {
    const savedTheme = localStorage.getItem('gzmre-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    // Add theme toggle functionality
    const themeToggle = document.createElement('button');
    themeToggle.className = 'theme-toggle';
    themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
    themeToggle.title = 'Toggle theme';
    themeToggle.style.cssText = `
        position: fixed;
        top: 1rem;
        right: 1rem;
        background: var(--surface-color);
        border: 1px solid var(--border-color);
        color: var(--text-color);
        padding: 0.5rem 1rem;
        border-radius: 0.5rem;
        cursor: pointer;
        font-size: 1.2rem;
        z-index: 1000;
    `;
    
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('gzmre-theme', newTheme);
        themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
    });
    
    document.body.appendChild(themeToggle);
}

function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Global shortcuts
        switch(e.key) {
            case '/':
                if (!e.target.matches('input, textarea')) {
                    e.preventDefault();
                    focusSearch();
                }
                break;
            case 'Escape':
                closeModals();
                break;
            case '?':
                if (e.shiftKey && !e.target.matches('input, textarea')) {
                    e.preventDefault();
                    showKeyboardShortcuts();
                }
                break;
        }
    });
}

function loadInitialData() {
    // Check for offline data first
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
        loadOfflineData();
    } else {
        // Try to load from API or local storage
        const localData = localStorage.getItem('gzmre-collection');
        if (localData) {
            renderCollection(JSON.parse(localData));
        } else {
            showWelcomeMessage();
        }
    }
}

function focusSearch() {
    console.log('Focus search triggered');
    // TODO: Implement search focus
}

function closeModals() {
    console.log('Close modals triggered');
    // TODO: Implement modal closing
}

function showKeyboardShortcuts() {
    console.log('Show keyboard shortcuts triggered');
    // TODO: Implement keyboard shortcuts modal
}

function loadOfflineData() {
    console.log('Loading offline data...');
    // TODO: Implement offline data loading
}

function renderCollection(data) {
    console.log('Rendering collection:', data);
    // TODO: Implement collection rendering
}

function showWelcomeMessage() {
    const main = document.querySelector('main');
    if (main) {
        main.innerHTML = `
            <div class="welcome-message">
                <h2>Welcome to gzmre! 🎮</h2>
                <p>Your minimalist game collection manager.</p>
                <div class="welcome-actions">
                    <button onclick="addFirstGame()" class="primary-btn">Add Your First Game</button>
                    <button onclick="importCollection()" class="secondary-btn">Import Collection</button>
                </div>
                <div class="welcome-features">
                    <h3>Features:</h3>
                    <ul>
                        <li>📁 Organize games by status</li>
                        <li>🏷️ Tag and categorize your collection</li>
                        <li>📊 Track your gaming statistics</li>
                        <li>🌐 Works offline</li>
                        <li>⌨️ Keyboard-first navigation</li>
                    </ul>
                </div>
            </div>
        `;
        
        // Add some basic styles
        const style = document.createElement('style');
        style.textContent = `
            .welcome-message {
                text-align: center;
                padding: 3rem 1rem;
                max-width: 600px;
                margin: 0 auto;
            }
            
            .welcome-message h2 {
                font-size: 2.5rem;
                margin-bottom: 1rem;
                color: var(--primary-color);
            }
            
            .welcome-message p {
                font-size: 1.2rem;
                color: var(--text-secondary);
                margin-bottom: 2rem;
            }
            
            .welcome-actions {
                display: flex;
                gap: 1rem;
                justify-content: center;
                margin-bottom: 3rem;
                flex-wrap: wrap;
            }
            
            .primary-btn, .secondary-btn {
                padding: 0.75rem 1.5rem;
                border: none;
                border-radius: 0.5rem;
                font-size: 1rem;
                cursor: pointer;
                transition: transform 0.2s, opacity 0.2s;
            }
            
            .primary-btn {
                background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
                color: white;
            }
            
            .secondary-btn {
                background: var(--surface-color);
                color: var(--text-color);
                border: 1px solid var(--border-color);
            }
            
            .primary-btn:hover, .secondary-btn:hover {
                transform: translateY(-2px);
                opacity: 0.9;
            }
            
            .welcome-features {
                text-align: left;
                background: var(--surface-color);
                padding: 2rem;
                border-radius: 1rem;
                border: 1px solid var(--border-color);
            }
            
            .welcome-features h3 {
                margin-bottom: 1rem;
                color: var(--text-color);
            }
            
            .welcome-features ul {
                list-style: none;
                padding: 0;
            }
            
            .welcome-features li {
                padding: 0.5rem 0;
                color: var(--text-secondary);
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            
            @media (max-width: 768px) {
                .welcome-message h2 {
                    font-size: 2rem;
                }
                
                .welcome-actions {
                    flex-direction: column;
                    align-items: center;
                }
                
                .primary-btn, .secondary-btn {
                    width: 100%;
                    max-width: 300px;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Placeholder functions for welcome message buttons
function addFirstGame() {
    alert('Add first game functionality coming soon!');
}

function importCollection() {
    alert('Import collection functionality coming soon!');
}

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initTheme,
        init