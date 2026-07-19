# audit_nuclear_test - Setup Script for Windows PowerShell
# This script sets up the development environment for the Turborepo project

Write-Host "🚀 Setting up audit_nuclear_test project..." -ForegroundColor Green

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

$requiredCommands = @("node", "pnpm", "docker", "docker-compose")
foreach ($cmd in $requiredCommands) {
    if (-not (Test-Command $cmd)) {
        Write-Host "❌ $cmd is not installed. Please install it first." -ForegroundColor Red
        exit 1
    }
}

# Verify Node.js version
$nodeVersion = (node -v).Substring(1).Split('.')[0]
if ([int]$nodeVersion -lt 18) {
    Write-Host "❌ Node.js 18 or higher is required. Current: $(node -v)" -ForegroundColor Red
    exit 1
}

Write-Host "✓ All required tools are installed" -ForegroundColor Green

# Install dependencies
Write-Host "`n📦 Installing dependencies..." -ForegroundColor Yellow
pnpm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Dependencies installed" -ForegroundColor Green

# Setup environment files
Write-Host "`n⚙️  Setting up environment files..." -ForegroundColor Yellow

# Copy example env files if they don't exist
if (-not (Test-Path ".env")) {
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env"
        Write-Host "✓ Created .env from .env.example" -ForegroundColor Green
    } else {
        Write-Host "⚠️  No .env.example found. Creating minimal .env" -ForegroundColor Yellow
        @"
# Environment variables
DATABASE_URL="postgresql://postgres:password@localhost:5432/audit_nuclear"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
"@ | Out-File -FilePath ".env" -Encoding UTF8
    }
}

if (-not (Test-Path "apps/web/.env.local")) {
    if (Test-Path "apps/web/.env.local.example") {
        Copy-Item "apps/web/.env.local.example" "apps/web/.env.local"
        Write-Host "✓ Created apps/web/.env.local" -ForegroundColor Green
    }
}

if (-not (Test-Path "apps/api/.env")) {
    if (Test-Path "apps/api/.env.example") {
        Copy-Item "apps/api/.env.example" "apps/api/.env"
        Write-Host "✓ Created apps/api/.env" -ForegroundColor Green
    }
}

Write-Host "✓ Environment files configured" -ForegroundColor Green

# Start Docker services for database
Write-Host "`n🐳 Starting Docker services..." -ForegroundColor Yellow
try {
    docker-compose up -d
    Write-Host "✓ Docker services started" -ForegroundColor Green
    
    # Wait for PostgreSQL to be ready
    Write-Host "⏳ Waiting for PostgreSQL to be ready..." -ForegroundColor Yellow
    $maxAttempts = 30
    for ($i = 1; $i -le $maxAttempts; $i++) {
        $result = docker-compose exec -T postgres pg_isready -U postgres 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✓ PostgreSQL is ready" -ForegroundColor Green
            break
        }
        if ($i -eq $maxAttempts) {
            Write-Host "❌ PostgreSQL failed to start" -ForegroundColor Red
            docker-compose logs postgres
            exit 1
        }
        Start-Sleep -Seconds 2
    }
} catch {
    Write-Host "❌ Failed to start Docker services" -ForegroundColor Red
    exit 1
}

# Run database migrations
Write-Host "`n🗄️  Running database migrations..." -ForegroundColor Yellow
pnpm db:migrate
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Database migrations failed" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Database migrations completed" -ForegroundColor Green

# Seed database if seed script exists
Write-Host "`n🌱 Seeding database..." -ForegroundColor Yellow
if (Test-Path "scripts/seed.ts" -or (Test-Path "prisma/seed.ts")) {
    pnpm db:seed
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Database seeded" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Database seeding failed or not configured" -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠️  No seed script found, skipping" -ForegroundColor Yellow
}

# Build the project
Write-Host "`n🔨 Building project..." -ForegroundColor Yellow
pnpm build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed" -ForegroundColor Red
    exit 1
}
Write-Host "✓ Project built successfully" -ForegroundColor Green

Write-Host "`n✨ Setup completed successfully!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. Review and update environment variables in .env files"
Write-Host "2. Run 'pnpm dev' to start development servers"
Write-Host "3. Access the web app at http://localhost:3000"
Write-Host "4. Access the API at http://localhost:3001"
Write-Host "`nHappy coding! 🚀" -ForegroundColor Green