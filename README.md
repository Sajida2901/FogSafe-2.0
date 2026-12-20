# FogSafe 2.0

**Voice-assisted fog and reduced-visibility route awareness platform** built for a student hackathon using **React + Vite** (frontend) and **Python Flask + SQLite** (backend).

## Features Implemented
- **Home Page**: Overview, how it works, key capabilities, vehicle support showcase, Fogi introduction, and safety notices.
- **Route Planner**: Free Open-Meteo geocoding + OSRM driving route + interactive Leaflet OpenStreetMap view + 3–7 evenly spaced highway checkpoints with real weather data.
- **Explainable Risk Assessment**: Transparent rule-based heuristic (`LOW`, `MODERATE`, `HIGH`, or `UNAVAILABLE`) with configurable thresholds in `backend/config.py`, reasons, data coverage, timestamps, and practical advice. Missing data is never labeled safe.
- **Fogi Voice Companion**: First-time welcome popup (`Help Me` / `Skip`), step-by-step guided tour, voice input via Web Speech API (where browser-supported), SpeechSynthesis spoken alerts, manual mic button, text fallback, and optional `"Hey Fogi"` wake listening.
- **Multilingual Support**: Full JSON translation files for **English (`en`)**, **Telugu (`te`)**, and **Hindi (`hi`)**.
- **Vehicle Display Mode**: Simplified, high-contrast, large-button responsive web display for **Cars**, **Buses**, and **Trucks/Lorries** (not native Android Auto/CarPlay).
- **SQLite Persistence**: Stores preferred language, default vehicle, voice settings, welcome completion, and recent route history without requiring mandatory login.
- **PWA Support**: Web App Manifest + app-shell service worker + offline connectivity warning (live weather/routing always requires internet).
- **Automated Tests**: Backend `unittest` suite under `backend/tests/`.

## Project Structure
```
FogSafe_2.0/
  backend/              Python Flask API + SQLite + tests
  frontend/             React + Vite + Leaflet + Fogi + translations
  docs/                 Architecture, API docs, limitations, demo script
  run_windows.bat       Starts both Flask backend and Vite frontend
  run_backend_windows.bat
  run_frontend_windows.bat
  .env.example
  .gitignore
  README.md
```

---

## Windows 11 + VS Code Setup Guide (Step by Step)

### 1. Extract the Project ZIP
Right-click `FogSafe_2.0.zip` -> **Extract All...** -> choose a simple folder such as `C:\Projects\FogSafe_2.0`.

### 2. Open in VS Code
Open **VS Code** -> **File** -> **Open Folder...** -> select `C:\Projects\FogSafe_2.0`.

### 3. Check Python and Node.js (Windows PowerShell)
Open a terminal in VS Code (`Ctrl + ~`) and verify both tools are installed:
```powershell
python --version
node --version
npm --version
```
If Python is missing, install **Python 3.10+** from `https://www.python.org/downloads/` and check **"Add Python to PATH"**.  
If Node.js is missing, install **Node.js LTS** from `https://nodejs.org/`, then restart VS Code.

### 4. Quickest Way to Run (One Click)
Double-click **`run_windows.bat`** inside the `FogSafe_2.0` folder.  
It automatically creates the Python virtual environment, installs backend & frontend dependencies, starts Flask (`127.0.0.1:5000`), starts Vite (`localhost:5173`), and opens the app in your browser.

### 5. Manual Setup & Run in PowerShell

**Terminal 1 — Backend (Python Flask):**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```
Verify backend health by visiting `http://127.0.0.1:5000/api/health`.

**Terminal 2 — Frontend (React + Vite):**
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in Microsoft Edge or Google Chrome.

### 6. Run Backend Automated Tests
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python -m unittest discover -s tests -v
```

### 7. Troubleshooting Common Windows Errors
- **`Activate.ps1 cannot be loaded because running scripts is disabled`:**  
  Run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` once in PowerShell, or use `.\venv\Scripts\activate.bat` in Command Prompt.
- **`python` is not recognized:**  
  Reinstall Python with **"Add Python to PATH"** checked, or try `py --version` and replace `python` with `py`.
- **Route or weather lookup fails:**  
  Check internet connectivity (Open-Meteo and OSRM are free live APIs). Make sure no firewall blocks outbound HTTPS requests.
- **Voice input / Telugu / Hindi voice missing:**  
  Use Chrome or Edge for Web Speech API support. If a regional TTS voice is not installed in Windows Settings (`Time & language -> Speech`), FogSafe automatically falls back to text guidance.
- **Port 5000 or 5173 already in use:**  
  Close any older FogSafe terminal windows before starting again.

---

## Implemented vs Future Enhancements
- **Implemented:** Full-stack React + Flask + SQLite app, live Open-Meteo geocoding & weather, live OSRM routing, Leaflet map, explainable heuristic risk scoring, Fogi rule-based voice assistant, English/Telugu/Hindi UI, Vehicle Display Mode, PWA shell, Windows launchers, unit tests.
- **Future Enhancements:** Optional LLM backend behind Fogi, official government meteorological alert feeds, departure-time comparison charts, verified crowd reports.

## Safety Disclaimer
This is an experimental prototype for awareness only—never a certified road-safety instrument. Check official advisories before driving and never interact with your phone while operating a vehicle.
