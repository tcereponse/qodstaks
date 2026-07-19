# v3canvas-web Project Setup Script (Windows PowerShell)
# DevOps Automation - Standard Nuclear 2.0 Architecture

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "v3canvas-web Project Setup" -ForegroundColor Cyan
Write-Host "Pentagon Architecture 2.0" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Function for colored output
function Write-Step {
    param([string]$Message)
    Write-Host "▶ " -NoNewline -ForegroundColor Green
    Write-Host $Message
}

function Write-Warning {
    param([string]$Message)
    Write-Host "⚠ " -NoNewline -ForegroundColor Yellow
    Write-Host $Message
}

function Write-Error {
    param([string]$Message)
    Write-Host "✗ " -NoNewline -ForegroundColor Red
    Write-Host $Message
}

# Check prerequisites
Write-Step "Checking prerequisites..."

# Check Node.js
$nodeCheck = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCheck) {
    Write-Error "Node.js is not installed. Please install Node.js 18+"
    exit 1
}

$nodeVersion = (node -v).Substring(1).Split('.')[0]
if ([int]$nodeVersion -lt 18) {
    Write-Error "Node.js version must be 18 or higher. Current: $(node -v)"
    exit 1
}

# Check pnpm
$pnpmCheck = Get-Command pnpm -ErrorAction SilentlyContinue
if (-not $pnpmCheck) {
    Write-Step "Installing pnpm..."
    npm install -g pnpm
}

# Check Docker
$dockerCheck = Get-Command docker -ErrorAction SilentlyContinue
if (-not $dockerCheck) {
    Write-Warning "Docker not found. Database operations will require manual setup."
}

# Install dependencies
Write-Step "Installing project dependencies..."
pnpm install

# Environment setup
Write-Step "Setting up environment..."

if (-not (Test-Path ".env")) {
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env"
        Write-Step "Created .env from .env.example"
        Write-Warning "Please update .env with your configuration"
    } else {
        Write-Warning "No .env.example found. Creating minimal .env file"
        @"
# v3canvas-web Environment Configuration
# Pentagon Architecture 2.0

# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/v3canvas"

# Application
NODE_ENV="development"
VITE_APP_NAME="v3canvas-web"
VITE_API_URL="http://localhost:3000/api"

# Feature Flags
VITE_ENABLE_REALTIME="true"
VITE_ENABLE_STRIPE="false"
VITE_ENABLE_ADMIN_UI="true"

# Security
VITE_JWT_SECRET="your-jwt-secret-key-change-in-production"
"@ | Out-File -FilePath ".env" -Encoding UTF8
    }
} else {
    Write-Step ".env file already exists"
}

# Database setup
Write-Step "Setting up database..."

if ($dockerCheck) {
    # Check if PostgreSQL container is running
    $containerCheck = docker ps --format "{{.Names}}" | Select-String "v3canvas-postgres"
    
    if (-not $containerCheck) {
        Write-Step "Starting PostgreSQL container..."
        docker run --name v3canvas-postgres `
            -e POSTGRES_PASSWORD=password `
            -e POSTGRES_DB=v3canvas `
            -p 5432:5432 `
            -d postgres:15-alpine `
            postgres -c 'shared_buffers=256MB' `
                    -c 'max_connections=200'
        
        # Wait for PostgreSQL to be ready
        Write-Step "Waiting for PostgreSQL to start..."
        Start-Sleep -Seconds 5
        
        $maxAttempts = 30
        $attempt = 0
        $isReady = $false
        
        while ($attempt -lt $maxAttempts -and -not $isReady) {
            try {
                $null = docker exec v3canvas-postgres pg_isready -U postgres 2>$null
                $isReady = $true
                Write-Step "PostgreSQL is ready"
            } catch {
                $attempt++
                if ($attempt -eq $maxAttempts) {
                    Write-Error "PostgreSQL failed to start"
                    exit 1
                }
                Start-Sleep -Seconds 1
            }
        }
    } else {
        Write-Step "PostgreSQL container already running"
    }
} else {
    Write-Warning "Docker not available. Please ensure PostgreSQL is running on localhost:5432"
}

# Database migrations
Write-Step "Running database migrations..."
pnpm prisma generate

if (Test-Path "prisma/migrations") {
    pnpm prisma migrate dev --name init
    Write-Step "Database migrations completed"
} else {
    Write-Step "Initializing Prisma schema..."
    pnpm prisma db push
}

# Seed database if seed file exists
if (Test-Path "prisma/seed.ts" -or (Test-Path "prisma/seed.js")) {
    Write-Step "Seeding database..."
    pnpm prisma db seed
}

# Generate Prisma client
Write-Step "Generating Prisma client..."
pnpm prisma generate

# Build the project
Write-Step "Building project..."
pnpm build

# Setup complete
Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Review .env configuration"
Write-Host "2. Run 'pnpm dev' to start development servers"
Write-Host "3. Access the app at http://localhost:5173"
Write-Host ""
Write-Host "Pentagon Architecture Services:" -ForegroundColor Cyan
Write-Host "- Level 1 (Gateway): Canvas Parser & API Client"
Write-Host "- Level 2 (Transmission): Event Bus & WebSocket Manager"
Write-Host "- Level 3 (Substation): Interaction Engine & State Manager"
Write-Host "- Level 4 (Microgrid): Canvas Store & Cache Layer"
Write-Host "- Level 5 (EndUser): Components & Hooks"
