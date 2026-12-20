# FogSafe 2.0 — API Documentation

Base URL (local Flask server): `http://127.0.0.1:5000`

## `GET /api/health`
Returns service status, active database engine, and external providers.

**Response `200 OK`:**
```json
{
  "status": "ok",
  "service": "FogSafe 2.0",
  "database": "sqlite",
  "weather_provider": "Open-Meteo (free)",
  "routing_provider": "OSRM (free)",
  "risk_model": "transparent heuristic (experimental)"
}
```

## `POST /api/route/plan`
Geocodes `origin` and `destination`, retrieves the driving route from OSRM, samples 3–7 checkpoints, fetches weather data, and computes a transparent fog risk assessment.

**Request Body:**
```json
{
  "origin": "Hyderabad",
  "destination": "Warangal",
  "language": "en",
  "include_assessment": true,
  "client_id": "default"
}
```

**Response `200 OK`:** `{ "route": {...}, "weather": [...], "assessment": {...} }`  
**Errors:** `400` validation error · `404` location not found · `502` OSRM unreachable.

## `POST /api/weather/check`
Fetches current weather and visibility indicators for an array of `{ lat, lon, label }` checkpoints.

## `POST /api/risk/assess`
Evaluates an array of checkpoint weather objects and returns `risk_level` (`LOW`, `MODERATE`, `HIGH`, or `UNAVAILABLE`), `risk_score`, `reasons`, `thresholds_used`, `data_coverage`, `recommendations`, and localized `alert`.

## `POST /api/assistant/respond`
Rule-based Fogi command endpoint.

**Request Body:**
```json
{
  "message": "Open vehicle mode",
  "language": "en",
  "context": { "risk_level": "MODERATE" }
}
```

## `GET /api/user/preferences` · `PUT /api/user/preferences`
Reads or updates stored language, default vehicle type, voice toggle, and welcome completion flag in SQLite. No login required.

## `GET /api/user/history`
Returns the latest planned routes stored for a `client_id`.
