@echo off
REM Script d'installation rapide pour SOP Unblocker sur Windows
REM Placez ce fichier à la racine du dossier du projet et exécutez-le

echo.
echo ==================================================
echo   SOP Unblocker - Installation Windows
echo ==================================================
echo.

REM Vérifier si Node.js est installé
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERREUR] Node.js n'est pas installe
    echo.
    echo Veuillez installer Node.js depuis: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js est installe
node --version

REM Vérifier si npm est installé
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERREUR] npm n'est pas installe
    pause
    exit /b 1
)

echo [OK] npm est installe
npm --version
echo.

REM Installer les dependances
echo [1/4] Installation des dependances...
npm install
if %errorlevel% neq 0 (
    echo [ERREUR] L'installation a echoue
    pause
    exit /b 1
)

echo [OK] Dependances installees
echo.

REM Creer le dossier db
echo [2/4] Creation du dossier de base de donnees...
if not exist db mkdir db
echo [OK] Dossier db cree
echo.

REM Creer le fichier .env si n'existe pas
echo [3/4] Configuration de l'environnement...
if not exist .env (
    echo DATABASE_URL="file:./db/custom.db" > .env
    echo AI_MODEL="gemini-2.0-flash-exp" >> .env
    echo [OK] Fichier .env cree
) else (
    echo [OK] Fichier .env existe deja
)
echo.

REM Initialiser la base de donnees
echo [4/4] Initialisation de la base de donnees...
npm run db:push
echo.

echo ==================================================
echo   Installation terminee avec succes !
echo ==================================================
echo.
echo Pour demarrer l'application:
echo.
echo   npm run dev
echo.
echo L'application sera accessible sur: http://localhost:3000
echo.
echo Appuyez sur n'importe quelle touche pour demarrer maintenant...
pause >nul

REM Demarrer l'application
echo.
echo Demarrage de SOP Unblocker...
echo.
npm run dev
