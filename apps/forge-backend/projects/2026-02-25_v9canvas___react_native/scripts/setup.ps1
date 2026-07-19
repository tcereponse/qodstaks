# v9canvas_ Setup Script for Windows PowerShell
# DevOps Engineer: Project Initialization Automation

Write-Host "========================================" -ForegroundColor Green
Write-Host " v9canvas_ Standard Nuclear 2.0 Setup " -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green

# Check for required tools
function Check-Tool {
    param([string]$ToolName)
    
    if (-not (Get-Command $ToolName -ErrorAction SilentlyContinue)) {
        Write-Host "Error: $ToolName is not installed" -ForegroundColor Red
        Write-Host "Please install $ToolName before continuing"
        exit 1
    }
}

# Required tools
Check-Tool "node"
Check-Tool "pnpm"
Check-Tool "git"
Check-Tool "docker"

# Project structure
$ProjectRoot = Get-Location
$Apps = @("web", "mobile", "admin")

# 1. Install dependencies
Write-Host "`n[1/5] Installing dependencies..." -ForegroundColor Yellow
foreach ($app in $Apps) {
    if (Test-Path $app) {
        Write-Host "Installing dependencies for $app..."
        Set-Location $app
        pnpm install --frozen-lockfile
        Set-Location $ProjectRoot
    }
}

# 2. Setup environment files
Write-Host "`n[2/5] Setting up environment..." -ForegroundColor Yellow
foreach ($app in $Apps) {
    if (Test-Path $app) {
        Write-Host "Setting up environment for $app..."
        Set-Location $app
        
        # Copy example env files if they exist
        if (Test-Path ".env.example") {
            if (-not (Test-Path ".env")) {
                Copy-Item .env.example .env
                Write-Host "Created .env from .env.example"
            } else {
                Write-Host ".env already exists, skipping..."
            }
        }
        
        # Create specific env files for each app
        switch ($app) {
            "web" {
                Add-Content -Path .env -Value "`nWEB_PORT=3000"
                Add-Content -Path .env -Value "API_URL=http://localhost:4000"
            }
            "mobile" {
                Add-Content -Path .env -Value "`nEXPO_PUBLIC_API_URL=http://localhost:4000"
                Add-Content -Path .env -Value "EXPO_PUBLIC_WS_URL=ws://localhost:4001"
            }
            "admin" {
                Add-Content -Path .env -Value "`nADMIN_PORT=3001"
                Add-Content -Path .env -Value "API_URL=http://localhost:4000"
            }
        }
        
        Set-Location $ProjectRoot
    }
}

# 3. Database setup
Write-Host "`n[3/5] Setting up database..." -ForegroundColor Yellow

# Start Docker services for development
if (Test-Path "docker-compose.dev.yml") {
    Write-Host "Starting development database..."
    docker-compose -f docker-compose.dev.yml up -d postgres redis
    Start-Sleep -Seconds 5  # Wait for services to start
}

# Run Prisma migrations
if (Test-Path "packages/db") {
    Write-Host "Running Prisma migrations..."
    Set-Location "packages/db"
} elseif (Test-Path "prisma") {
    Write-Host "Running Prisma migrations..."
    # Already in root
}

if (Test-Path "prisma/schema.prisma") {
    # Generate Prisma client
    pnpm prisma generate
    
    # Run migrations
    pnpm prisma migrate dev --name init
    
    # Seed database if seed script exists
    if (Test-Path "prisma/seed.ts" -or (Test-Path "prisma/seed.js")) {
        Write-Host "Seeding database..."
        pnpm prisma db seed
    }
}

Set-Location $ProjectRoot

# 4. Build shared packages
Write-Host "`n[4/5] Building shared packages..." -ForegroundColor Yellow
if (Test-Path "packages") {
    Write-Host "Building shared packages..."
    Set-Location "packages"
    
    Get-ChildItem -Directory | ForEach-Object {
        if (Test-Path "$($_.FullName)/package.json") {
            Write-Host "Building $($_.Name)..."
            Set-Location $_.FullName
            pnpm build
            Set-Location "$ProjectRoot/packages"
        }
    }
    
    Set-Location $ProjectRoot
}

# 5. Level 1 Central Controller setup
Write-Host "`n[5/5] Setting up Level 1 Central Controller..." -ForegroundColor Yellow
if (Test-Path "src/Level1_CentralController") {
    Write-Host "Initializing Central Controller modules..."
    
    # Create necessary directories
    New-Item -ItemType Directory -Force -Path "logs" | Out-Null
    New-Item -ItemType Directory -Force -Path "tmp" | Out-Null
    
    Write-Host "Central Controller ready"
}

Write-Host "`n========================================" -ForegroundColor Green
Write-Host " Setup completed successfully! " -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host "`nNext steps:"
Write-Host "1. Review environment files in each app directory"
Write-Host "2. Run 'make dev' to start all services"
Write-Host "3. Access web app at http://localhost:3000"
Write-Host "4. Access admin panel at http://localhost:3001"
Write-Host "`nPentagon Architecture Levels:"
Write-Host "- Level 1: Central Controller (Gateway)"
Write-Host "- Level 2: Transmission Network (Events/Sockets)"
Write-Host "- Level 3: Processing Units (Services)"
Write-Host "- Level 4: Data Storage Layer"
Write-Host "- Level 5: External Integration Layer"
