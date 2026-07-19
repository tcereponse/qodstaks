#!/bin/bash
# Development script for devgame project
set -e

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Starting devgame development servers...${NC}"

# Function to handle cleanup on exit
cleanup() {
    echo -e "\n${BLUE}🛑 Stopping all servers...${NC}"
    kill $(jobs -p) 2>/dev/null || true
    exit 0
}

# Trap SIGINT (Ctrl+C) and SIGTERM
trap cleanup SIGINT SIGTERM

# Start services in background
echo -e "${BLUE}🌐 Starting frontend on http://localhost:3000${NC}"
cd frontend && pnpm run dev &

sleep 2

echo -e "${BLUE}⚙️  Starting admin UI on http://localhost:3001${NC}"
cd ../admin-ui && pnpm run dev &

sleep 2

echo -e "${BLUE}🔧 Starting backend API on http://localhost:3002${NC}"
cd ../backend && pnpm run dev &

# Wait for all background jobs
wait

# If we get here, something went wrong
cleanup