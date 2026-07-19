#!/bin/bash
# v3canvas-web Development Script
# Start all Pentagon Architecture services in parallel

set -e

# Colors for output
BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

print_header() {
    echo -e "\n${BLUE}╔════════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║   v3canvas-web Development Server   ║${NC}"
    echo -e "${BLUE}║   Pentagon Architecture 2.0        ║${NC}"
    echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
}

print_service() {
    echo -e "${GREEN}▶${NC} Starting: $1"
}

print_error() {
    echo -e "${RED}✗${NC} Error: $1"
}

cleanup() {
    echo -e "\n${YELLOW}⚠${NC} Shutting down services..."
    kill $(jobs -p) 2>/dev/null || true
    echo -e "${GREEN}✅${NC} All services stopped"
    exit 0
}

# Trap Ctrl+C for cleanup
trap cleanup SIGINT SIGTERM

print_header

# Check if .env exists
if [ ! -f ".env" ]; then
    print_error ".env file not found. Run setup.sh first."
    exit 1
fi

# Load environment variables
export $(grep -v '^#' .env | xargs)

# Start services in parallel
print_service "Vite Development Server (Level 5: EndUser)"
pnpm dev &
VITE_PID=$!

# Wait a moment for Vite to start
sleep 2

# Start Prisma Studio for database management (optional)
if [ "$VITE_ENABLE_ADMIN_UI" = "true" ]; then
    print_service "Prisma Studio (Database Admin)"
    pnpm prisma studio &
    PRISMA_PID=$!
fi

# Start mock API server if needed (for Level 1: Gateway)
if [ ! -z "$VITE_API_URL" ] && [[ "$VITE_API_URL" == *"localhost"* ]]; then
    print_service "Mock API Server (Level 1: Gateway)"
    # This would typically be a separate service
    echo "    API endpoints available at $VITE_API_URL"
fi

# Display status
echo -e "\n${GREEN}✅ All services starting...${NC}"
echo -e "\n${YELLOW}📊 Service Status:${NC}"
echo "- Frontend:    http://localhost:5173"
echo "- API Gateway: $VITE_API_URL"

if [ "$VITE_ENABLE_ADMIN_UI" = "true" ]; then
    echo "- Prisma Studio: http://localhost:5555"
fi

echo -e "\n${YELLOW}🏗️  Pentagon Architecture Layers:${NC}"
echo "1. Gateway:      Canvas Parser, API Client, Router"
echo "2. Transmission: Event Bus, WebSocket Manager"
if [ "$VITE_ENABLE_REALTIME" = "true" ]; then
    echo "   ↳ Realtime:    Enabled via WebSockets"
fi
echo "3. Substation:   Interaction Engine, State Manager"
echo "4. Microgrid:    Canvas Store, Cache Layer"
echo "5. EndUser:      React Components, Hooks"

echo -e "\n${YELLOW}📝 Logs:${NC} (Press Ctrl+C to stop all services)"
echo -e "${BLUE}════════════════════════════════════════${NC}"

# Wait for all background jobs
wait

# If we get here, something went wrong
print_error "One or more services crashed"
cleanup
