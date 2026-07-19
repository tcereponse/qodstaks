#!/bin/bash
# Setup script for devgame project - Linux/Mac
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Setting up devgame project...${NC}"

# Check for pnpm
if ! command -v pnpm &> /dev/null; then
    echo -e "${YELLOW}pnpm not found. Installing pnpm...${NC}"
    npm install -g pnpm
fi

# Install dependencies for all apps
echo -e "${GREEN}📦 Installing dependencies...${NC}"
cd frontend && pnpm install
cd ../admin-ui && pnpm install
cd ../

# Copy environment files if they don't exist
echo -e "${GREEN}📄 Setting up environment files...${NC}"
if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${YELLOW}⚠️  Please update .env file with your configuration${NC}"
fi

if [ ! -f frontend/.env ]; then
    cp frontend/.env.example frontend/.env
fi

if [ ! -f admin-ui/.env ]; then
    cp admin-ui/.env.example admin-ui/.env
fi

# Setup database
echo -e "${GREEN}🗄️  Setting up database...${NC}"
if command -v docker &> /dev/null; then
    echo -e "${YELLOW}Starting PostgreSQL with Docker...${NC}"
    docker-compose up -d db
    sleep 5
fi

# Run Prisma migrations
echo -e "${GREEN}🔄 Running database migrations...${NC}"
cd backend && pnpm prisma migrate dev --name init
cd ../

# Seed database if seed file exists
echo -e "${GREEN}🌱 Seeding database...${NC}"
if [ -f "backend/prisma/seed.ts" ]; then
    cd backend && pnpm tsx prisma/seed.ts
    cd ../
fi

# Build frontend assets
echo -e "${GREEN}🔨 Building frontend assets...${NC}"
cd frontend && pnpm run build
cd ../

# Build admin UI
echo -e "${GREEN}🔨 Building admin UI...${NC}"
cd admin-ui && pnpm run build
cd ../

echo -e "${GREEN}✅ Setup complete!${NC}"
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Update .env files with your API keys and configuration"
echo "2. Run 'make dev' or './scripts/dev.sh' to start development servers"
echo "3. Visit http://localhost:3000 for frontend"
echo "4. Visit http://localhost:3001 for admin UI"