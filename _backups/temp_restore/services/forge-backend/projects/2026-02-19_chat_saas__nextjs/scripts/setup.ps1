# Setup script for Windows PowerShell
Write-Host "🚀 Setting up Chat SaaS Project" -ForegroundColor Green
Write-Host "==============================" -ForegroundColor Yellow

# Check for pnpm
if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ pnpm is not installed" -ForegroundColor Red
    Write-Host "Installing pnpm..." -ForegroundColor Yellow
    npm install -g pnpm
    Write-Host "✅ pnpm installed" -ForegroundColor Green
}

# Install dependencies
Write-Host "`n📦 Installing dependencies..." -ForegroundColor Yellow
pnpm install

# Copy environment files
Write-Host "`n📄 Setting up environment variables..." -ForegroundColor Yellow
if (-not (Test-Path .env.local)) {
    Copy-Item .env.example .env.local
    Write-Host "✅ Created .env.local from .env.example" -ForegroundColor Green
    Write-Host "⚠️  Please update .env.local with your actual values" -ForegroundColor Yellow
} else {
    Write-Host "📝 .env.local already exists" -ForegroundColor Yellow
}

# Setup Convex
Write-Host "`n🗄️  Setting up Convex database..." -ForegroundColor Yellow
try {
    npx convex dev --once
    Write-Host "✅ Convex setup complete" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Skipping Convex setup" -ForegroundColor Yellow
}

# Run database migrations if any
Write-Host "`n🔄 Running database migrations..." -ForegroundColor Yellow
# Add your migration commands here when you have a database
# Example: pnpm run db:migrate

# Seed database
Write-Host "`n🌱 Seeding database..." -ForegroundColor Yellow
# Add your seed commands here
# Example: pnpm run db:seed

Write-Host "`n✅ Setup complete!" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Update .env.local with your API keys"
Write-Host "2. Run 'pnpm dev' to start development servers"
Write-Host "3. Visit http://localhost:3000 for widget"
Write-Host "4. Visit http://localhost:3001 for admin dashboard"
