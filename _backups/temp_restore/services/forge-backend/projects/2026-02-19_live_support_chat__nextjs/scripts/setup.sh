#!/bin/bash
# Live Support Chat - Setup Script (Linux/Mac)
set -e

echo "🚀 Setting up Live Support Chat project..."

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version must be 18 or higher. Current: $NODE_VERSION"
    exit 1
fi

# Install pnpm if not present
if ! command -v pnpm &> /dev/null; then
    echo "📦 Installing pnpm..."
    npm install -g pnpm
fi

# Install dependencies
echo "📦 Installing project dependencies..."
pnpm install

# Setup environment
if [ ! -f .env.local ]; then
    echo "⚙️  Creating environment file..."
    cp .env.example .env.local
    echo "⚠️  Please edit .env.local with your configuration:"
    echo "   - NEXT_PUBLIC_CONVEX_DEPLOYMENT (Convex deployment URL)"
    echo "   - CONVEX_DEPLOYMENT_KEY (Convex deployment key)"
    echo "   - OPENAI_API_KEY (for AI features)"
    echo "   - ANTHROPIC_API_KEY (for Claude integration)"
    echo "   - NEXTAUTH_SECRET (for authentication)"
    echo "   - NEXTAUTH_URL (app URL)"
fi

# Initialize Convex
if command -v npx &> /dev/null; then
    echo "🔧 Initializing Convex..."
    npx convex dev --once || echo "⚠️  Convex initialization may require manual setup"
fi

# Generate NextAuth secret if not present
if ! grep -q "NEXTAUTH_SECRET=" .env.local 2>/dev/null; then
    echo "🔐 Generating NextAuth secret..."
    SECRET=$(openssl rand -base64 32)
    echo "NEXTAUTH_SECRET=$SECRET" >> .env.local
fi

# Create necessary directories
mkdir -p public/uploads/audio
mkdir -p logs

# Set permissions
chmod +x scripts/*.sh

# Run type checking
echo "🔍 Running type check..."
pnpm run type-check

# Build project
echo "🏗️  Building project..."
pnpm run build

# Create admin user script
cat > scripts/create-admin.js << 'EOF'
// Script to create initial admin user
console.log('Run this after starting the dev server:');
console.log('1. Visit /api/auth/signin');
console.log('2. Sign in with your preferred provider');
console.log('3. First user will be granted admin privileges');
EOF

echo "✅ Setup complete!"
echo "📋 Next steps:"
echo "   1. Edit .env.local with your API keys"
echo "   2. Run 'pnpm run dev' to start development servers"
echo "   3. Visit http://localhost:3000 to access the admin dashboard"
echo "   4. For widget testing, embed the script tag in a test page"

echo "\n📚 Available commands:"
echo "   pnpm run dev     - Start development servers"
echo "   pnpm run build   - Build for production"
echo "   pnpm run test    - Run tests"
echo "   pnpm run lint    - Run linter"
