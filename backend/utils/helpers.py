"""Geographic and formatting helpers for FogSafe 2.0."""

import math
from datetime import datetime, timezone


def haversine_km(lat1, lon1, lat2, lon2):
    """Compute great-circle distance in kilometers between two coordinates."""
    r = 6371.0
    p1 = math.radians(lat1)
    p2 = math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return r * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def sample_route_checkpoints(coordinates, total_distance_km, num_checkpoints=5):
    """Sample evenly spaced checkpoints along an array of [lat, lon] points."""
    if not coordinates:
        return []
    n = len(coordinates)
    count = max(2, min(num_checkpoints, n))
    if n == 1:
        return [
            {
                "index": 1,
                "label": "Start / End",
                "lat": round(coordinates[0][0], 5),
                "lon": round(coordinates[0][1], 5),
                "distance_km": 0.0,
            }
        ]

    # Precompute cumulative distance along polyline
    cum_dist = [0.0]
    for i in range(1, n):
        seg = haversine_km(
            coordinates[i - 1][0],
            coordinates[i - 1][1],
            coordinates[i][0],
            coordinates[i][1],
        )
        cum_dist.append(cum_dist[-1] + seg)

    polyline_total = cum_dist[-1] or max(total_distance_km, 0.1)
    checkpoints = []
    for k in range(count):
        fraction = k / (count - 1)
        target = fraction * polyline_total
        best_idx = min(range(n), key=lambda i: abs(cum_dist[i] - target))
        if k == 0:
            label = "Start"
        elif k == count - 1:
            label = "Destination"
        else:
            label = f"Checkpoint {k}"
        checkpoints.append(
            {
                "index": k + 1,
                "label": label,
                "lat": round(coordinates[best_idx][0], 5),
                "lon": round(coordinates[best_idx][1], 5),
                "distance_km": round(fraction * total_distance_km, 1),
            }
        )
    return checkpoints


def utc_now_iso():
    """Return current UTC timestamp in ISO-8601 format."""
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def wmo_code_description(code):
    """Map WMO weather code integer to plain-English condition label."""
    if code is None:
        return "Unavailable"
    mapping = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Depositing rime fog",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Dense drizzle",
        56: "Light freezing drizzle",
        57: "Dense freezing drizzle",
        61: "Slight rain",
        63: "Moderate rain",
        65: "Heavy rain",
        66: "Light freezing rain",
        67: "Heavy freezing rain",
        71: "Slight snow",
        73: "Moderate snow",
        75: "Heavy snow",
        77: "Snow grains",
        80: "Slight rain showers",
        81: "Moderate rain showers",
        82: "Violent rain showers",
        85: "Slight snow showers",
        86: "Heavy snow showers",
        95: "Thunderstorm",
        96: "Thunderstorm with slight hail",
        99: "Thunderstorm with heavy hail",
    }
    return mapping.get(int(code), f"Weather code {code}")
