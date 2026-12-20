"""Route-level explainable fog risk assessment service."""

from config import Config
from services.fog_detection_service import analyze_checkpoint_fog
from services.alert_service import build_alert_payload
from utils.helpers import utc_now_iso


def assess_route_risk(checkpoints, language="en"):
    """
    Aggregate checkpoint analyses into a transparent experimental route risk assessment.
    Never classifies missing data as safe or LOW risk.
    """
    t = Config.FOG_THRESHOLDS
    assessed_checkpoints = []
    available_scores = []
    unavailable_count = 0
    visibility_missing_count = 0
    unique_reasons = []

    for cp in checkpoints:
        analysis = analyze_checkpoint_fog(cp)
        enriched = {**cp, "analysis": analysis}
        assessed_checkpoints.append(enriched)

        if analysis["indicator_score"] is None:
            unavailable_count += 1
        else:
            available_scores.append(analysis["indicator_score"])
            if "visibility" in analysis["missing_fields"]:
                visibility_missing_count += 1
            for reason in analysis["reasons"]:
                if (
                    reason not in unique_reasons
                    and "No strong fog indicators" not in reason
                ):
                    unique_reasons.append(reason)

    total = len(checkpoints)
    if total == 0 or not available_scores:
        risk_level = "UNAVAILABLE"
        risk_score = None
        summary = (
            "Weather data could not be retrieved for this route. "
            "This route cannot be classified as low risk. Please check official advisories."
        )
    else:
        peak_score = max(available_scores)
        avg_score = sum(available_scores) / len(available_scores)
        # Weight worst checkpoint higher so a dense fog pocket is not averaged away
        risk_score = int(round(min(100, peak_score * 0.75 + avg_score * 0.25)))

        if risk_score >= t["score_high_min"]:
            risk_level = "HIGH"
        elif risk_score >= t["score_moderate_min"]:
            risk_level = "MODERATE"
        else:
            risk_level = "LOW"

        if risk_level == "LOW":
            summary = (
                "No strong fog indicators were found in the available sampled data. "
                "Continue monitoring conditions and remain alert."
            )
        elif risk_level == "MODERATE":
            summary = (
                "Some indicators suggest reduced visibility may be possible. "
                "Travel cautiously and check current road and weather updates."
            )
        else:
            summary = (
                "Conditions in the available data indicate a potentially significant visibility concern. "
                "Consider delaying travel and checking official advisories before proceeding."
            )

        if unavailable_count > 0:
            unique_reasons.append(
                f"{unavailable_count} of {total} checkpoints had unavailable weather data."
            )
        if visibility_missing_count > 0:
            unique_reasons.append(
                f"Direct visibility distance was not supplied for {visibility_missing_count} checkpoint(s); "
                "humidity, dew point, and weather codes were used where available."
            )

    if not unique_reasons and risk_level == "LOW":
        unique_reasons.append(
            "Sampled checkpoints showed clear weather codes and visibility values without strong fog indicators."
        )

    data_timestamps = [
        cp.get("timestamp") for cp in checkpoints if cp.get("timestamp")
    ]
    alert = build_alert_payload(risk_level, risk_score, unique_reasons, language=language)

    return {
        "risk_level": risk_level,
        "risk_score": risk_score,
        "score_scale": "0-100 experimental indicator scale",
        "method": "Transparent rule-based heuristic (no ML model)",
        "summary": summary,
        "reasons": unique_reasons,
        "thresholds_used": {
            "visibility_very_low_m": t["visibility_very_low_m"],
            "visibility_low_m": t["visibility_low_m"],
            "visibility_moderate_m": t["visibility_moderate_m"],
            "humidity_high_pct": t["humidity_high_pct"],
            "dew_spread_saturated_c": t["dew_spread_saturated_c"],
            "score_moderate_min": t["score_moderate_min"],
            "score_high_min": t["score_high_min"],
        },
        "data_coverage": {
            "total_checkpoints": total,
            "available_checkpoints": len(available_scores),
            "unavailable_checkpoints": unavailable_count,
            "visibility_missing_checkpoints": visibility_missing_count,
        },
        "sampled_at": data_timestamps[0] if data_timestamps else utc_now_iso(),
        "disclaimer": (
            "Experimental route awareness prototype. Checkpoint sampling cannot detect "
            "every local fog patch, and weather conditions can change rapidly. Always check "
            "official weather and road advisories."
        ),
        "recommendations": alert["recommendations"],
        "alert": alert,
        "checkpoints": assessed_checkpoints,
    }
