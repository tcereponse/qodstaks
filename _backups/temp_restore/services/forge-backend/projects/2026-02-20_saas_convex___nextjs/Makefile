# SAAS CONVEX - Makefile for common tasks

.PHONY: install dev build test clean db-migrate db-seed setup

# Install dependencies
install:
	@echo "📦 Installing dependencies..."
	pnpm install
	if [ -d "convex" ]; then \
		cd convex && pnpm install; \
	fi

# Setup development environment
setup: install
	@echo "⚙️  Setting up environment..."
	if [ ! -f .env.local ]; then \
		cp .env.example .env.local; \
		echo "📝 Created .env.local from template"; \
	fi
	@echo "✅ Setup complete. Please edit .env.local with your configuration"

# Start development servers
dev:
	@echo "🚀 Starting development servers..."
	./scripts/dev.sh

# Build project
build:
	@echo "🔨 Building project..."
	pnpm run build
	if [ -d "convex" ]; then \
		cd convex && pnpm run build; \
	fi

# Run tests
test:
	@echo "🧪 Running tests..."
	pnpm run test
	if [ -d "convex" ]; then \
		cd convex && pnpm run test; \
	fi

# Clean build artifacts
clean:
	@echo "🧹 Cleaning build artifacts..."
	rm -rf .next
	rm -rf node_modules
	if [ -d "convex" ]; then \
		cd convex && rm -rf node_modules; \
	fi
	@echo "✅ Clean complete"

# Database migrations
db-migrate:
	@echo "🗄️  Running database migrations..."
	pnpm run db:migrate

# Database seeding
db-seed:
	@echo "🌱 Seeding database..."
	pnpm run db:seed

# Help command
help:
	@echo "SAAS CONVEX Development Commands:"
	@echo "  make install    - Install all dependencies"
	@echo "  make setup      - Setup development environment"
	@echo "  make dev        - Start development servers"
	@echo "  make build      - Build project for production"
	@echo "  make test       - Run tests"
	@echo "  make clean      - Clean build artifacts"
	@echo "  make db-migrate - Run database migrations"
	@echo "  make db-seed    - Seed database with initial data"
	@echo "  make help       - Show this help message"
