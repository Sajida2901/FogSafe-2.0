"""Input validators for FogSafe 2.0 API endpoints."""


def validate_location_text(value, field_name="location"):
    """Validate a free-text place name query."""
    if not isinstance(value, str):
        return None, f"{field_name} must be text."
    cleaned = " ".join(value.strip().split())
    if len(cleaned) < 2:
        return None, f"Please enter a valid {field_name} (at least 2 characters)."
    if len(cleaned) > 160:
        return None, f"{field_name} is too long (maximum 160 characters)."
    return cleaned, None


def validate_coordinates(lat, lon, label="coordinates"):
    """Validate latitude and longitude numeric bounds."""
    try:
        lat_f = float(lat)
        lon_f = float(lon)
    except (TypeError, ValueError):
        return None, f"Invalid {label}: latitude and longitude must be numbers."
    if not (-90.0 <= lat_f <= 90.0):
        return None, f"Invalid {label}: latitude must be between -90 and 90."
    if not (-180.0 <= lon_f <= 180.0):
        return None, f"Invalid {label}: longitude must be between -180 and 180."
    return (lat_f, lon_f), None


def validate_language(lang):
    """Normalize supported language code."""
    if isinstance(lang, str) and lang.strip().lower() in {"en", "te", "hi"}:
        return lang.strip().lower()
    return "en"


def validate_checkpoint_list(checkpoints):
    """Validate an array of checkpoint dicts containing latitude/longitude."""
    if not isinstance(checkpoints, list) or len(checkpoints) == 0:
        return None, "Please provide a non-empty list of route checkpoints."
    if len(checkpoints) > 12:
        return None, "Maximum 12 checkpoints can be checked in a single request."
    cleaned = []
    for idx, cp in enumerate(checkpoints):
        if not isinstance(cp, dict):
            return None, f"Checkpoint {idx + 1} must be an object."
        coords, err = validate_coordinates(
            cp.get("lat"), cp.get("lon"), label=f"checkpoint {idx + 1}"
        )
        if err:
            return None, err
        cleaned.append(
            {
                "index": idx + 1,
                "label": str(cp.get("label") or f"Checkpoint {idx + 1}")[:80],
                "lat": coords[0],
                "lon": coords[1],
                "distance_km": cp.get("distance_km"),
            }
        )
    return cleaned, None
