#!/bin/bash

# gamezz - Setup Script for Linux/Mac
# This script sets up the development environment

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Setting up gamezz development environment...${NC}"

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
fi

echo -e "${GREEN}✓ pnpm $(pnpm --version) detected${NC}"

# Install dependencies
echo -e "${YELLOW}📦 Installing dependencies...${NC}"
pnpm install

# Copy environment files
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}📄 Creating .env file from template...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✓ .env file created${NC}"
else
    echo -e "${GREEN}✓ .env file already exists${NC}"
fi

# Create necessary directories
echo -e "${YELLOW}📁 Creating project directories...${NC}"
mkdir -p data/images data/cache logs

# Setup local storage for development
if [ ! -f "data/games.json" ]; then
    echo -e "${YELLOW}📝 Creating initial data files...${NC}"
    cat > data/games.json << 'EOF'
[
  {
    "id": "1",
    "title": "The Legend of Zelda: Breath of the Wild",
    "slug": "the-legend-of-zelda-breath-of-the-wild",
    "description": "An epic adventure in a vast open world",
    "releaseDate": "2017-03-03",
    "platforms": ["Nintendo Switch", "Wii U"],
    "genres": ["Action-Adventure", "Open World"],
    "developer": "Nintendo",
    "publisher": "Nintendo",
    "rating": 9.5,
    "imageUrl": "",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  },
  {
    "id": "2",
    "title": "Elden Ring",
    "slug": "elden-ring",
    "description": "A fantasy action-RPG adventure",
    "releaseDate": "2022-02-25",
    "platforms": ["PC", "PlayStation", "Xbox"],
    "genres": ["Action RPG", "Souls-like"],
    "developer": "FromSoftware",
    "publisher": "Bandai Namco",
    "rating": 9.7,
    "imageUrl": "",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
EOF
    echo -e "${GREEN}✓ Sample games data created${NC}"
fi

if [ ! -f "data/collections.json" ]; then
    cat > data/collections.json << 'EOF'
[
  {
    "id": "1",
    "name": "My Favorites",
    "description": "My all-time favorite games",
    "gameIds": ["1", "2"],
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
EOF
    echo -e "${GREEN}✓ Sample collections data created${NC}"
fi

# Install development tools
echo -e "${YELLOW}🔧 Installing development tools...${NC}"
pnpm add -D live-server prettier eslint

# Setup git hooks if git is initialized
if [ -d ".git" ]; then
    echo -e "${YELLOW}🔗 Setting up git hooks...${NC}"
    mkdir -p .git/hooks
    cat > .git/hooks/pre-commit << 'EOF'
#!/bin/bash

# Run prettier on staged files
FILES=$(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(js|html|css|json)$')

if [ -n "$FILES" ]; then
    echo "🎨 Formatting files with prettier..."
    echo "$FILES" | xargs npx prettier --write
    echo "$FILES" | xargs git add
fi

# Run basic linting
if [ -f "node_modules/.bin/eslint" ]; then
    echo "🔍 Running ESLint..."
    npx eslint --fix $(git diff --cached --name-only --diff-filter=ACM | grep '\.js$') 2>/dev/null || true
fi
EOF
    chmod +x .git/hooks/pre-commit
    echo -e "${GREEN}✓ Git hooks configured${NC}"
fi

# Create development configuration
echo -e "${YELLOW}⚙️  Creating development configuration...${NC}"
cat > dev.config.json << 'EOF'
{
  "server": {
    "port": 3000,
    "host": "localhost"
  },
  "features": {
    "imageGeneration": true,
    "localStorage": true,
    "caching": true
  },
  "paths": {
    "data": "./data",
    "images": "./data/images",
    "cache": "./data/cache",
    "logs": "./logs"
  }
}
EOF

echo -e "${GREEN}✓ Development config created${NC}"

# Setup complete
echo -e "\n${GREEN}✅ Setup complete!${NC}"
echo -e "\n📋 Next steps:"
echo -e "   1. Review .env file configuration"
echo -e "   2. Run 'pnpm dev' to start development server"
echo -e "   3. Open http://localhost:3000 in your browser"
echo -e "\n🛠️  Available commands:"
echo -e "   • pnpm dev    - Start development server"
echo -e "   • pnpm build  - Build for production"
echo -e "   • pnpm test   - Run tests"
echo -e "   • pnpm lint   - Run linter"
echo -e "   • pnpm format - Format code"
