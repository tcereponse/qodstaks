#!/bin/bash
# Development script for v2canvas-app

set -e  # Exit on error

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to handle cleanup on exit
cleanup() {
    echo -e "\n${YELLOW}🛑 Stopping all services...${NC}"
    kill $(jobs -p) 2>/dev/null || true
    echo -e "${GREEN}✅ All services stopped.${NC}"
    exit 0
}

# Trap SIGINT (Ctrl+C) and SIGTERM
trap cleanup SIGINT SIGTERM

echo -e "${BLUE}🚀 Starting v2canvas-app development environment...${NC}"
echo -e "${YELLOW}📊 Pentagon Architecture 2.0${NC}"
echo -e "${YELLOW}├── Level 1: Gateway (UI/API Layer)${NC}"
echo -e "${YELLOW}├── Level 2: Transmission (Events/Sockets)${NC}"
echo -e "${YELLOW}├── Level 3: Substation (Business Logic)${NC}"
echo -e "${YELLOW}└── Level 4: Microgrid (Data/Persistence)${NC}"
echo ""

# Check if database is running
if command -v docker &> /dev/null && [ -f "docker-compose.yml" ]; then
    echo -e "${YELLOW}🐳 Checking database status...${NC}"
    if ! docker-compose ps postgres | grep -q "Up"; then
        echo -e "${YELLOW}Starting PostgreSQL container...${NC}"
        docker-compose up -d postgres
        sleep 3
    fi
fi

# Start Vite development server with React
echo -e "${GREEN}⚡ Starting Vite development server...${NC}"
pnpm dev &
VITE_PID=$!

# Start Prisma Studio for database management (optional)
if command -v npx &> /dev/null; then
    echo -e "${GREEN}📊 Starting Prisma Studio (optional)...${NC}"
    npx prisma studio &
    PRISMA_PID=$!
fi

# Start mock API server if exists
if [ -f "scripts/mock-api.js" ] || [ -f "src/mocks/server.js" ]; then
    echo -e "${GREEN}🔄 Starting mock API server...${NC}"
    pnpm mock-api &
    MOCK_API_PID=$!
fi

# Display URLs
sleep 2  # Wait for servers to start

echo -e "\n${BLUE}🌐 Development servers running:${NC}"
echo -e "${GREEN}• Frontend:${NC} http://localhost:3000"
echo -e "${GREEN}• Prisma Studio:${NC} http://localhost:5555"
if [ -n "$MOCK_API_PID" ]; then
    echo -e "${GREEN}• Mock API:${NC} http://localhost:3001"
fi
echo -e "\n${YELLOW}📈 Monitoring:${NC}"
echo "• Vite HMR: Active with fast refresh"
if [ -f "src/transmission/websocket/" ]; then
    echo "• WebSocket: ws://localhost:3000/ws"
fi
echo "• Event Bus: Global event system active"

echo -e "\n${YELLOW}🎯 Available endpoints:${NC}"
echo "• /api/canvas - Canvas parsing and rendering"
echo "• /api/notifications - Push notification system"
echo "• /api/interactions - Interaction binding execution"
echo "• /admin - Admin dashboard"

echo -e "\n${YELLOW}🔧 Press Ctrl+C to stop all services${NC}"

# Wait for all background jobs
wait

# If we get here, something went wrong
cleanup