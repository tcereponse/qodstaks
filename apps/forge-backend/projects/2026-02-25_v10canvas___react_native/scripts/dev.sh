#!/bin/bash
# v9canvas_ Development Startup Script
# DevOps Engineer: Multi-service Development Environment

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Trap to kill all background processes on exit
trap 'kill $(jobs -p) 2>/dev/null' EXIT

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN} v9canvas_ Development Environment ${NC}"
echo -e "${GREEN}========================================${NC}"
echo -e "${BLUE}Pentagon Architecture 2.0${NC}"
echo -e "${BLUE}Standard Nuclear 2.0${NC}"

# Check if services are already running
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo -e "${YELLOW}Port $1 is already in use${NC}"
        return 1
    fi
    return 0
}

# Required ports
PORTS=(3000 3001 4000 4001 5432 6379)
for port in "${PORTS[@]}"; do
    check_port $port
    if [ $? -eq 1 ]; then
        echo -e "${RED}Please stop services using port $port and try again${NC}"
        exit 1
    fi

done

# Start services in background
start_service() {
    local name=$1
    local cmd=$2
    local color=$3
    
    echo -e "${color}Starting $name...${NC}"
    eval "$cmd" &
    local pid=$!
    echo -e "${color}$name started (PID: $pid)${NC}"
    echo $pid
}

# Array to store PIDs
PIDS=()

# Level 1: Central Controller (API Gateway)
echo -e "\n${GREEN}[Level 1] Central Controller${NC}"
if [ -d "packages/api" ]; then
    cd "packages/api"
    API_PID=$(start_service "API Gateway" "pnpm dev" "$GREEN")
    PIDS+=($API_PID)
    cd - > /dev/null
else
    echo -e "${YELLOW}API Gateway not found, skipping...${NC}"
fi

# Level 2: Transmission Network (WebSocket Manager)
if [ -d "packages/ws" ]; then
    cd "packages/ws"
    WS_PID=$(start_service "WebSocket Manager" "pnpm dev" "$BLUE")
    PIDS+=($WS_PID)
    cd - > /dev/null
fi

# Web App (React)
echo -e "\n${GREEN}[App] Web Interface${NC}"
if [ -d "web" ]; then
    cd "web"
    WEB_PID=$(start_service "Web App" "pnpm dev" "$GREEN")
    PIDS+=($WEB_PID)
    cd - > /dev/null
fi

# Admin Panel
echo -e "\n${GREEN}[App] Admin Panel${NC}"
if [ -d "admin" ]; then
    cd "admin"
    ADMIN_PID=$(start_service "Admin Panel" "pnpm dev" "$YELLOW")
    PIDS+=($ADMIN_PID)
    cd - > /dev/null
fi

# Mobile Development Server
echo -e "\n${GREEN}[App] Mobile Development${NC}"
if [ -d "mobile" ]; then
    cd "mobile"
    MOBILE_PID=$(start_service "Expo