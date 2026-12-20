"""Weather data retrieval service using the free Open-Meteo Forecast API."""

import requests
from config import Config
from utils.helpers import wmo_code_description, utc_now_iso


class WeatherServiceError(Exception):
    """Raised when weather retrieval fails entirely."""


def _safe_float(value):
    if value is None:
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def fetch_checkpoint_weather(checkpoints):
    """Retrieve current weather and visibility indicators for each checkpoint."""
    results = []
    for cp in checkpoints:
        params = {
            "latitude": cp["lat"],
            "longitude": cp["lon"],
            "current": (
                "temperature_2m,relative_humidity_2m,dew_point_2m,"
                "weather_code,wind_speed_10m,visibility"
            ),
            "hourly": "visibility,relative_humidity_2m,dew_point_2m,weather_code",
            "forecast_hours": 1,
            "timezone": "auto",
        }
        try:
            response = requests.get(
                Config.OPEN_METEO_WEATHER_URL,
                params=params,
                timeout=Config.REQUEST_TIMEOUT_SECONDS,
            )
            response.raise_for_status()
            payload = response.json()
            current = payload.get("current") or {}
            hourly = payload.get("hourly") or {}

            # Use hourly first slot only as a clearly tagged fallback if current visibility is absent
            visibility = _safe_float(current.get("visibility"))
            visibility_source = "current" if visibility is not None else "unavailable"
            if visibility is None and isinstance(hourly.get("visibility"), list) and hourly["visibility"]:
                hourly_vis = _safe_float(hourly["visibility"][0])
                if hourly_vis is not None:
                    visibility = hourly_vis
                    visibility_source = "hourly_forecast"

            weather_code = current.get("weather_code")
            temp_c = _safe_float(current.get("temperature_2m"))
            humidity_pct = _safe_float(current.get("relative_humidity_2m"))
            dew_point_c = _safe_float(current.get("dew_point_2m"))
            wind_kmh = _safe_float(current.get("wind_speed_10m"))

            results.append(
                {
                    **cp,
                    "data_available": any(
                        v is not None
                        for v in [visibility, weather_code, temp_c, humidity_pct, dew_point_c]
                    ),
                    "timestamp": current.get("time") or utc_now_iso(),
                    "timezone": payload.get("timezone", "UTC"),
                    "temperature_c": temp_c,
                    "relative_humidity_pct": humidity_pct,
                    "dew_point_c": dew_point_c,
                    "wind_speed_kmh": wind_kmh,
                    "visibility_m": visibility,
                    "visibility_source": visibility_source,
                    "weather_code": int(weather_code) if weather_code is not None else None,
                    "weather_description": wmo_code_description(weather_code),
                    "error": None,
                }
            )
        except requests.RequestException:
            # Never invent weather or visibility measurements when a request fails
            results.append(
                {
                    **cp,
                    "data_available": False,
                    "timestamp": None,
                    "timezone": None,
                    "temperature_c": None,
                    "relative_humidity_pct": None,
                    "dew_point_c": None,
                    "wind_speed_kmh": None,
                    "visibility_m": None,
                    "visibility_source": "unavailable",
                    "weather_code": None,
                    "weather_description": "Unavailable",
                    "error": "Weather data could not be retrieved for this checkpoint.",
                }
            )

    return results
