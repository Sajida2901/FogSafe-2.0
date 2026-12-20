"""Geocoding service using the free Open-Meteo Geocoding API."""

import requests
from config import Config


class GeocodingError(Exception):
    """Raised when a place name cannot be geocoded or the API fails."""


def geocode_place(query):
    """Resolve a city/location query into latitude, longitude, and display name."""
    params = {
        "name": query,
        "count": 5,
        "language": "en",
        "format": "json",
    }
    try:
        response = requests.get(
            Config.OPEN_METEO_GEOCODING_URL,
            params=params,
            timeout=Config.REQUEST_TIMEOUT_SECONDS,
        )
        response.raise_for_status()
        payload = response.json()
    except requests.Timeout as exc:
        raise GeocodingError(
            "The location lookup service timed out. Please try again."
        ) from exc
    except requests.RequestException as exc:
        raise GeocodingError(
            "Could not reach the location lookup service. Check your internet connection."
        ) from exc

    results = payload.get("results") or []
    if not results:
        raise GeocodingError(
            f"Location '{query}' was not found. Try adding a city or state name."
        )

    best = results[0]
    parts = [best.get("name"), best.get("admin1"), best.get("country")]
    display_name = ", ".join(p for p in parts if p)
    return {
        "name": best.get("name") or query,
        "display_name": display_name or query,
        "lat": float(best["latitude"]),
        "lon": float(best["longitude"]),
        "country": best.get("country"),
        "admin1": best.get("admin1"),
    }
