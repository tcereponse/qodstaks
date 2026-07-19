# Live Support Chat - Makefile
.PHONY: install dev build test clean lint type-check db-setup help

# Variables
NODE_BIN = ./node_modules/.bin
PNPM = pnpm

help:
	@echo "Live Support Chat - Development Commands"
	@echo ""
	@echo "  install     Install dependencies"
	@echo "  dev         Start all development servers"
	@echo "  build       Build for production"
	@echo "  test        Run tests"
	@echo "  lint        Run linter"
	@echo "  type-check  Run TypeScript type checking"
	@echo "  clean       Clean build artifacts"
	@echo "  db-setup    Setup Convex database"
	@echo "  db-push     Push schema changes to Convex"
	@echo "  db-logs     View Convex logs"
	@echo "  format      Format code with prettier"
	@echo "  audit       Run security audit"
	@echo ""

install:
	@echo "📦 Installing dependencies..."
	$(PNPM) install

# Development

dev:
	@echo "🚀 Starting development servers..."
	@bash scripts/dev.sh

# Build

build:
	@echo "🏗️  Building project..."
	$(PNPM) run build

# Testing

test:
	@echo "🧪 Running tests..."
	$(PNPM) run test

test-watch:
	@echo "🧪 Running tests in watch mode..."
	$(PNPM) run test:watch

# Code Quality

lint:
	@echo "🔍 Running linter..."
	$(PNPM) run lint

lint-fix:
	@echo "🔧 Fixing lint issues..."
	$(PNPM) run lint:fix

type-check:
	@echo "📝 Running TypeScript type check..."
	$(PNPM) run type-check

format:
	@echo "🎨 Formatting code..."
	$(PNPM) run format

# Database (Convex)

db-setup:
	@echo "🗄️  Setting up Convex database..."
	npx convex dev --once

db-push:
	@echo "📤 Pushing schema changes..."
	npx convex deploy

db-logs:
	@echo "📋 Viewing Convex logs..."
	npx convex logs

db-schema:
	@echo "📊 Generating schema documentation..."
	npx convex schema

# Security
audit:
	@echo "🔒 Running security audit..."
	$(PNPM) audit

# Cleanup

clean:
	@echo "🧹 Cleaning build artifacts..."
	rm -rf .next
	rm -rf node_modules
	rm -rf convex/_generated
	rm -rf public/uploads/*
	find . -name "*.log" -delete

# Production

prod-build:
	@echo "🚀 Building for production..."
	npm ci --only=production
	$(PNPM) run build

prod-start:
	@echo "🌐 Starting production server..."
	npm start

# Docker

docker-build:
	@echo "🐳 Building Docker image..."
	docker build -t live-support-chat .

docker-run:
	@echo "🐳 Running Docker container..."
	docker run -p 3000:3000 --env-file .env.local live-support-chat

# Monitoring

logs:
	@echo "📋 Viewing logs..."
	tail -f .next/server/logs.txt

# Health check
health:
	@echo "🏥 Running health checks..."
	curl -f http://localhost:3000/api/health || echo "❌ Next.js not healthy"
	curl -f http://localhost:8181 || echo "❌ Convex not healthy"

# Widget test
test-widget:
	@echo "🧪 Testing widget..."
	@echo "Open test/widget-test.html in your browser"
	@echo "Or visit: http://localhost:3000/test/widget"

# Admin setup
create-admin:
	@echo "👑 Creating admin user..."
	@echo "1. Visit http://localhost:3000/api/auth/signin"
	@echo "2. Sign in with your preferred provider"
	@echo "3. First user will be granted admin privileges"
