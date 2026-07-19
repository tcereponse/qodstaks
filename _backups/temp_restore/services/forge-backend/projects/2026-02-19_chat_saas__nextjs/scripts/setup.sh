#!/bin/bash
# Setup script for Linux/Mac
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Setting up Chat SaaS Project${NC}"
echo -e "${YELLOW}==============================${NC}"

# Check for pnpm
if ! command -v pnpm &> /dev/null; then
    echo -e "${RED}❌ pnpm is not installed${NC}"
    echo "Installing pnpm..."
    npm install -g pnpm
    echo -e "${GREEN}✅ pnpm installed${NC}"
fi

# Install dependencies
echo -e "\n${YELLOW}📦 Installing dependencies...${NC}"
pnpm install

# Copy environment files
echo -e "\n${YELLOW}📄 Setting up environment variables...${NC}"
if [ ! -f .env.local ]; then
    cp .env.example .env.local
    echo -e "${GREEN}✅ Created .env.local from .env.example${NC}"
    echo -e "${YELLOW}⚠️  Please update .env.local with your actual values${NC}"
else
    echo -e "${YELLOW}📝 .env.local already exists${NC}"
fi

# Setup Convex
if command -v npx &> /dev/null; then
    echo -e "\n${YELLOW}🗄️  Setting up Convex database...${NC}"
    npx convex dev --once
    echo -e "${GREEN}✅ Convex setup complete${NC}"
else
    echo -e "${YELLOW}⚠️  Skipping Convex setup (npx not available)${NC}"
fi

# Run database migrations if any
echo -e "\n${YELLOW}🔄 Running database migrations...${NC}"
# Add your migration commands here when you have a database
# Example: pnpm run db:migrate

echo -e "\n${YELLOW}🌱 Seeding database...${NC}"
# Add your seed commands here
# Example: pnpm run db:seed

echo -e "\n${GREEN}✅ Setup complete!${NC}"
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Update .env.local with your API keys"
echo "2. Run 'pnpm dev' to start development servers"
echo "3. Visit http://localhost:3000 for widget"
echo "4. Visit http://localhost:3001 for admin dashboard"
