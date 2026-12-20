"""Fog risk assessment endpoint returning explainable heuristic scores."""

from flask import Blueprint, jsonify, request
from services.risk_assessment_service import assess_route_risk
from utils.validators import validate_language

risk_bp = Blueprint("risk_api", __name__, url_prefix="/api/risk")


@risk_bp.route("/assess", methods=["POST"])
def assess_risk_endpoint():
    """Evaluate fog and visibility indicators across provided checkpoint weather data."""
    data = request.get_json(silent=True) or {}
    checkpoints = data.get("checkpoints")
    if not isinstance(checkpoints, list) or len(checkpoints) == 0:
        return (
            jsonify(
                {"error": "Please supply a non-empty list of checkpoint weather objects."}
            ),
            400,
        )

    language = validate_language(data.get("language"))
    assessment = assess_route_risk(checkpoints, language=language)
    return jsonify(assessment), 200
