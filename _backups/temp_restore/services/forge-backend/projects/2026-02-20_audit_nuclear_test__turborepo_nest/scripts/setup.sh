#!/bin/bash

# audit_nuclear_test - Setup Script for Linux/Mac
# This script sets up the development environment for the Turborepo project

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Setting up audit_nuclear_test project...${NC}"

# Check for required tools
check_command() {
    if ! command -v $1 &> /dev/null; then
        echo -e "${RED}❌ $1 is not installed. Please install it first.${NC}"
        exit 1
    fi
}

check_command "node"
check_command "pnpm"
check_command "docker"
check_command "docker-compose"

# Verify Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}❌ Node.js 18 or higher is required. Current: $(node -v)${NC}"
    exit 1
fi

echo -e "${GREEN}✓ All required tools are installed${NC}"

# Install dependencies
echo -e "\n${YELLOW}📦 Installing dependencies...${NC}"
pnpm install

echo -e "${GREEN}✓ Dependencies installed${NC}"

# Setup environment files
echo -e "\n${YELLOW}⚙️  Setting up environment files...${NC}"

# Copy example env files if they don't exist
if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo -e "${GREEN}✓ Created .env from .env.example${NC}"
    else
        echo -e "${YELLOW}⚠️  No .env.example found. Creating minimal .env${NC}"
        echo "# Environment variables" > .env
        echo "DATABASE_URL=\"postgresql://postgres:password@localhost:5432/audit_nuclear\"" >> .env
        echo "NEXTAUTH_SECRET=\"your-secret-key-here\"" >> .env
        echo "NEXTAUTH_URL=\"http://localhost:3000\"" >> .env
    fi
fi

if [ ! -f "apps/web/.env.local" ]; then
    if [ -f "apps/web/.env.local.example" ]; then
        cp apps/web/.env.local.example apps/web/.env.local
        echo -e "${GREEN}✓ Created apps/web/.env.local${NC}"
    fi
fi

if [ ! -f "apps/api/.env" ]; then
    if [ -f "apps/api/.env.example" ]; then
        cp apps/api/.env.example apps/api/.env
        echo -e "${GREEN}✓ Created apps/api/.env${NC}"
    fi
fi

echo -e "${GREEN}✓ Environment files configured${NC}"

# Start Docker services for database
echo -e "\n${YELLOW}🐳 Starting Docker services...${NC}"
if docker-compose up -d; then
    echo -e "${GREEN}✓ Docker services started${NC}"
    
    # Wait for PostgreSQL to be ready
    echo -e "${YELLOW}⏳ Waiting for PostgreSQL to be ready...${NC}"
    for i in {1..30}; do
        if docker-compose exec -T postgres pg_isready -U postgres > /dev/null 2>&1; then
            echo -e "${GREEN}✓ PostgreSQL is ready${NC}"
            break
        fi
        if [ $i -eq 30 ]; then
            echo -e "${RED}❌ PostgreSQL failed to start${NC}"
            docker-compose logs postgres
            exit 1
        fi
        sleep 2
    done
else
    echo -e "${RED}❌ Failed to start Docker services${NC}"
    exit 1
fi

# Run database migrations
echo -e "\n${YELLOW}🗄️  Running database migrations...${NC}"
if pnpm db:migrate; then
    echo -e "${GREEN}✓ Database migrations completed${NC}"
else
    echo -e "${RED}❌ Database migrations failed${NC}"
    exit 1
fi

# Seed database if seed script exists
echo -e "\n${YELLOW}🌱 Seeding database...${NC}"
if [ -f "scripts/seed.ts" ] || [ -f "prisma/seed.ts" ]; then
    if pnpm db:seed; then
        echo -e "${GREEN}✓ Database seeded${NC}"
    else
        echo -e "${YELLOW}⚠️  Database seeding failed or not configured${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  No seed script found, skipping${NC}"
fi

# Build the project
echo -e "\n${YELLOW}🔨 Building project...${NC}"
if pnpm build; then
    echo -e "${GREEN}✓ Project built successfully${NC}"
else
    echo -e "${RED}❌ Build failed${NC}"
    exit 1
fi

echo -e "\n${GREEN}✨ Setup completed successfully!${NC}"
echo -e "\n${YELLOW}Next steps:${NC}"
echo -e "1. Review and update environment variables in .env files"
echo -e "2. Run 'pnpm dev' to start development servers"
echo -e "3. Access the web app at http://localhost:3000"
echo -e "4. Access the API at http://localhost:3001"
echo -e "\n${GREEN}Happy coding! 🚀${NC}"