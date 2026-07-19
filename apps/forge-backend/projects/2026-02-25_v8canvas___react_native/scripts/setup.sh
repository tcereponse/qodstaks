#!/bin/bash
# v8canvas_ Setup Script for Linux/Mac
# DevOps Engineer: Project Initialization Automation

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== v8canvas_ Project Setup ===${NC}"
echo -e "${YELLOW}Architecture: Pentagon 5-Level Scalability${NC}"
echo -e "${YELLOW}Stack: React Native (Expo) + PostgreSQL${NC}"

# Check prerequisites
check_prerequisites() {
    echo -e "\n${GREEN}[1/6] Checking prerequisites...${NC}"
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        echo -e "${RED}Node.js is not installed. Please install Node.js 18+${NC}"
        exit 1
    fi
    echo "✓ Node.js $(node --version)"
    
    # Check pnpm
    if ! command -v pnpm &> /dev/null; then
        echo -e "${YELLOW}pnpm not found. Installing pnpm...${NC}"
        npm install -g pnpm
    fi
    echo "✓ pnpm $(pnpm --version)"
    
    # Check Docker (for PostgreSQL)
    if ! command -v docker &> /dev/null; then
        echo -e "${YELLOW}Docker not found. PostgreSQL will need manual setup.${NC}"
    else
        echo "✓ Docker $(docker --version | cut -d' ' -f3 | cut -d',' -f1)"
    fi
}

# Install dependencies
install_dependencies() {
    echo -e "\n${GREEN}[2/6] Installing dependencies...${NC}"
    
    # Root dependencies
    echo "Installing root dependencies..."
    pnpm install
    
    # Admin Dashboard
    echo "Installing admin-dashboard dependencies..."
    cd apps/admin-dashboard && pnpm install && cd ../..
    
    # Mobile App
    echo "Installing mobile-app dependencies..."
    cd apps/mobile-app && pnpm install && cd ../..
    
    echo "✓ All dependencies installed"
}

# Setup environment
setup_environment() {
    echo -e "\n${GREEN}[3/6] Setting up environment...${NC}"
    
    # Copy example env files
    if [ -f ".env.example" ]; then
        if [ ! -f ".env" ]; then
            cp .env.example .env
            echo "✓ Created .env from .env.example"
        else
            echo "✓ .env already exists"
        fi
    fi
    
    # Setup app-specific env files
    for app in "admin-dashboard" "mobile-app"; do
        if [ -f "apps/$app/.env.example" ]; then
            if [ ! -f "apps/$app/.env" ]; then
                cp "apps/$app/.env.example" "apps/$app/.env"
                echo "✓ Created apps/$app/.env"
            fi
        fi
    done
    
    echo -e "${YELLOW}Please update .env files with your configuration${NC}"
}

# Setup PostgreSQL database
setup_database() {
    echo -e "\n${GREEN}[4/6] Setting up PostgreSQL database...${NC}"
    
    if command -v docker &> /dev/null; then
        echo "Starting PostgreSQL container..."
        
        # Check if container already exists
        if docker ps -a --format '{{.Names}}' | grep -q 'v8canvas-db'; then
            echo "Container v8canvas-db already exists"
            if ! docker ps --format '{{.Names}}' | grep -q 'v8canvas-db'; then
                echo "Starting existing container..."
                docker start v8canvas-db
            fi
        else
            docker run -d \
                --name v8canvas-db \
                -p 5432:5432 \
                -e POSTGRES_PASSWORD=v8canvas_password \
                -e POSTGRES_USER=v8canvas_user \
                -e POSTGRES_DB=v8canvas_main \
                -v v8canvas_postgres_data:/var/lib/postgresql/data \
                postgres:15-alpine
            echo "✓ PostgreSQL container created"
        fi
        
        # Wait for database to be ready
        echo "Waiting for database to be ready..."
        sleep 5
        
        # Test connection
        if docker exec v8canvas-db pg_isready -U v8canvas_user; then
            echo "✓ PostgreSQL is ready"
        else
            echo -e "${RED}Failed to connect to PostgreSQL${NC}"
            exit 1
        fi
    else
        echo -e "${YELLOW}Docker not available. Please ensure PostgreSQL is running on port 5432${NC}"
        echo "You can install PostgreSQL manually or start it with: brew services start postgresql (Mac)"
    fi
}

# Run database migrations
run_migrations() {
    echo -e "\n${GREEN}[5/6] Running database migrations...${NC}"
    
    # Check if migration script exists
    if [ -f "scripts/db-migrate.js" ] || [ -f "prisma/schema.prisma" ]; then
        echo "Running migrations..."
        
        # If using Prisma
        if [ -f "prisma/schema.prisma" ]; then
            pnpm prisma generate
            pnpm prisma db push
            echo "✓ Prisma migrations completed"
        
        # If using custom migration script
        elif [ -f "scripts/db-migrate.js" ]; then
            node scripts/db-migrate.js
            echo "✓ Custom migrations completed"
        fi
    else
        echo -e "${YELLOW}No migration scripts found. Skipping migrations.${NC}"
    fi
}

# Seed database if applicable
seed_database() {
    echo -e "\n${GREEN}[6/6] Seeding database...${NC}"
    
    if [ -f "scripts/seed.js" ] || [ -f "prisma/seed.ts" ]; then
        echo "Seeding database..."
        
        # If using Prisma seed
        if [ -f "prisma/seed.ts" ]; then
            pnpm tsx prisma/seed.ts
            echo "✓ Database seeded with Prisma"
        
        # If using custom seed script
        elif [ -f "scripts/seed.js" ]; then
            node scripts/seed.js
            echo "✓ Database seeded"
        fi
    else
        echo -e "${YELLOW}No seed script found. Skipping seeding.${NC}"
    fi
}

# Main execution
main() {
    check_prerequisites
    install_dependencies
    setup_environment
    setup_database
    run_migrations
    seed_database
    
    echo -e "\n${GREEN}✅ Setup completed successfully!${NC}"
    echo -e "\n${YELLOW}Next steps:${NC}"
    echo "1. Update .env files with your configuration"
    echo "2. Run 'make dev' to start all services"
    echo "3. Access admin-dashboard at http://localhost:3000"
    echo "4. Start mobile app with 'cd apps/mobile-app && pnpm start'"
}

main
