# SAAS CONVEX - Setup Script for Windows PowerShell

Write-Host "🚀 Setting up SAAS CONVEX Development Environment" -ForegroundColor Green

# Check for required tools
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js is not installed. Please install Node.js 18+ first." -ForegroundColor Red
    exit 1
}

if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
    Write-Host "📦 Installing pnpm..." -ForegroundColor Yellow
    npm install -g pnpm
}

# Install dependencies
Write-Host "📦 Installing project dependencies..." -ForegroundColor Yellow
pnpm install

# Setup environment files
Write-Host "⚙️  Setting up environment configuration..." -ForegroundColor Yellow
if (-not (Test-Path .env.local)) {
    Copy-Item .env.example .env.local
    Write-Host "📝 Created .env.local from template" -ForegroundColor Green
    Write-Host "⚠️  Please edit .env.local with your configuration" -ForegroundColor Yellow
} else {
    Write-Host "📝 .env.local already exists" -ForegroundColor Green
}

# Setup Convex
if (Test-Path convex) {
    Write-Host "🔧 Setting up Convex..." -ForegroundColor Yellow
    Set-Location convex
    pnpm install
    Set-Location ..
}

# Run database migrations
Write-Host "🗄️  Running database migrations..." -ForegroundColor Yellow
pnpm run db:migrate

# Seed database if needed
Write-Host "🌱 Seeding database..." -ForegroundColor Yellow
pnpm run db:seed

# Build project
Write-Host "🔨 Building project..." -ForegroundColor Yellow
pnpm run build

Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host "📋 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Edit .env.local with your API keys and configuration"
Write-Host "   2. Run 'pnpm run dev' to start development servers"
Write-Host "   3. Visit http://localhost:3000 for the admin dashboard"
