"""Transparent heuristic fog indicator detection per route checkpoint."""

from config import Config
from services.visibility_service import evaluate_visibility


def analyze_checkpoint_fog(checkpoint):
    """Evaluate a single checkpoint using configurable heuristic rules."""
    t = Config.FOG_THRESHOLDS
    if not checkpoint.get("data_available"):
        return {
            "indicator_score": None,
            "indicator_level": "UNAVAILABLE",
            "visibility_evaluation": evaluate_visibility(None),
            "dew_point_spread_c": None,
            "reasons": ["Weather data was unavailable for this checkpoint."],
            "missing_fields": ["all"],
        }

    score = 0
    reasons = []
    missing_fields = []

    vis_eval = evaluate_visibility(checkpoint.get("visibility_m"))
    if vis_eval["status"] == "unavailable":
        missing_fields.append("visibility")
    else:
        score += vis_eval["score"]
        if vis_eval["reason"]:
            reasons.append(vis_eval["reason"])

    code = checkpoint.get("weather_code")
    if code is None:
        missing_fields.append("weather_code")
    elif code in t["wmo_fog_codes"]:
        score += 45
        reasons.append(
            f"Weather code indicates {checkpoint.get('weather_description', 'fog').lower()}."
        )
    elif code in t["wmo_mist_codes"]:
        score += 12
        reasons.append(
            f"Precipitation or drizzle reported ({checkpoint.get('weather_description', 'rain').lower()}), which can reduce visibility."
        )

    humidity = checkpoint.get("relative_humidity_pct")
    if humidity is None:
        missing_fields.append("relative_humidity")
    elif humidity >= t["humidity_high_pct"]:
        score += 20
        reasons.append(f"Very high relative humidity ({humidity:.0f}%).")
    elif humidity >= t["humidity_elevated_pct"]:
        score += 10
        reasons.append(f"Elevated relative humidity ({humidity:.0f}%).")

    temp = checkpoint.get("temperature_c")
    dew = checkpoint.get("dew_point_c")
    dew_spread = None
    if temp is not None and dew is not None:
        dew_spread = round(temp - dew, 1)
        if dew_spread <= t["dew_spread_saturated_c"]:
            score += 20
            reasons.append(
                f"Temperature and dew point are very close ({dew_spread:.1f} °C spread), favoring condensation or fog."
            )
        elif dew_spread <= t["dew_spread_close_c"]:
            score += 10
            reasons.append(
                f"Temperature is close to the dew point ({dew_spread:.1f} °C spread)."
            )
    else:
        missing_fields.append("dew_point_spread")

    wind = checkpoint.get("wind_speed_kmh")
    if wind is None:
        missing_fields.append("wind_speed")
    elif humidity is not None and humidity >= t["humidity_elevated_pct"]:
        if wind <= t["wind_calm_kmh"]:
            score += 10
            reasons.append(
                f"Calm winds ({wind:.1f} km/h) alongside high humidity can allow fog to settle."
            )
        elif wind <= t["wind_light_kmh"]:
            score += 5
            reasons.append(
                f"Light winds ({wind:.1f} km/h) with high moisture may sustain mist patches."
            )

    score = min(100, int(round(score)))
    if score >= t["score_high_min"]:
        level = "HIGH"
    elif score >= t["score_moderate_min"]:
        level = "MODERATE"
    else:
        level = "LOW"

    if not reasons:
        reasons.append("No strong fog indicators were present in the sampled checkpoint data.")

    return {
        "indicator_score": score,
        "indicator_level": level,
        "visibility_evaluation": vis_eval,
        "dew_point_spread_c": dew_spread,
        "reasons": reasons,
        "missing_fields": missing_fields,
    }
