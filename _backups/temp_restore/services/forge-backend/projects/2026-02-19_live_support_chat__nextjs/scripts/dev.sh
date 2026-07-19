#!/bin/bash
# Live Support Chat - Development Script
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to handle cleanup
cleanup() {
    echo -e "\n${YELLOW}🛑 Stopping all services...${NC}"
    kill $(jobs -p) 2>/dev/null || true
    echo -e "${GREEN}✅ All services stopped${NC}"
    exit 0
}

# Trap SIGINT (Ctrl+C) and SIGTERM
trap cleanup SIGINT SIGTERM

echo -e "${GREEN}🚀 Starting Live Support Chat development servers...${NC}"

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo -e "${RED}❌ .env.local not found. Run setup.sh first.${NC}"
    exit 1
fi

# Load environment variables
export $(grep -v '^#' .env.local | xargs)

# Start Next.js dev server in background
echo -e "${YELLOW}🌐 Starting Next.js dev server...${NC}"
pnpm run dev &
NEXT_PID=$!

# Wait for Next.js to be ready
sleep 3

# Start Convex dev server in background
echo -e "${YELLOW}⚡ Starting Convex dev server...${NC}"
npx convex dev &
CONVEX_PID=$!

# Start Convex dashboard in background (optional)
echo -e "${YELLOW}📊 Starting Convex dashboard...${NC}"
npx convex dashboard &
DASHBOARD_PID=$!

echo -e "${GREEN}✅ All services started!${NC}"
echo -e "\n${YELLOW}📡 Services running:${NC}"
echo "   Next.js Admin Dashboard: http://localhost:3000"
echo "   Convex Dashboard:        http://localhost:6789"
echo "   Convex API:              http://localhost:8181"
echo "\n${YELLOW}🎯 Widget Testing:${NC}"
echo "   Embed this script in a test page:"
echo "   <script src='http://localhost:3000/widget.js'></script>"
echo "\n${YELLOW}📝 Logs:${NC}"
echo "   Next.js logs:    tail -f .next/server/logs.txt"
echo "   Convex logs:     npx convex logs"
echo "\n${YELLOW}🛑 Press Ctrl+C to stop all services${NC}"

# Monitor processes and restart if they die
while true; do
    if ! kill -0 $NEXT_PID 2>/dev/null; then
        echo -e "${RED}❌ Next.js server died, restarting...${NC}"
        pnpm run dev &
        NEXT_PID=$!
    fi
    
    if ! kill -0 $CONVEX_PID 2>/dev/null; then
        echo -e "${RED}❌ Convex server died, restarting...${NC}"
        npx convex dev &
        CONVEX_PID=$!
    fi
    
    sleep 5
    
    # Check if any services are still running
    if ! kill -0 $NEXT_PID 2>/dev/null && ! kill -0 $CONVEX_PID 2>/dev/null; then
        echo -e "${RED}❌ All services have stopped unexpectedly${NC}"
        exit 1
    fi

done

# Wait for all background jobs
wait
