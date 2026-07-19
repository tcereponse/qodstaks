#!/bin/bash

# SAAS CONVEX - Development Server Script
set -e

echo "🚀 Starting SAAS CONVEX Development Environment"

# Function to handle cleanup on exit
cleanup() {
    echo "
🛑 Stopping all services..."
    kill $(jobs -p) 2>/dev/null || true
    echo "✅ All services stopped"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Start Next.js development server
echo "🌐 Starting Next.js development server..."
pnpm run dev &
NEXT_PID=$!

# Start Convex development server if convex directory exists
if [ -d "convex" ]; then
    echo "⚡ Starting Convex development server..."
    cd convex
    pnpm run dev &
    CONVEX_PID=$!
    cd ..
fi

# Wait for servers to start
echo "⏳ Waiting for servers to start..."
sleep 3

# Check if servers are running
if ps -p $NEXT_PID > /dev/null; then
    echo "✅ Next.js server running on http://localhost:3000"
else
    echo "❌ Next.js server failed to start"
    cleanup
fi

if [ -n "$CONVEX_PID" ] && ps -p $CONVEX_PID > /dev/null; then
    echo "✅ Convex server running"
fi

echo "
📋 Development servers running:"
echo "   • Admin Dashboard: http://localhost:3000"
echo "   • API: http://localhost:3000/api"
if [ -d "convex" ]; then
    echo "   • Convex Dashboard: http://localhost:3000/_convex"
fi
echo "
🔄 Press Ctrl+C to stop all servers"

# Keep script running
wait
