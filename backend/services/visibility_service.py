"""Visibility evaluation service for FogSafe 2.0."""

from config import Config


def evaluate_visibility(visibility_m):
    """Classify numeric visibility (meters) without fabricating missing values."""
    thresholds = Config.FOG_THRESHOLDS
    if visibility_m is None:
        return {
            "status": "unavailable",
            "label": "Visibility unavailable",
            "score": 0,
            "reason": "Visibility measurement was not supplied for this checkpoint.",
        }

    vis = float(visibility_m)
    if vis <= thresholds["visibility_very_low_m"]:
        return {
            "status": "very_low",
            "label": f"Very low ({int(round(vis))} m)",
            "score": 60,
            "reason": f"Reported visibility is {int(round(vis))} m, indicating potentially dense fog.",
        }
    if vis <= thresholds["visibility_low_m"]:
        return {
            "status": "low",
            "label": f"Low ({int(round(vis))} m)",
            "score": 45,
            "reason": f"Reported visibility is {int(round(vis))} m, showing significant reduction.",
        }
    if vis <= thresholds["visibility_moderate_m"]:
        return {
            "status": "reduced",
            "label": f"Reduced ({int(round(vis))} m)",
            "score": 30,
            "reason": f"Reported visibility is {int(round(vis))} m (at or below the 1,000 m fog threshold).",
        }
    if vis <= thresholds["visibility_mist_m"]:
        return {
            "status": "mist",
            "label": f"Moderate mist ({(vis / 1000):.1f} km)",
            "score": 15,
            "reason": f"Reported visibility is {(vis / 1000):.1f} km, suggesting mist or light haze.",
        }
    return {
        "status": "clear",
        "label": f"Good ({(vis / 1000):.1f} km)",
        "score": 0,
        "reason": None,
    }
