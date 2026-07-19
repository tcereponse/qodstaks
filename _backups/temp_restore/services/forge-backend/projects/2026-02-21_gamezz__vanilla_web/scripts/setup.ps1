# gamezz - Setup Script for Windows PowerShell
# This script sets up the development environment

Write-Host "🚀 Setting up gamezz development environment..." -ForegroundColor Green

# Check for Node.js
$nodeVersion = (node --version 2>$null)
if (-not $nodeVersion) {
    Write-Host "❌ Node.js is not installed. Please install Node.js 18+" -ForegroundColor Red
    exit 1
}

$nodeMajor = [int]($nodeVersion.TrimStart('v').Split('.')[0])
if ($nodeMajor -lt 18) {
    Write-Host "❌ Node.js version must be 18 or higher. Current: $nodeVersion" -ForegroundColor Red
    exit 1
}

Write-Host "✓ Node.js $nodeVersion detected" -ForegroundColor Green

# Check for pnpm
$pnpmVersion = (pnpm --version 2>$null)
if (-not $pnpmVersion) {
    Write-Host "📦 pnpm not found. Installing pnpm..." -ForegroundColor Yellow
    npm install -g pnpm
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install pnpm" -ForegroundColor Red
        exit 1
    }
    $pnpmVersion = (pnpm --version)
}

Write-Host "✓ pnpm $pnpmVersion detected" -ForegroundColor Green

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
pnpm install

# Copy environment files
if (-not (Test-Path ".env")) {
    Write-Host "📄 Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item .env.example .env -ErrorAction Stop
    Write-Host "✓ .env file created" -ForegroundColor Green
} else {
    Write-Host "✓ .env file already exists" -ForegroundColor Green
}

# Create necessary directories
Write-Host "📁 Creating project directories..." -ForegroundColor Yellow
New-Item -ItemType Directory -Force -Path "data", "data/images", "data/cache", "logs" | Out-Null

# Setup local storage for development
if (-not (Test-Path "data/games.json")) {
    Write-Host "📝 Creating initial data files..." -ForegroundColor Yellow
    @'
[
  {
    "id": "1",
    "title": "The Legend of Zelda: Breath of the Wild",
    "slug": "the-legend-of-zelda-breath-of-the-wild",
    "description": "An epic adventure in a vast open world",
    "releaseDate": "2017-03-03",
    "platforms": ["Nintendo Switch", "Wii U"],
    "genres": ["Action-Adventure", "Open World"],
    "developer": "Nintendo",
    "publisher": "Nintendo",
    "rating": 9.5,
    "imageUrl": "",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  },
  {
    "id": "2",
    "title": "Elden Ring",
    "slug": "elden-ring",
    "description": "A fantasy action-RPG adventure",
    "releaseDate": "2022-02-25",
    "platforms": ["PC", "PlayStation", "Xbox"],
    "genres": ["Action RPG", "Souls-like"],
    "developer": "FromSoftware",
    "publisher": "Bandai Namco",
    "rating": 9.7,
    "imageUrl": "",
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
'@ | Out-File -FilePath "data/games.json" -Encoding UTF8
    Write-Host "✓ Sample games data created" -ForegroundColor Green
}

if (-not (Test-Path "data/collections.json")) {
    @'
[
  {
    "id": "1",
    "name": "My Favorites",
    "description": "My all-time favorite games",
    "gameIds": ["1", "2"],
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
'@ | Out-File -FilePath "data/collections.json" -Encoding UTF8
    Write-Host "✓ Sample collections data created" -ForegroundColor Green
}

# Install development tools
Write-Host "🔧 Installing development tools..." -ForegroundColor Yellow
pnpm add -D live-server prettier eslint

# Setup git hooks if git is initialized
if (Test-Path ".git") {
    Write-Host "🔗 Setting up git hooks..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Force -Path ".git/hooks" | Out-Null
    @'
#!/bin/bash

# Run prettier on staged files
FILES=$(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(js|html|css|json)$')

if [ -n "$FILES" ]; then
    echo "🎨 Formatting files with prettier..."
    echo "$FILES" | xargs npx prettier --write
    echo "$FILES" | xargs git add
fi

# Run basic linting
if [ -f "node_modules/.bin/eslint" ]; then
    echo "🔍 Running ESLint..."
    npx eslint --fix $(git diff --cached --name-only --diff-filter=ACM | grep '\.js$') 2>/dev/null || true
fi
'@ | Out-File -FilePath ".git/hooks/pre-commit" -Encoding ASCII
    # Note: Windows may need additional setup for bash scripts
    Write-Host "⚠️  Git hooks configured (may require Git Bash on Windows)" -ForegroundColor Yellow
}

# Create development configuration
Write-Host "⚙️  Creating development configuration..." -ForegroundColor Yellow
@'
{
  "server": {
    "port": 3000,
    "host": "localhost"
  },
  "features": {
    "imageGeneration": true,
    "localStorage": true,
    "caching": true
  },
  "paths": {
    "data": "./data",
    "images": "./data/images",
    "cache": "./data/cache",
    "logs": "./logs"
  }
}
'@ | Out-File -FilePath "dev.config.json" -Encoding UTF8

Write-Host "✓ Development config created" -ForegroundColor Green

# Setup complete
Write-Host "`n✅ Setup complete!" -ForegroundColor Green
Write-Host "`n📋 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Review .env file configuration"
Write-Host "   2. Run 'pnpm dev' to start development server"
Write-Host "   3. Open http://localhost:3000 in your browser"
Write-Host "`n🛠️  Available commands:" -ForegroundColor Cyan
Write-Host "   • pnpm dev    - Start development server"
Write-Host "   • pnpm build  - Build for production"
Write-Host "   • pnpm test   - Run tests"
Write-Host "   • pnpm lint   - Run linter"
Write-Host "   • pnpm format - Format code"
