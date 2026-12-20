@echo off
title FogSafe 2.0 — React Frontend
cd /d "%~dp0frontend"

echo Checking Node.js and npm...
where npm >nul 2>nul
if errorlevel 1 (
    echo ERROR: Node.js / npm was not found in PATH.
    echo Please install Node.js LTS from https://nodejs.org/ and restart VS Code.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm install
    if errorlevel 1 (
        echo ERROR: Failed to install frontend dependencies.
        pause
        exit /b 1
    )
)

echo.
echo Starting FogSafe 2.0 Vite frontend on http://localhost:5173 ...
call npm run dev
pause
