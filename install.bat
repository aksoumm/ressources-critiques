@echo off
echo.
echo ========================================
echo   Installation de Ressources Critiques
echo ========================================
echo.

REM Vérifier Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [X] Node.js n'est pas installe
    echo Installez Node.js depuis https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js detecte
node -v
echo.

REM Installer les dépendances
echo Installation des dependances...
call npm install

if %ERRORLEVEL% EQU 0 (
    echo.
    echo [OK] Installation reussie !
    echo.
    echo Pret a demarrer !
    echo.
    echo Commandes disponibles :
    echo   npm run dev       --^> Lance le site
    echo   npm run admin     --^> Lance le back-office
    echo   npm run build     --^> Build pour production
    echo.
    echo Consultez README.md ou QUICK_START.md pour plus d'infos
) else (
    echo.
    echo [X] Erreur lors de l'installation
    echo Verifiez votre connexion internet et reessayez
)

echo.
pause
