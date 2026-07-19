# v8canvas_ Setup Script for Windows PowerShell
# DevOps Engineer: Project Initialization Automation

Write-Host "=== v8canvas_ Project Setup ===" -ForegroundColor Green
Write-Host "Architecture: Pentagon 5-Level Scalability" -ForegroundColor Yellow
Write-Host "Stack: React Native (Expo) + PostgreSQL" -ForegroundColor Yellow

function Check-Prerequisites {
    Write-Host "`n[1/6] Checking prerequisites..." -ForegroundColor Green
    
    # Check Node.js
    try {
        $nodeVersion = node --version
        Write-Host "✓ Node.js $nodeVersion" -ForegroundColor Green
    } catch {
        Write-Host "Node.js is not installed. Please install Node.js 18+" -ForegroundColor Red
        exit 1
    }
    
    # Check pnpm
    try {
        $pnpmVersion = pnpm --version
        Write-Host "✓ pnpm $pnpmVersion" -ForegroundColor Green
    } catch {
        Write-Host "pnpm not found. Installing pnpm..." -ForegroundColor Yellow
        npm install -g pnpm
    }
    
    # Check Docker
    try {
        $dockerVersion = docker --version
        Write-Host "✓ Docker $(($dockerVersion -split ' ')[2])" -ForegroundColor Green
    } catch {
        Write-Host "Docker not found. PostgreSQL will need manual setup." -ForegroundColor Yellow
    }
}

function Install-Dependencies {
    Write-Host "`n[2/6] Installing dependencies..." -ForegroundColor Green
    
    # Root dependencies
    Write-Host "Installing root dependencies..."
    pnpm install
    
    # Admin Dashboard
    Write-Host "Installing admin-dashboard dependencies..."
    Set-Location apps/admin-dashboard
    pnpm install
    Set-Location ../..
    
    # Mobile App
    Write-Host "Installing mobile-app dependencies..."
    Set-Location apps/mobile-app
    pnpm install
    Set-Location ../..
    
    Write-Host "✓ All dependencies installed" -ForegroundColor Green
}

function Setup-Environment {
    Write-Host "`n[3/6] Setting up environment..." -ForegroundColor Green
    
    # Copy example env files
    if (Test-Path ".env.example") {
        if (-not (Test-Path ".env")) {
            Copy-Item ".env.example" ".env"
            Write-Host "✓ Created .env from .env.example" -ForegroundColor Green
        } else {
            Write-Host "✓ .env already exists" -ForegroundColor Green
        }
    }
    
    # Setup app-specific env files
    $apps = @("admin-dashboard", "mobile-app")
    foreach ($app in $apps) {
        $examplePath = "apps/$app/.env.example"
        $envPath = "apps/$app/.env"
        
        if (Test-Path $examplePath) {
            if (-not (Test-Path $envPath)) {
                Copy-Item $examplePath $envPath
                Write-Host "✓ Created apps/$app/.env" -ForegroundColor Green
            }
        }
    }
    
    Write-Host "Please update .env files with your configuration" -ForegroundColor Yellow
}

function Setup-Database {
    Write-Host "`n[4/6] Setting up PostgreSQL database..." -ForegroundColor Green
    
    try {
        docker --version | Out-Null
        
        # Check if container already exists
        $containerExists = docker ps -a --format '{{.Names}}' | Select-String 'v8canvas-db'
        
        if ($containerExists) {
            Write-Host "Container v8canvas-db already exists"
            $containerRunning = docker ps --format '{{.Names}}' | Select-String 'v8canvas-db'
            
            if (-not $containerRunning) {
                Write-Host "Starting existing container..."
                docker start v8canvas-db
            }
        } else {
            Write-Host "Creating PostgreSQL container..."
            docker run -d `
                --name v8canvas-db `
                -p 5432:5432 `
                -e POSTGRES_PASSWORD=v8canvas_password `
                -e POSTGRES_USER=v8canvas_user `
                -e POSTGRES_DB=v8canvas_main `
                -v v8canvas_postgres_data:/var/lib/postgresql/data `
                postgres:15-alpine
            
            Write-Host "✓ PostgreSQL container created" -ForegroundColor Green
        }
        
        # Wait for database to be ready
        Write-Host "Waiting for database to be ready..."
        Start-Sleep -Seconds 5
        
        # Test connection
        docker exec v8canvas-db pg_isready -U v8canvas_user
        Write-Host "✓ PostgreSQL is ready" -ForegroundColor Green
        
    } catch {
        Write-Host "Docker not available or PostgreSQL setup failed." -ForegroundColor Yellow
        Write-Host "Please ensure PostgreSQL is running on port 5432" -ForegroundColor Yellow
        Write-Host "You can download PostgreSQL from: https://www.postgresql.org/download/windows/" -ForegroundColor Yellow
    }
}

function Run-Migrations {
    Write-Host "`n[5/6] Running database migrations..." -ForegroundColor Green
    
    # Check if migration script exists
    $prismaSchema = "prisma/schema.prisma"
    $migrationScript = "scripts/db-migrate.js"
    
    if (Test-Path $prismaSchema) {
        Write-Host "Running Prisma migrations..."
        pnpm prisma generate
        pnpm prisma db push
        Write-Host "✓ Prisma migrations completed" -ForegroundColor Green
    } elseif (Test-Path $migrationScript) {
        Write-Host "Running custom migrations..."
        node scripts/db-migrate.js
        Write-Host "✓ Custom migrations completed" -ForegroundColor Green
    } else {
        Write-Host "No migration scripts found. Skipping migrations." -ForegroundColor Yellow
    }
}

function Seed-Database {
    Write-Host "`n[6/6] Seeding database..." -ForegroundColor Green
    
    $prismaSeed = "prisma/seed.ts"
    $seedScript = "scripts/seed.js"
    
    if (Test-Path $prismaSeed) {
        Write-Host "Seeding database with Prisma..."
        pnpm tsx prisma/seed.ts
        Write-Host "✓ Database seeded with Prisma" -ForegroundColor Green
    } elseif (Test-Path $seedScript) {
        Write-Host "Seeding database..."
        node scripts/seed.js
        Write-Host "✓ Database seeded" -ForegroundColor Green
    } else {
        Write-Host "No seed script found. Skipping seeding." -ForegroundColor Yellow
    }
}

# Main execution
Check-Prerequisites
Install-Dependencies
Setup-Environment
Setup-Database
Run-Migrations
Seed-Database

Write-Host "`n✅ Setup completed successfully!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. Update .env files with your configuration"
Write-Host "2. Run 'make dev' to start all services"
Write-Host "3. Access admin-dashboard at http://localhost:3000"
Write-Host "4. Start mobile app with 'cd apps/mobile-app && pnpm start'"
