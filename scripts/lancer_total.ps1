# 🐯 QODSTAKS : PROTOCOLE DE LANCEMENT NUCLÉAIRE

$ErrorActionPreference = "SilentlyContinue"
Clear-Host

Write-Host "##############################################" -ForegroundColor Orange
Write-Host "#        QODSTAKS : FUSION INDUSTRIELLE      #" -ForegroundColor Orange
Write-Host "##############################################" -ForegroundColor Orange
Write-Host ""

# 1. NETTOYAGE DES PORTS
Write-Host "[1/5] Nettoyage des ports (18789, 3001, 3002, 18791, 19006, 8081)..." -ForegroundColor Cyan
$ports = 18789, 3001, 3002, 18791, 19006, 8081
$currentProcessId = $PID
foreach ($port in $ports) {
    $connections = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    foreach ($connection in $connections) {
        $owningProcessId = $connection.OwningProcess
        if ($owningProcessId -eq $currentProcessId) {
            continue
        }

        $owningProcess = Get-Process -Id $owningProcessId -ErrorAction SilentlyContinue
        if ($owningProcess -and ($owningProcess.ProcessName -eq "node" -or $owningProcess.ProcessName -eq "expo")) {
            Stop-Process -Id $owningProcessId -Force -ErrorAction SilentlyContinue
            Write-Host "  - Port $port libéré ($($owningProcess.ProcessName):$owningProcessId)." -ForegroundColor Gray
        }
    }
}

# 2. DÉMARRAGE DU GATEWAY (Cœur IA)
Write-Host "[2/5] Lancement du GATEWAY (Port 18789)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:PORT='18789'; cd e:\Qodstaks\services\gateway; npm run dev" -WindowStyle Normal

# 3. DÉMARRAGE DU FORGE BACKEND
Write-Host "[3/5] Lancement du FORGE BACKEND (Port 18791)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:PORT='18791'; `$env:GATEWAY_URL='http://localhost:18789'; cd e:\Qodstaks\apps\forge-backend; npm run dev" -WindowStyle Normal

# 4. DÉMARRAGE DU SPEC GENERATOR
Write-Host "[4/5] Lancement du SPEC GENERATOR (Port 3002)..." -ForegroundColor Cyan
$env:PORT = "3002"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:PORT='3002'; cd e:\Qodstaks\apps\spec-generator; node server.js" -WindowStyle Normal

# 5. DÉMARRAGE DE LA FORGE UI (IDE Console - Port 3001)
Write-Host "[5/6] Lancement de l'IDE FORGE UI (Port 3001)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd e:\Qodstaks\apps\forge-ui; npm run dev" -WindowStyle Normal

# 6. DÉMARRAGE DU SUP-DASHBOARD (Nouvelle Interface Premium)
Write-Host "[6/6] Lancement de l'INTERFACE SUP-DASHBOARD (Port 19006/Web)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd e:\Qodstaks\apps\sup-dashboard; `$env:EXPO_PACKAGER_PORT='19006'; `$env:PORT='19006'; `$env:EXPO_NO_DOCTOR='1'; Remove-Item -Recurse -Force .expo -ErrorAction SilentlyContinue; npm run web" -WindowStyle Normal

Write-Host ""
Write-Host ">>> QODSTAKS EST OPÉRATIONNEL ! 🐯💎✨" -ForegroundColor Green
Write-Host "Accédez à l'IDE sur : http://localhost:3001" -ForegroundColor Gray
Write-Host "Vérifiez le Dashboard sur : http://localhost:19006" -ForegroundColor Gray
