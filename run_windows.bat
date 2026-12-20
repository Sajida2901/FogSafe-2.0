@echo off
title FogSafe 2.0 — Full Stack Launcher
cd /d "%~dp0"

echo ==================================================
echo   FogSafe 2.0 - Starting Backend and Frontend
echo ==================================================
echo.

start "FogSafe 2.0 Backend (Flask)" cmd /k "%~dp0run_backend_windows.bat"
timeout /t 4 /nobreak >nul
start "FogSafe 2.0 Frontend (Vite)" cmd /k "%~dp0run_frontend_windows.bat"

timeout /t 4 /nobreak >nul
echo Opening browser at http://localhost:5173 ...
start http://localhost:5173

echo.
echo Keep both terminal windows open while using FogSafe 2.0.
echo Press any key to close this launcher window.
pause >nul
