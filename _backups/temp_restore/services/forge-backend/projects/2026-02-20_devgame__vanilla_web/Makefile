# Makefile for devgame project
.PHONY: install dev build test clean db-migrate db-seed docker-up docker-down

# Variables
FRONTEND_PORT ?= 3000
ADMIN_PORT ?= 3001
BACKEND_PORT ?= 3002

# Install all dependencies
install:
	@echo "📦 Installing dependencies..."
	cd frontend && pnpm install
	cd ../admin-ui && pnpm install
	cd ../backend && pnpm install

# Start development servers
dev:
	@echo "🚀 Starting development servers..."
	@echo "🌐 Frontend: http://localhost:$(FRONTEND_PORT)"
	@echo "⚙️  Admin UI: http://localhost:$(ADMIN_PORT)"
	@echo "🔧 Backend: http://localhost:$(BACKEND_PORT)"
	./scripts/dev.sh

# Build all applications
build:
	@echo "🔨 Building all applications..."
	cd frontend && pnpm run build
	cd ../admin-ui && pnpm run build
	cd ../backend && pnpm run build

# Run tests
test:
	@echo "🧪 Running tests..."
	cd frontend && pnpm test
	cd ../admin-ui && pnpm test
	cd ../backend && pnpm test

# Clean build artifacts
clean:
	@echo "🧹 Cleaning build artifacts..."
	rm -rf frontend/dist
	rm -rf admin-ui/dist
	rm -rf backend/dist
	rm -rf node_modules
	rm -rf frontend/node_modules
	rm -rf admin-ui/node_modules
	rm -rf backend/node_modules

# Database migrations
db-migrate:
	@echo "🔄 Running database migrations..."
	cd backend && pnpm prisma migrate dev

# Database seed
db-seed:
	@echo "🌱 Seeding database..."
	cd backend && pnpm tsx prisma/seed.ts

# Start Docker services
docker-up:
	@echo "🐳 Starting Docker services..."
	docker-compose up -d

# Stop Docker services
docker-down:
	@echo "🐳 Stopping Docker services..."
	docker-compose down

# Setup project (install + db + build)
setup: install db-migrate db-seed build
	@echo "✅ Setup complete!"

# Help
docker-help:
	@echo "Available commands:"
	@echo "  make install      - Install all dependencies"
	@echo "  make dev         - Start all development servers"
	@echo "  make build       - Build all applications"
	@echo "  make test        - Run all tests"
	@echo "  make clean       - Clean build artifacts"
	@echo "  make db-migrate  - Run database migrations"
	@echo "  make db-seed     - Seed database"
	@echo "  make docker-up   - Start Docker services"
	@echo "  make docker-down - Stop Docker services"
	@echo "  make setup       - Complete project setup"

# Default target
.DEFAULT_GOAL := docker-help