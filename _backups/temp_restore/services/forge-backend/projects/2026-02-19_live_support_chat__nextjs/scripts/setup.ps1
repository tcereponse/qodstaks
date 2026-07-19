# Live Support Chat - Setup Script (Windows PowerShell)
Write-Host "🚀 Setting up Live Support Chat project..." -ForegroundColor Green

# Check for Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js is not installed. Please install Node.js 18+ first." -ForegroundColor Red
    exit 1
}

# Check Node version
$nodeVersion = (node -v).Substring(1).Split('.')[0]
if ([int]$nodeVersion -lt 18) {
    Write-Host "❌ Node.js version must be 18 or higher. Current: $nodeVersion" -ForegroundColor Red
    exit 1
}

# Install pnpm if not present
if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
    Write-Host "📦 Installing pnpm..." -ForegroundColor Yellow
    npm install -g pnpm
}

# Install dependencies
Write-Host "📦 Installing project dependencies..." -ForegroundColor Yellow
pnpm install

# Setup environment
if (-not (Test-Path .env.local)) {
    Write-Host "⚙️  Creating environment file..." -ForegroundColor Yellow
    Copy-Item .env.example .env.local -ErrorAction SilentlyContinue
    Write-Host "⚠️  Please edit .env.local with your configuration:" -ForegroundColor Yellow
    Write-Host "   - NEXT_PUBLIC_CONVEX_DEPLOYMENT (Convex deployment URL)"
    Write-Host "   - CONVEX_DEPLOYMENT_KEY (Convex deployment key)"
    Write-Host "   - OPENAI_API_KEY (for AI features)"
    Write-Host "   - ANTHROPIC_API_KEY (for Claude integration)"
    Write-Host "   - NEXTAUTH_SECRET (for authentication)"
    Write-Host "   - NEXTAUTH_URL (app URL)"
}

# Initialize Convex
if (Get-Command npx -ErrorAction SilentlyContinue) {
    Write-Host "🔧 Initializing Convex..." -ForegroundColor Yellow
    npx convex dev --once
}

# Generate NextAuth secret if not present
if (-not (Select-String -Path .env.local -Pattern "NEXTAUTH_SECRET=" -Quiet)) {
    Write-Host "🔐 Generating NextAuth secret..." -ForegroundColor Yellow
    $secret = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((New-Guid).Guid + (New-Guid).Guid))
    Add-Content -Path .env.local -Value "NEXTAUTH_SECRET=$secret"
}

# Create necessary directories
New-Item -ItemType Directory -Force -Path public/uploads/audio | Out-Null
New-Item -ItemType Directory -Force -Path logs | Out-Null

# Run type checking
Write-Host "🔍 Running type check..." -ForegroundColor Yellow
pnpm run type-check

# Build project
Write-Host "🏗️  Building project..." -ForegroundColor Yellow
pnpm run build

# Create admin user script
@'
// Script to create initial admin user
console.log('Run this after starting the dev server:');
console.log('1. Visit /api/auth/signin');
console.log('2. Sign in with your preferred provider');
console.log('3. First user will be granted admin privileges');
'@ | Out-File -FilePath scripts/create-admin.js -Encoding UTF8

Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host "📋 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Edit .env.local with your API keys"
Write-Host "   2. Run 'pnpm run dev' to start development servers"
Write-Host "   3. Visit http://localhost:3000 to access the admin dashboard"
Write-Host "   4. For widget testing, embed the script tag in a test page"

Write-Host "`n📚 Available commands:" -ForegroundColor Cyan
Write-Host "   pnpm run dev     - Start development servers"
Write-Host "   pnpm run build   - Build for production"
Write-Host "   pnpm run test    - Run tests"
Write-Host "   pnpm run lint    - Run linter"
