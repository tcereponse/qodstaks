#!/bin/bash
# Start all development servers
set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Starting Chat SaaS Development Servers${NC}"
echo -e "${YELLOW}========================================${NC}"

# Function to handle cleanup on exit
cleanup() {
    echo -e "\n${YELLOW}🛑 Stopping all servers...${NC}"
    kill $(jobs -p) 2>/dev/null || true
    echo -e "${GREEN}✅ All servers stopped${NC}"
    exit 0
}

# Trap SIGINT (Ctrl+C) and SIGTERM
trap cleanup SIGINT SIGTERM

# Start Convex dev server in background
echo -e "\n${BLUE}🔧 Starting Convex dev server...${NC}"
npx convex dev &
CONVEX_PID=$!
echo -e "${GREEN}✅ Convex dev server started (PID: $CONVEX_PID)${NC}"

# Wait a moment for Convex to initialize
sleep 2

# Start Next.js widget app on port 3000
echo -e "\n${BLUE}💬 Starting Widget app (port 3000)...${NC}"
cd apps/widget && pnpm dev &
WIDGET_PID=$!
echo -e "${GREEN}✅ Widget app started (PID: $WIDGET_PID)${NC}"

# Start Next.js admin dashboard on port 3001
echo -e "\n${BLUE}📊 Starting Admin Dashboard (port 3001)...${NC}"
cd ../admin-dashboard && pnpm dev &
ADMIN_PID=$!
echo -e "${GREEN}✅ Admin Dashboard started (PID: $ADMIN_PID)${NC}"

# Return to project root
cd ../..

echo -e "\n${GREEN}✅ All servers started successfully!${NC}"
echo -e "${YELLOW}📡 Services running:${NC}"
echo "- Convex Dev Server: http://localhost:3000/_convex/dev"
echo "- Widget App:        http://localhost:3000"
echo "- Admin Dashboard:   http://localhost:3001"
echo -e "\n${YELLOW}👀 Press Ctrl+C to stop all servers${NC}"

# Wait for all background jobs
wait
