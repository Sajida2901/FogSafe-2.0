# FogSafe 2.0 — Architecture

FogSafe 2.0 is a modular full-stack web application built with **React + Vite** on the frontend and **Python Flask + SQLite** on the backend.

## System Flow

```
[ React + Vite Frontend (port 5173) ]
   |  Vite proxy /api -> http://127.0.0.1:5000
   v
[ Python Flask REST API (port 5000) ]
   |-- routes/route_api.py     -> geocoding_service + routing_service + weather_service + risk_assessment_service
   |-- routes/weather_api.py   -> Open-Meteo Forecast API
   |-- routes/risk_api.py      -> Transparent heuristic fog risk scorer
   |-- routes/assistant_api.py -> Rule-based Fogi intent handler (AI-ready interface)
   |-- routes/user_api.py      -> SQLite preferences and recent route history
   v
[ External Free Public Services ]
   |-- Open-Meteo Geocoding API (city/place lookup)
   |-- OSRM Public Driving API (route polyline + distance + duration)
   |-- Open-Meteo Weather API (current temperature, humidity, dew point, wind, visibility, WMO code)
   |-- OpenStreetMap tiles (rendered via Leaflet)
```

## Key Design Choices

1. **Zero paid API keys required** — Uses free public Open-Meteo, OSRM, and OpenStreetMap services.
2. **Honest fallback for missing data** — Unreachable checkpoints return `data_available: false` and `UNAVAILABLE` risk rather than inventing visibility or marking a route safe.
3. **Explainable heuristics** — Configurable thresholds live in `backend/config.py` (`FOG_THRESHOLDS`). Every score includes the exact reasons that contributed to it.
4. **Rule-based Fogi companion** — Reliable multilingual intent matching in English, Telugu, and Hindi, using browser Web Speech API when available with text fallback everywhere.
5. **Dual-language delivery** — Complete translation packs live in `frontend/src/translations/{en,te,hi}.json`.
