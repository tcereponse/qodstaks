#!/bin/bash

# SAAS CONVEX - Setup Script for Linux/Mac
set -e

echo "🚀 Setting up SAAS CONVEX Development Environment"

# Check for required tools
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

if ! command -v pnpm &> /dev/null; then
    echo "📦 Installing pnpm..."
    npm install -g pnpm
fi

# Install dependencies
echo "📦 Installing project dependencies..."
pnpm install

# Setup environment files
echo "⚙️  Setting up environment configuration..."
if [ ! -f .env.local ]; then
    cp .env.example .env.local
    echo "📝 Created .env.local from template"
    echo "⚠️  Please edit .env.local with your configuration"
else
    echo "📝 .env.local already exists"
fi

# Setup Convex
if [ -d "convex" ]; then
    echo "🔧 Setting up Convex..."
    cd convex
    pnpm install
    cd ..
fi

# Run database migrations
echo "🗄️  Running database migrations..."
pnpm run db:migrate

# Seed database if needed
echo "🌱 Seeding database..."
pnpm run db:seed

# Build project
echo "🔨 Building project..."
pnpm run build

echo "✅ Setup complete!"
echo "📋 Next steps:"
echo "   1. Edit .env.local with your API keys and configuration"
echo "   2. Run 'pnpm run dev' to start development servers"
echo "   3. Visit http://localhost:3000 for the admin dashboard"
