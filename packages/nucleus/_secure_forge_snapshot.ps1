$timestamp = Get-Date -Format "yyyyMMdd-HHmm"
$backupDir = "e:\Qodstaks\_snapshots\forge_backup_$timestamp"

Write-Host "Creating Secure Forge Backup at $backupDir..." -ForegroundColor Cyan

# Create backup directory
New-Item -ItemType Directory -Force -Path $backupDir | Out-Null

# Backup Backend (services/forge-backend)
Write-Host "Backing up Backend (forge-backend)..." -ForegroundColor Yellow
Copy-Item -Recurse -Force "e:\Qodstaks\services\forge-backend" "$backupDir\forge-backend"

# Backup Frontend (apps/forge-ui)
Write-Host "Backing up Frontend (forge-ui)..." -ForegroundColor Yellow
Copy-Item -Recurse -Force "e:\Qodstaks\apps\forge-ui" "$backupDir\forge-ui"

# Create a restore script in the backup
$restoreScript = @"
Write-Host "Restoring AI Forge from `$timestamp..." -ForegroundColor Cyan
Copy-Item -Recurse -Force "$backupDir\forge-backend" "e:\Qodstaks\services\"
Copy-Item -Recurse -Force "$backupDir\forge-ui" "e:\Qodstaks\apps\"
Write-Host "Restore Complete!" -ForegroundColor Green
"@
Set-Content -Path "$backupDir\restore_me.ps1" -Value $restoreScript

Write-Host "Backup Complete!" -ForegroundColor Green
Write-Host "Location: $backupDir" -ForegroundColor Green
