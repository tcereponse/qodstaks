#!/bin/bash

# audit_nuclear_test - Development Script
# Starts all development servers in parallel

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Starting audit_nuclear_test development servers...${NC}"
echo -e "${YELLOW}📡 Web: http://localhost:3000${NC}"
echo -e "${YELLOW}🔌 API: http://localhost:3001${NC}"
echo -e "${YELLOW}📊 Prisma Studio: http://localhost:5555${NC}"
echo -e ""

# Function to handle cleanup on exit
cleanup() {
    echo -e "\n${YELLOW}🛑 Stopping all services...${NC}"
    kill $(jobs -p) 2>/dev/null || true
    echo -e "${GREEN}✅ All services stopped${NC}"
    exit 0
}

# Trap SIGINT (Ctrl+C) and SIGTERM
trap cleanup SIGINT SIGTERM

# Start services in background
start_service() {
    local name=$1
    local command=$2
    local color=$3
    
    echo -e "${color}▶️  Starting $name...${NC}"
    $command 2>&1 | \
        while IFS= read -r line; do
            echo -e "${color}[$name]${NC} $line"
        done &
    
    # Store PID
    pids+=($!)
}

# Array to store PIDs
declare -a pids

# Start Docker services if not running
if ! docker-compose ps | grep -q "Up"; then
    echo -e "${YELLOW}🐳 Starting Docker services...${NC}"
    docker-compose up -d
    
    # Wait for PostgreSQL
    echo -e "${YELLOW}⏳ Waiting for PostgreSQL...${NC}"
    for i in {1..30}; do
        if docker-compose exec -T postgres pg_isready -U postgres > /dev/null 2>&1; then
            echo -e "${GREEN}✓ PostgreSQL ready${NC}"
            break
        fi
        sleep 2
    done
fi

# Start services
start_service "Web" "pnpm --filter web dev" "${BLUE}"
sleep 2  # Small delay to ensure web starts first

start_service "API" "pnpm --filter api dev" "${GREEN}"

# Start Prisma Studio in development mode
start_service "Prisma Studio" "pnpm prisma studio" "${YELLOW}"

# Wait for services to be ready
echo -e "\n${YELLOW}⏳ Waiting for services to be ready...${NC}"

# Check web server
for i in {1..30}; do
    if curl -s http://localhost:3000 > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Web server ready${NC}"
        break
    fi
    if [ $i -eq 30 ]; then
        echo -e "${RED}❌ Web server failed to start${NC}"
        cleanup
    fi
    sleep 2
done

# Check API server
for i in {1..30}; do
    if curl -s http://localhost:3001/health > /dev/null 2>&1; then
        echo -e "${GREEN}✓ API server ready${NC}"
        break
    fi
    if [ $i -eq 30 ]; then
        echo -e "${RED}❌ API server failed to start${NC}"
        cleanup
    fi
    sleep 2
done

echo -e "\n${GREEN}✅ All services are running!${NC}"
echo -e "\n${BLUE}🌐 Web Interface:${NC} http://localhost:3000"
echo -e "${GREEN}🔌 API Endpoint:${NC} http://localhost:3001"
echo -e "${YELLOW}📊 Prisma Studio:${NC} http://localhost:5555"
echo -e "