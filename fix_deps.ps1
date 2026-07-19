# 🐯 QODSTAKS : FIX DÉPENDANCES NUCLÉAIRE
Write-Host "Arrêt des processus Node..." -ForegroundColor Yellow
taskkill /F /IM node.exe /T

Write-Host "Nettoyage des dossiers node_modules corrompus..." -ForegroundColor Yellow
# Supprime les dossiers node_modules physiques
Get-ChildItem -Path . -Filter node_modules -Recurse | Remove-Item -Force -Recurse

Write-Host "Réinstallation propre via PNPM..." -ForegroundColor Cyan
pnpm install

Write-Host "Terminé ! Vous pouvez relancer avec : npm run dev:all" -ForegroundColor Green
