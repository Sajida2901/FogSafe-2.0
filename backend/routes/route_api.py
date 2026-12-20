"""Route planning endpoint connecting Open-Meteo geocoding and OSRM."""

from flask import Blueprint, jsonify, request
from services.geocoding_service import geocode_place, GeocodingError
from services.routing_service import plan_route, RoutingError
from services.weather_service import fetch_checkpoint_weather
from services.risk_assessment_service import assess_route_risk
from database.models import save_route_history
from utils.validators import validate_location_text, validate_language

route_bp = Blueprint("route_api", __name__, url_prefix="/api/route")


@route_bp.route("/plan", methods=["POST"])
def plan_route_endpoint():
    """
    Plan a route between origin and destination.
    Optionally includes weather and fog risk assessment when include_assessment is True.
    """
    data = request.get_json(silent=True) or {}
    origin_text, origin_err = validate_location_text(
        data.get("origin"), field_name="starting location"
    )
    if origin_err:
        return jsonify({"error": origin_err}), 400

    dest_text, dest_err = validate_location_text(
        data.get("destination"), field_name="destination"
    )
    if dest_err:
        return jsonify({"error": dest_err}), 400

    if origin_text.lower() == dest_text.lower():
        return (
            jsonify(
                {"error": "Starting location and destination must be different."}
            ),
            400,
        )

    include_assessment = bool(data.get("include_assessment", True))
    language = validate_language(data.get("language"))
    client_id = str(data.get("client_id") or "default")[:64]

    try:
        origin = geocode_place(origin_text)
        destination = geocode_place(dest_text)
        route_data = plan_route(origin, destination)
    except GeocodingError as exc:
        return jsonify({"error": str(exc)}), 404
    except RoutingError as exc:
        return jsonify({"error": str(exc)}), 502

    response_payload = {"route": route_data}

    if include_assessment:
        weather_checkpoints = fetch_checkpoint_weather(route_data["checkpoints"])
        assessment = assess_route_risk(weather_checkpoints, language=language)
        response_payload["weather"] = weather_checkpoints
        response_payload["assessment"] = assessment
        try:
            save_route_history(
                client_id=client_id,
                origin=origin["display_name"],
                destination=destination["display_name"],
                distance_km=route_data["distance_km"],
                duration_min=route_data["duration_min"],
                risk_level=assessment["risk_level"],
                risk_score=assessment["risk_score"],
            )
        except Exception:
            # Non-blocking persistence error; never hide the live route response
            pass

    return jsonify(response_payload), 200
