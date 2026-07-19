#!/bin/bash
# v3canvas-web Project Setup Script (Linux/Mac)
# DevOps Automation - Standard Nuclear 2.0 Architecture

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

print_step() {
    echo -e "\n${GREEN}▶${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# Check prerequisites
print_step "Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version must be 18 or higher. Current: $(node -v)"
    exit 1
fi

# Check pnpm
if ! command -v pnpm &> /dev/null; then
    print_step "Installing pnpm..."
    npm install -g pnpm
fi

# Check Docker (for database)
if ! command -v docker &> /dev/null; then
    print_warning "Docker not found. Database operations will require manual setup."
fi

# Install dependencies
print_step "Installing project dependencies..."
pnpm install

# Environment setup
print_step "Setting up environment..."

if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        cp .env.example .env
        print_step "Created .env from .env.example"
        print_warning "Please update .env with your configuration"
    else
        print_warning "No .env.example found. Creating minimal .env file"
        cat > .env << EOF
# v3canvas-web Environment Configuration
# Pentagon Architecture 2.0

# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/v3canvas"

# Application
NODE_ENV="development"
VITE_APP_NAME="v3canvas-web"
VITE_API_URL="http://localhost:3000/api"

# Feature Flags
VITE_ENABLE_REALTIME="true"
VITE_ENABLE_STRIPE="false"
VITE_ENABLE_ADMIN_UI="true"

# Security
VITE_JWT_SECRET="your-jwt-secret-key-change-in-production"
EOF
    fi
else
    print_step ".env file already exists"
fi

# Database setup
print_step "Setting up database..."

if command -v docker &> /dev/null; then
    # Check if PostgreSQL container is running
    if ! docker ps --format '{{.Names}}' | grep -q 'v3canvas-postgres'; then
        print_step "Starting PostgreSQL container..."
        docker run --name v3canvas-postgres \
            -e POSTGRES_PASSWORD=password \
            -e POSTGRES_DB=v3canvas \
            -p 5432:5432 \
            -d postgres:15-alpine \
            postgres -c 'shared_buffers=256MB' \
                    -c 'max_connections=200'
        
        # Wait for PostgreSQL to be ready
        sleep 5
        for i in {1..30}; do
            if docker exec v3canvas-postgres pg_isready -U postgres &> /dev/null; then
                print_step "PostgreSQL is ready"
                break
            fi
            if [ $i -eq 30 ]; then
                print_error "PostgreSQL failed to start"
                exit 1
            fi
            sleep 1
        done
    else
        print_step "PostgreSQL container already running"
    fi
else
    print_warning "Docker not available. Please ensure PostgreSQL is running on localhost:5432"
fi

# Database migrations
print_step "Running database migrations..."
pnpm prisma generate

if [ -f "prisma/migrations" ]; then
    pnpm prisma migrate dev --name init
    print_step "Database migrations completed"
else
    print_step "Initializing Prisma schema..."
    pnpm prisma db push
fi

# Seed database if seed file exists
if [ -f "prisma/seed.ts" ] || [ -f "prisma/seed.js" ]; then
    print_step "Seeding database..."
    pnpm prisma db seed
fi

# Generate Prisma client
print_step "Generating Prisma client..."
pnpm prisma generate

# Build the project
print_step "Building project..."
pnpm build

# Setup complete
print_step "\n✅ Setup complete!"
echo "\nNext steps:"
echo "1. Review .env configuration"
echo "2. Run 'pnpm dev' to start development servers"
echo "3. Access the app at http://localhost:5173"
echo "\nPentagon Architecture Services:"
echo "- Level 1 (Gateway): Canvas Parser & API Client"
echo "- Level 2 (Transmission): Event Bus & WebSocket Manager"
echo "- Level 3 (Substation): Interaction Engine & State Manager"
echo "- Level 4 (Microgrid): Canvas Store & Cache Layer"
echo "- Level 5 (EndUser): Components & Hooks"

# Set execute permissions on dev script
chmod +x scripts/dev.sh
