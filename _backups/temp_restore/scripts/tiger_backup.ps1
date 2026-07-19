# 🐯 TIGER IA : PROTOCOLE DE SAUVEGARDE NUCLÉAIRE
# Sauvegarde le projet Qodstaks en excluant les dossiers lourds.

$ErrorActionPreference = "Stop"

# Configuration
$SourceDir = "e:\Qodstaks"
$BackupBaseDir = "e:\Qodstaks\_backups"
$Timestamp = Get-Date -Format "yyyyMMdd_HHmm"
$BackupName = "Qodstaks_Full_Backup_$Timestamp"
$BackupPath = Join-Path $BackupBaseDir $BackupName
$ZipPath = "$BackupPath.zip"

# Dossiers à exclure (Patterns)
$Exclusions = @(
    "node_modules",
    ".git",
    ".next",
    "dist",
    "build",
    ".pnpm-store",
    "*.log",
    "tmp"
)

Write-Host "##############################################" -ForegroundColor Yellow
Write-Host "#       TIGER IA : BACKUP EN COURS...        #" -ForegroundColor Yellow
Write-Host "##############################################" -ForegroundColor Yellow
Write-Host ""
Write-Host "Source      : $SourceDir" -ForegroundColor Cyan
Write-Host "Destination : $ZipPath" -ForegroundColor Cyan
Write-Host ""

# Vérifier si le dossier de backup existe
if (-not (Test-Path $BackupBaseDir)) {
    New-Item -ItemType Directory -Path $BackupBaseDir | Out-Null
}

# Utilisation de Robocopy pour copier les fichiers en excluant les dossiers (plus rapide et gère mieux les chemins longs)
Write-Host "[1/2] Préparation des fichiers (Robocopy)..." -ForegroundColor Magenta

# On crée un dossier temporaire pour le zip
$TempBackupDir = Join-Path $env:TEMP "tiger_backup_$Timestamp"
if (Test-Path $TempBackupDir) { Remove-Item -Path $TempBackupDir -Recurse -Force }
New-Item -ItemType Directory -Path $TempBackupDir | Out-Null

# Robocopy arguments
# /MIR : Miroir (Copy subdirs)
# /XD : Exclude Directories
# /XF : Exclude Files
# /R:0 /W:0 : Pas de retry/wait pour les fichiers verrouillés
$RoboArgs = @(
    $SourceDir,
    $TempBackupDir,
    "/E",
    "/XD"
)
$RoboArgs += $Exclusions
$RoboArgs += "/R:0"
$RoboArgs += "/W:0"
$RoboArgs += "/MT:8" # Multi-thread pour la vitesse
$RoboArgs += "/LOG:$env:TEMP\tiger_robocopy.log" # Log silencieux

Invoke-Expression "robocopy $($RoboArgs -join ' ')" | Out-Null

# Zippage du dossier temporaire
Write-Host "[2/2] Compression du backup (ZIP)..." -ForegroundColor Magenta
if (Test-Path $ZipPath) { Remove-Item $ZipPath -Force }
Compress-Archive -Path "$TempBackupDir\*" -DestinationPath $ZipPath -CompressionLevel Optimal

# Nettoyage
Remove-Item -Path $TempBackupDir -Recurse -Force

Write-Host ""
Write-Host ">>> SAUVEGARDE TERMINÉE AVEC SUCCÈS ! 🐯💎✅" -ForegroundColor Green
Write-Host "Fichier : $ZipPath" -ForegroundColor Gray
Write-Host ""
