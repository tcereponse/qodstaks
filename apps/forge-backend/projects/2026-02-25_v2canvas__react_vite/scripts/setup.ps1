# Setup script for v2canvas-app - Windows PowerShell

Write-Host "🚀 Setting up v2canvas-app..." -ForegroundColor Green

# Check for required tools
function Test-Command {
    param([string]$Command)
    try {
        Get-Command $Command -ErrorAction Stop | Out-Null
        return $true
    } catch {
        return $false
    }
}

# Check Node.js
if (-not (Test-Command "node")) {
    Write-Host "❌ Node.js is not installed. Please install Node.js 18+ first." -ForegroundColor Red
    exit 1
}

# Check pnpm
if (-not (Test-Command "pnpm")) {
    Write-Host "❌ pnpm is not installed. Installing pnpm..." -ForegroundColor Yellow
    npm install -g pnpm
}

# Verify Node version
$nodeVersion = (node -v).Substring(1).Split('.')[0]
if ([int]$nodeVersion -lt 18) {
    Write-Host "❌ Node.js 18 or higher is required. Current: $(node -v)" -ForegroundColor Red
    exit 1
}

Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
pnpm install

# Copy environment files
if (-not (Test-Path ".env")) {
    Write-Host "📄 Creating .env file from template..." -ForegroundColor Yellow
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env"
        Write-Host "✅ .env file created. Please update with your values." -ForegroundColor Green
    } else {
        Write-Host "⚠️  No .env.example found. Creating basic .env..." -ForegroundColor Yellow
        @"
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/v2canvas"

# App
NODE_ENV=development
PORT=3000

# NextUI Theme
NEXT_PUBLIC_THEME=light

# API
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Canvas
NEXT_PUBLIC_CANVAS_API_URL=http://localhost:3000/api/canvas
"@ | Out-File -FilePath ".env" -Encoding UTF8
    }
}

# Setup database with Docker if available
if (Test-Command "docker") {
    if (Test-Path "docker-compose.yml") {
        Write-Host "🐳 Starting database with Docker..." -ForegroundColor Yellow
        docker-compose up -d postgres
        Start-Sleep -Seconds 5
    }
}

# Run Prisma migrations
Write-Host "🔄 Running database migrations..." -ForegroundColor Yellow
if (Test-Command "npx") {
    npx prisma generate
    npx prisma migrate dev --name init
} else {
    pnpm exec prisma generate
    pnpm exec prisma migrate dev --name init
}

# Seed database if seed file exists
$seedFiles = @("prisma/seed.ts", "prisma/seed.js")
$seedExists = $false
foreach ($file in $seedFiles) {
    if (Test-Path $file) {
        $seedExists = $true
        break
    }
}

if ($seedExists) {
    Write-Host "🌱 Seeding database..." -ForegroundColor Yellow
    if (Test-Command "npx") {
        npx prisma db seed
    } else {
        pnpm exec prisma db seed
    }
}

# Create necessary directories
New-Item -ItemType Directory -Force -Path "logs" | Out-Null
New-Item -ItemType Directory -Force -Path "tmp" | Out-Null

# Set up git hooks if husky is installed
if (Test-Path "package.json") {
    $packageContent = Get-Content "package.json" -Raw | ConvertFrom-Json
    if ($packageContent.devDependencies.psObject.Properties.Name -contains "husky" -or 
        $packageContent.dependencies.psObject.Properties.Name -contains "husky") {
        Write-Host "🔧 Setting up git hooks..." -ForegroundColor Yellow
        pnpm prepare
    }
}

Write-Host "✅ Setup completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Review and update .env file with your configuration"
Write-Host "2. Run 'pnpm dev' to start the development server"
Write-Host "3. Visit http://localhost:3000"

# Display project structure
Write-Host ""
Write-Host "📁 Project Structure:" -ForegroundColor Yellow
Write-Host "src/gateway/     - UI/API Layer (Canvas parser, API client, Router)"
Write-Host "src/transmission/ - Events & WebSockets (Event bus, Push notifications)"
Write-Host "src/substation/  - Business Logic (Canvas engine, Interaction logic)"
Write-Host "src/microgrid/   - Data & Persistence (Store, Cache)"
Write-Host "src/atoms/       - Atomic Components (Design system)"