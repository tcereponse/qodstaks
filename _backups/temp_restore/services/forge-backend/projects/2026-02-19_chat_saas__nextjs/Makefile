# Makefile for Chat SaaS Project

# Variables
PNPM := pnpm
NPM := npm
NPX := npx

# Default target
.PHONY: help
help:
	@echo "Chat SaaS Project Management"
	@echo ""
	@echo "Available targets:"
	@echo "  install     - Install dependencies"
	@echo "  dev         - Start all development servers"
	@echo "  build       - Build all applications"
	@echo "  test        - Run tests"
	@echo "  clean       - Clean build artifacts"
	@echo "  db-migrate  - Run database migrations"
	@echo "  db-seed     - Seed database"
	@echo "  lint        - Run linting"
	@echo "  format      - Format code"
	@echo "  setup       - Full project setup"

# Install dependencies
.PHONY: install
install:
	@echo "📦 Installing dependencies..."
	$(PNPM) install
	@echo "✅ Dependencies installed"

# Start development servers
.PHONY: dev
dev:
	@echo "🚀 Starting development servers..."
	@bash scripts/dev.sh

# Build all applications
.PHONY: build
build:
	@echo "🔨 Building applications..."
	@echo "Building Widget app..."
	cd apps/widget && $(PNPM) build
	@echo "Building Admin Dashboard..."
	cd apps/admin-dashboard && $(PNPM) build
	@echo "✅ Build complete"

# Run tests
.PHONY: test
test:
	@echo "🧪 Running tests..."
	@echo "Running Widget tests..."
	cd apps/widget && $(PNPM) test
	@echo "Running Admin Dashboard tests..."
	cd apps/admin-dashboard && $(PNPM) test
	@echo "✅ Tests complete"

# Clean build artifacts
.PHONY: clean
clean:
	@echo "🧹 Cleaning build artifacts..."
	rm -rf apps/widget/.next
	rm -rf apps/admin-dashboard/.next
	rm -rf node_modules
	rm -rf apps/widget/node_modules
	rm -rf apps/admin-dashboard/node_modules
	@echo "✅ Clean complete"

# Database migrations
.PHONY: db-migrate
db-migrate:
	@echo "🔄 Running database migrations..."
	# Add your migration commands here
	# Example: $(PNPM) run db:migrate
	@echo "⚠️  No migrations configured yet"

# Seed database
.PHONY: db-seed
db-seed:
	@echo "🌱 Seeding database..."
	# Add your seed commands here
	# Example: $(PNPM) run db:seed
	@echo "⚠️  No seed data configured yet"

# Lint code
.PHONY: lint
lint:
	@echo "🔍 Linting code..."
	cd apps/widget && $(PNPM) lint
	cd apps/admin-dashboard && $(PNPM) lint
	@echo "✅ Lint complete"

# Format code
.PHONY: format
format:
	@echo "🎨 Formatting code..."
	cd apps/widget && $(PNPM) format
	cd apps/admin-dashboard && $(PNPM) format
	@echo "✅ Format complete"

# Full project setup
.PHONY: setup
setup:
	@echo "⚙️  Running full project setup..."
	$(MAKE) install
	@echo "📄 Setting up environment..."
	if [ ! -f .env.local ]; then \
		cp .env.example .env.local; \
		echo "✅ Created .env.local"; \
		echo "⚠️  Please update .env.local with your actual values"; \
	else \
		echo "📝 .env.local already exists"; \
	fi
	@echo "🗄️  Setting up Convex..."
	$(NPX) convex dev --once
	@echo "✅ Setup complete!"
	@echo ""
	@echo "Next steps:"
	@echo "1. Update .env.local with your API keys"
	@echo "2. Run 'make dev' to start development"
	@echo "3. Visit http://localhost:3000 for widget"
	@echo "4. Visit http://localhost:3001 for admin dashboard"
