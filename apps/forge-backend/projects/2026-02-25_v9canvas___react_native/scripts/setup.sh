#!/bin/bash
# v9canvas_ Setup Script for Linux/Mac
# DevOps Engineer: Project Initialization Automation

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN} v9canvas_ Standard Nuclear 2.0 Setup ${NC}"
echo -e "${GREEN}========================================${NC}"

# Check for required tools
check_tool() {
    if ! command -v $1 &> /dev/null; then
        echo -e "${RED}Error: $1 is not installed${NC}"
        echo "Please install $1 before continuing"
        exit 1
    fi
}

# Required tools
check_tool node
check_tool pnpm
check_tool git
check_tool docker
check_tool docker-compose

# Project structure
PROJECT_ROOT="$(pwd)"
APPS=("web" "mobile" "admin")

# 1. Install dependencies
echo -e "\n${YELLOW}[1/5] Installing dependencies...${NC}"
for app in "${APPS[@]}"; do
    if [ -d "$app" ]; then
        echo "Installing dependencies for $app..."
        cd "$app"
        pnpm install --frozen-lockfile
        cd "$PROJECT_ROOT"
    fi
done

# 2. Setup environment files
echo -e "\n${YELLOW}[2/5] Setting up environment...${NC}"
for app in "${APPS[@]}"; do
    if [ -d "$app" ]; then
        echo "Setting up environment for $app..."
        cd "$app"
        
        # Copy example env files if they exist
        if [ -f ".env.example" ]; then
            if [ ! -f ".env" ]; then
                cp .env.example .env
                echo "Created .env from .env.example"
            else
                echo ".env already exists, skipping..."
            fi
        fi
        
        # Create specific env files for each app
        case $app in
            "web")
                echo "WEB_PORT=3000" >> .env
                echo "API_URL=http://localhost:4000" >> .env
                ;;
            "mobile")
                echo "EXPO_PUBLIC_API_URL=http://localhost:4000" >> .env
                echo "EXPO_PUBLIC_WS_URL=ws://localhost:4001" >> .env
                ;;
            "admin")
                echo "ADMIN_PORT=3001" >> .env
                echo "API_URL=http://localhost:4000" >> .env
                ;;
        esac
        
        cd "$PROJECT_ROOT"
    fi
done

# 3. Database setup
echo -e "\n${YELLOW}[3/5] Setting up database...${NC}"

# Start Docker services for development
if [ -f "docker-compose.dev.yml" ]; then
    echo "Starting development database..."
    docker-compose -f docker-compose.dev.yml up -d postgres redis
    sleep 5  # Wait for services to start
fi

# Run Prisma migrations
if [ -d "packages/db" ] || [ -f "prisma/schema.prisma" ]; then
    echo "Running Prisma migrations..."
    
    # Find prisma directory
    if [ -d "packages/db" ]; then
        cd "packages/db"
    elif [ -d "prisma" ]; then
        cd .
    fi
    
    # Generate Prisma client
    pnpm prisma generate
    
    # Run migrations
    pnpm prisma migrate dev --name init
    
    # Seed database if seed script exists
    if [ -f "prisma/seed.ts" ] || [ -f "prisma/seed.js" ]; then
        echo "Seeding database..."
        pnpm prisma db seed
    fi
    
    cd "$PROJECT_ROOT"
fi

# 4. Build shared packages
echo -e "\n${YELLOW}[4/5] Building shared packages...${NC}"
if [ -d "packages" ]; then
    echo "Building shared packages..."
    cd "packages"
    for dir in */; do
        if [ -f "$dir/package.json" ]; then
            echo "Building $dir..."
            cd "$dir"
            pnpm build
            cd ..
        fi
    done
    cd "$PROJECT_ROOT"
fi

# 5. Level 1 Central Controller setup
echo -e "\n${YELLOW}[5/5] Setting up Level 1 Central Controller...${NC}"
if [ -d "src/Level1_CentralController" ]; then
    echo "Initializing Central Controller modules..."
    
    # Create necessary directories
    mkdir -p logs
    mkdir -p tmp
    
    # Set permissions
    chmod +x scripts/*.sh 2>/dev/null || true
    
    echo "Central Controller ready"
fi

# Create development certificates if needed
if [ ! -f "certs/localhost.key" ]; then
    echo "Creating development SSL certificates..."
    mkdir -p certs
    openssl req -x509 -newkey rsa:4096 -keyout certs/localhost.key -out certs/localhost.crt \
        -days 365 -nodes -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost" 2>/dev/null || \
        echo "SSL certificate generation skipped (openssl not available)"
fi

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN} Setup completed successfully! ${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "\nNext steps:"
echo "1. Review environment files in each app directory"
echo "2. Run 'make dev' to start all services"
echo "3. Access web app at http://localhost:3000"
echo "4. Access admin panel at http://localhost:3001"
echo -e "\nPentagon Architecture Levels:"
echo "- Level 1: Central Controller (Gateway)"
echo "- Level 2: Transmission Network (Events/Sockets)"
echo "- Level 3: Processing Units (Services)"
echo "- Level 4: Data Storage Layer"
echo "- Level 5: External Integration Layer"
