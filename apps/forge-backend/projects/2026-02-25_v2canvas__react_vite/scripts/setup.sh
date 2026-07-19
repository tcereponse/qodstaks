#!/bin/bash
# Setup script for v2canvas-app - Linux/Mac

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Setting up v2canvas-app...${NC}"

# Check for required tools
check_command() {
    if ! command -v $1 &> /dev/null; then
        echo -e "${RED}❌ $1 is not installed. Please install it first.${NC}"
        exit 1
    fi
}

check_command "node"
check_command "pnpm"
check_command "git"

# Verify Node version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ $NODE_VERSION -lt 18 ]; then
    echo -e "${RED}❌ Node.js 18 or higher is required. Current: $(node -v)${NC}"
    exit 1
fi

echo -e "${YELLOW}📦 Installing dependencies...${NC}"
pnpm install

# Copy environment files
if [ ! -f .env ]; then
    echo -e "${YELLOW}📄 Creating .env file from template...${NC}"
    if [ -f .env.example ]; then
        cp .env.example .env
        echo -e "${GREEN}✅ .env file created. Please update with your values.${NC}"
    else
        echo -e "${YELLOW}⚠️  No .env.example found. Creating basic .env...${NC}"
        cat > .env << EOF
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/v2canvas"

# App
NODE_ENV=development
PORT=3000

# NextUI Theme
NEXT_PUBLIC_THEME=light

# API
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Canvas
NEXT_PUBLIC_CANVAS_API_URL=http://localhost:3000/api/canvas
EOF
    fi
fi

# Setup database
if command -v docker &> /dev/null && [ -f "docker-compose.yml" ]; then
    echo -e "${YELLOW}🐳 Starting database with Docker...${NC}"
    docker-compose up -d postgres
    sleep 5  # Wait for DB to start
fi

# Run Prisma migrations
echo -e "${YELLOW}🔄 Running database migrations...${NC}"
if command -v npx &> /dev/null; then
    npx prisma generate
    npx prisma migrate dev --name init
else
    pnpm exec prisma generate
    pnpm exec prisma migrate dev --name init
fi

# Seed database if seed file exists
if [ -f "prisma/seed.ts" ] || [ -f "prisma/seed.js" ]; then
    echo -e "${YELLOW}🌱 Seeding database...${NC}"
    if command -v npx &> /dev/null; then
        npx prisma db seed
    else
        pnpm exec prisma db seed
    fi
fi

# Create necessary directories
mkdir -p logs
mkdir -p tmp

# Set up git hooks if husky is installed
if [ -f "package.json" ] && grep -q "husky" package.json; then
    echo -e "${YELLOW}🔧 Setting up git hooks...${NC}"
    pnpm prepare
fi

echo -e "${GREEN}✅ Setup completed successfully!${NC}"
echo -e "\n${YELLOW}Next steps:${NC}"
echo "1. Review and update .env file with your configuration"
echo "2. Run 'pnpm dev' to start the development server"
echo "3. Visit http://localhost:3000"

# Make scripts executable
chmod +x scripts/*.sh 2>/dev/null || true

# Display project structure
echo -e "\n${YELLOW}📁 Project Structure:${NC}"
echo "src/gateway/     - UI/API Layer (Canvas parser, API client, Router)"
echo "src/transmission/ - Events & WebSockets (Event bus, Push notifications)"
echo "src/substation/  - Business Logic (Canvas engine, Interaction logic)"
echo "src/microgrid/   - Data & Persistence (Store, Cache)"
echo "src/atoms/       - Atomic Components (Design system)"