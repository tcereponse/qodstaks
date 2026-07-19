# Makefile for v2canvas-app
# Pentagon Architecture 2.0 Development Automation

.PHONY: install dev build test clean db-migrate db-seed db-reset lint format check-env

# Environment check
check-env:
	@if [ ! -f .env ]; then \
		echo "Error: .env file not found. Run 'make setup' first."; \
		exit 1; \
	fi

# Install dependencies
install:
	@echo "📦 Installing dependencies..."
	pnpm install
	@echo "✅ Dependencies installed"

# Setup project (full setup)
setup: install
	@echo "🚀 Setting up v2canvas-app..."
	@if [ -f scripts/setup.sh ]; then \
		bash scripts/setup.sh; \
	else \
		echo "📄 Creating .env file..."; \
		if [ -f .env.example ]; then \
			cp .env.example .env; \
		else \
			echo "# v2canvas Environment" > .env; \
			echo "DATABASE_URL=postgresql://user:password@localhost:5432/v2canvas" >> .env; \
			echo "NODE_ENV=development" >> .env; \
		fi; \
		echo "🔄 Running database migrations..."; \
		pnpm exec prisma generate; \
		pnpm exec prisma migrate dev --name init; \
		echo "✅ Setup complete"; \
	fi

# Start development servers
dev: check-env
	@echo "🚀 Starting development environment..."
	@echo "📊 Pentagon Architecture Levels:"
	@echo "  1. Gateway (UI/API) - http://localhost:3000"
	@echo "  2. Transmission (Events) - WebSocket active"
	@echo "  3. Substation (Business Logic) - Running"
	@echo "  4. Microgrid (Data) - PostgreSQL connected"
	@if [ -f scripts/dev.sh ]; then \
		bash scripts/dev.sh; \
	else \
		pnpm dev; \
	fi

# Build for production
build: check-env
	@echo "🔨 Building for production..."
	pnpm build
	@echo "✅ Build complete. Output in dist/"

# Run tests
test:
	@echo "🧪 Running tests..."
	pnpm test

# Run tests with coverage
test-coverage:
	@echo "📊 Running tests with coverage..."
	pnpm test:coverage

# Lint code
lint:
	@echo "🔍 Linting code..."
	pnpm lint

# Format code
format:
	@echo "🎨 Formatting code..."
	pnpm format

# Database migrations
db-migrate: check-env
