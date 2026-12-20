"""FogSafe 2.0 backend configuration and configurable experimental thresholds."""

import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    """Application configuration loaded from environment variables with safe defaults."""

    APP_NAME = "FogSafe 2.0"
    DEBUG = os.getenv("FLASK_DEBUG", "false").lower() == "true"
    HOST = os.getenv("FLASK_HOST", "127.0.0.1")
    PORT = int(os.getenv("FLASK_PORT", "5000"))

    # CORS origins allowed to access the API during local development
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000",
        ).split(",")
        if origin.strip()
    ]

    # SQLite database path
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    DATABASE_PATH = os.getenv(
        "DATABASE_PATH", os.path.join(BASE_DIR, "database", "fogsafe.db")
    )

    # External free public APIs (no API keys required)
    OPEN_METEO_GEOCODING_URL = os.getenv(
        "OPEN_METEO_GEOCODING_URL", "https://geocoding-api.open-meteo.com/v1/search"
    )
    OPEN_METEO_WEATHER_URL = os.getenv(
        "OPEN_METEO_WEATHER_URL", "https://api.open-meteo.com/v1/forecast"
    )
    OSRM_ROUTE_URL = os.getenv(
        "OSRM_ROUTE_URL", "https://router.project-osrm.org/route/v1/driving"
    )

    REQUEST_TIMEOUT_SECONDS = int(os.getenv("REQUEST_TIMEOUT_SECONDS", "12"))
    MAX_CHECKPOINTS = int(os.getenv("MAX_CHECKPOINTS", "7"))
    MIN_CHECKPOINTS = int(os.getenv("MIN_CHECKPOINTS", "3"))

    # Transparent, configurable experimental heuristic thresholds for fog risk
    FOG_THRESHOLDS = {
        # Visibility in meters (when reported by Open-Meteo)
        "visibility_very_low_m": 200.0,   # Strong fog indicator
        "visibility_low_m": 500.0,        # Significant visibility reduction
        "visibility_moderate_m": 1000.0,  # Moderate fog threshold (WMO standard)
        "visibility_mist_m": 3000.0,      # Light mist / haze threshold
        # Relative humidity (%)
        "humidity_high_pct": 92.0,
        "humidity_elevated_pct": 85.0,
        # Dew point spread (temperature - dew_point in °C)
        "dew_spread_saturated_c": 1.5,
        "dew_spread_close_c": 3.0,
        # Low wind speed encourages radiation fog (km/h)
        "wind_calm_kmh": 8.0,
        "wind_light_kmh": 14.0,
        # WMO weather codes indicating fog/rime fog or mist/drizzle
        "wmo_fog_codes": [45, 48],
        "wmo_mist_codes": [51, 53, 55, 56, 57, 61, 63, 65, 80, 81, 82],
        # Risk category score cutoffs (0-100 experimental indicator scale)
        "score_high_min": 55,
        "score_moderate_min": 25,
    }

    # Local S3-compatible storage using Moto (no AWS account required)
    S3_ENDPOINT_URL = os.getenv(
        "S3_ENDPOINT_URL", "http://127.0.0.1:5001"
    )
    S3_BUCKET = os.getenv("S3_BUCKET", "fogsafe-reports")
    S3_REGION = os.getenv("S3_REGION", "ap-south-1")
    S3_ACCESS_KEY = os.getenv("S3_ACCESS_KEY", "testing")
    S3_SECRET_KEY = os.getenv("S3_SECRET_KEY", "testing")
