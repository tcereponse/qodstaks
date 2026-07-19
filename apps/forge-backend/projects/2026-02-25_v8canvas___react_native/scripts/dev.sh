#!/bin/bash
# v8canvas_ Development Startup Script
# DevOps Engineer: Multi-service Development Environment

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Trap Ctrl+C to clean up background processes
cleanup() {
    echo -e "\n${YELLOW}Shutting down development servers...${NC}"
    kill $(jobs -p) 2>/dev/null || true
    echo -e "${GREEN}All servers stopped${NC}"
    exit 0
}

trap cleanup INT TERM

# Function to start a service
start_service() {
    local name=$1
    local command=$2
    local color=$3
    
    echo -e "${color}Starting ${name}...${NC}"
    
    # Run command in background and capture PID
    eval "$command" &
    local pid=$!
    
    # Wait a bit for service to start
    sleep 2
    
    # Check if process is still running
    if kill -0 $pid 2>/dev/null; then
        echo -e "${color}✓ ${name} started (PID: $pid)${NC}"
        echo $pid >> /tmp/v8canvas_pids.txt
    else
        echo -e "${RED}✗ Failed to start ${name}${NC}"
        exit 1
