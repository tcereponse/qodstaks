# 🐯 QODSTAKS : FORGE AUTO-START (Frontend + Backend)

$ErrorActionPreference = "SilentlyContinue"

$repoRoot = Split-Path -Parent $PSScriptRoot
$backendPath = Join-Path $repoRoot "services\forge-backend"
$frontendPath = Join-Path $repoRoot "apps\forge-ui"

function Stop-PortProcess {
    param([int]$Port)

    $connections = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
    if ($connections) {
        $pids = $connections | Select-Object -ExpandProperty OwningProcess -Unique
        foreach ($pid in $pids) {
            try {
                Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
                Write-Host "  - Port $Port libéré (PID $pid)." -ForegroundColor DarkGray
            } catch {}
        }
    }
}

Clear-Host
Write-Host "##############################################" -ForegroundColor Orange
Write-Host "#      QODSTAKS : FORGE AUTO-START          #" -ForegroundColor Orange
Write-Host "##############################################" -ForegroundColor Orange
Write-Host ""

Write-Host "[1/3] Nettoyage des ports (3000, 3001)..." -ForegroundColor Cyan
Stop-PortProcess -Port 18791
Stop-PortProcess -Port 3001

Write-Host "[2/3] Lancement FORGE BACKEND (http://localhost:18791)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:PORT='18791'; `$env:GATEWAY_URL='http://localhost:18789'; Set-Location '$backendPath'; pnpm run dev" -WindowStyle Normal

Start-Sleep -Seconds 2

Write-Host "[3/3] Lancement FORGE UI (http://localhost:3001)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$frontendPath'; pnpm dev" -WindowStyle Normal

Write-Host ""
Write-Host ">>> FORGE opérationnelle. 🐯💎" -ForegroundColor Green
Write-Host "Backend : http://localhost:18791" -ForegroundColor Gray
Write-Host "UI      : http://localhost:3001" -ForegroundColor Gray
Write-Host ""
Write-Host "Commande de relance: pnpm run dev:forge" -ForegroundColor DarkGray
