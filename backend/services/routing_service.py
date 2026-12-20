"""Route planning service using the free public OSRM API."""

import requests
from config import Config
from utils.helpers import sample_route_checkpoints


class RoutingError(Exception):
    """Raised when OSRM fails to calculate a route."""


def _choose_checkpoint_count(distance_km):
    if distance_km <= 30:
        return Config.MIN_CHECKPOINTS
    if distance_km <= 120:
        return 4
    if distance_km <= 300:
        return 5
    if distance_km <= 600:
        return 6
    return Config.MAX_CHECKPOINTS


def plan_route(origin, destination):
    """Fetch a driving route between two geocoded coordinates using OSRM."""
    coords_segment = f"{origin['lon']},{origin['lat']};{destination['lon']},{destination['lat']}"
    url = f"{Config.OSRM_ROUTE_URL}/{coords_segment}"
    params = {
        "overview": "full",
        "geometries": "geojson",
        "steps": "false",
    }
    try:
        response = requests.get(
            url, params=params, timeout=Config.REQUEST_TIMEOUT_SECONDS
        )
        response.raise_for_status()
        payload = response.json()
    except requests.Timeout as exc:
        raise RoutingError(
            "The route planning service timed out. Please try again."
        ) from exc
    except requests.RequestException as exc:
        raise RoutingError(
            "Could not reach the OSRM routing service. Check your internet connection."
        ) from exc

    if payload.get("code") != "Ok" or not payload.get("routes"):
        raise RoutingError(
            "No drivable route was found between those locations."
        )

    route = payload["routes"][0]
    distance_km = round(float(route.get("distance", 0.0)) / 1000.0, 1)
    duration_min = round(float(route.get("duration", 0.0)) / 60.0, 1)

    # Convert GeoJSON [lon, lat] pairs to Leaflet [lat, lon]
    raw_coords = route.get("geometry", {}).get("coordinates", [])
    latlng_coords = [[round(pt[1], 5), round(pt[0], 5)] for pt in raw_coords]

    # Downsample geometry slightly for snappy transfer on very long routes
    if len(latlng_coords) > 600:
        step = max(1, len(latlng_coords) // 600)
        latlng_coords_out = latlng_coords[::step]
        if latlng_coords_out[-1] != latlng_coords[-1]:
            latlng_coords_out.append(latlng_coords[-1])
    else:
        latlng_coords_out = latlng_coords

    checkpoint_count = _choose_checkpoint_count(distance_km)
    checkpoints = sample_route_checkpoints(
        latlng_coords, distance_km, num_checkpoints=checkpoint_count
    )

    return {
        "origin": origin,
        "destination": destination,
        "distance_km": distance_km,
        "duration_min": duration_min,
        "geometry": latlng_coords_out,
        "checkpoints": checkpoints,
    }
