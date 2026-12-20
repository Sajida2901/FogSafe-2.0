"""Weather checkpoint check endpoint using Open-Meteo."""

from flask import Blueprint, jsonify, request
from services.weather_service import fetch_checkpoint_weather
from utils.validators import validate_checkpoint_list

weather_bp = Blueprint("weather_api", __name__, url_prefix="/api/weather")


@weather_bp.route("/check", methods=["POST"])
def check_weather_endpoint():
    """Fetch current weather and visibility indicators for route checkpoints."""
    data = request.get_json(silent=True) or {}
    checkpoints, err = validate_checkpoint_list(data.get("checkpoints"))
    if err:
        return jsonify({"error": err}), 400

    weather_results = fetch_checkpoint_weather(checkpoints)
    available_count = sum(1 for cp in weather_results if cp.get("data_available"))
    return (
        jsonify(
            {
                "checkpoints": weather_results,
                "available_count": available_count,
                "total_count": len(weather_results),
            }
        ),
        200,
    )
