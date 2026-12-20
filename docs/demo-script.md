# FogSafe 2.0 — Hackathon Demo Script (Under 3 Minutes)

**Target length:** 2 min 40 sec

### 0:00 – 0:25 | Opening & Problem (Home Page)
- Open FogSafe 2.0 in the browser at `http://localhost:5173`.
- Point out the clean hero message and Fogi's first-time welcome greeting (`Help Me` / `Skip`).
- Say: *"Early-morning fog causes sudden visibility drops on highways. FogSafe 2.0 turns live route weather data into plain-language alerts and voice guidance in English, Telugu, and Hindi."*

### 0:25 – 1:10 | Live Route Planning (Route Planner)
- Click **Start Journey**.
- Click the sample route **Hyderabad → Warangal** (or type **Delhi → Agra**).
- Show the live Leaflet map, driving distance, duration, and color-coded highway checkpoints.
- Click one checkpoint marker on the map to reveal live visibility, humidity, temperature, and weather description from Open-Meteo.

### 1:10 – 1:45 | Explainable Assessment & Voice Alert (Results)
- Click **Open Full Assessment**.
- Show the prominent risk banner (`LOW`, `MODERATE`, `HIGH`, or `UNAVAILABLE`), transparent reasons, heuristic thresholds, and practical advice.
- Click **Hear Assessment** so judges hear Fogi read the result aloud.
- Switch language in the top bar to **తెలుగు (Telugu)** or **हिन्दी (Hindi)** to show instant full-app translation.

### 1:45 – 2:15 | Vehicle Display Mode
- Click **Vehicle Mode**.
- Toggle between **Car**, **Bus**, and **Truck / Lorry** to show the high-contrast, large-button passenger display with vehicle-specific reminders and spoken controls.

### 2:15 – 2:40 | Fogi Assistant & Honest Wrap-Up (About)
- Open **Fogi** and tap or speak *"Explain the route"*.
- Briefly open **About** to note the Python Flask + SQLite backend, free Open-Meteo/OSRM stack, and honest prototype limitations.
- Close with: *"FogSafe 2.0 is open, transparent, and built so anyone can check visibility risks before heading out."*
