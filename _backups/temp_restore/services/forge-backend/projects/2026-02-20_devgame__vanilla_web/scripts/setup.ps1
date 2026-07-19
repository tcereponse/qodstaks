# Setup script for devgame project - Windows PowerShell
Write-Host "🚀 Setting up devgame project..." -ForegroundColor Green

# Check for pnpm
if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
    Write-Host "pnpm not found. Installing pnpm..." -ForegroundColor Yellow
    npm install -g pnpm
}

# Install dependencies for all apps
Write-Host "📦 Installing dependencies..." -ForegroundColor Green
Set-Location frontend
pnpm install
Set-Location ../admin-ui
pnpm install
Set-Location ../

# Copy environment files if they don't exist
Write-Host "📄 Setting up environment files..." -ForegroundColor Green
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
    Write-Host "⚠️  Please update .env file with your configuration" -ForegroundColor Yellow
}

if (-not (Test-Path frontend/.env)) {
    Copy-Item frontend/.env.example frontend/.env
}

if (-not (Test-Path admin-ui/.env)) {
    Copy-Item admin-ui/.env.example admin-ui/.env
}

# Setup database
Write-Host "🗄️  Setting up database..." -ForegroundColor Green
if (Get-Command docker -ErrorAction SilentlyContinue) {
    Write-Host "Starting PostgreSQL with Docker..." -ForegroundColor Yellow
    docker-compose up -d db
    Start-Sleep -Seconds 5
}

# Run Prisma migrations
Write-Host "🔄 Running database migrations..." -ForegroundColor Green
Set-Location backend
pnpm prisma migrate dev --name init
Set-Location ../

# Seed database if seed file exists
Write-Host "🌱 Seeding database..." -ForegroundColor Green
if (Test-Path "backend/prisma/seed.ts") {
    Set-Location backend
    pnpm tsx prisma/seed.ts
    Set-Location ../
}

# Build frontend assets
Write-Host "🔨 Building frontend assets..." -ForegroundColor Green
Set-Location frontend
pnpm run build
Set-Location ../

# Build admin UI
Write-Host "🔨 Building admin UI..." -ForegroundColor Green
Set-Location admin-ui
pnpm run build
Set-Location ../

Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Update .env files with your API keys and configuration"
Write-Host "2. Run 'make dev' or './scripts/dev.sh' to start development servers"
Write-Host "3. Visit http://localhost:3000 for frontend"
Write-Host "4. Visit http://localhost:3001 for admin UI"