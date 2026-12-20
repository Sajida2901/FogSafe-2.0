"""User preference and recent route history endpoints backed by SQLite."""

from flask import Blueprint, jsonify, request
from database.models import (
    get_preferences,
    update_preferences,
    get_route_history,
)

user_bp = Blueprint("user_api", __name__, url_prefix="/api/user")


@user_bp.route("/preferences", methods=["GET"])
def read_preferences():
    """Return stored user preferences (no login required)."""
    client_id = str(request.args.get("client_id") or "default")[:64]
    prefs = get_preferences(client_id=client_id)
    return jsonify(prefs), 200


@user_bp.route("/preferences", methods=["PUT", "POST"])
def write_preferences():
    """Update preferred language, default vehicle, or voice settings."""
    data = request.get_json(silent=True) or {}
    client_id = str(data.get("client_id") or "default")[:64]
    try:
        updated = update_preferences(client_id=client_id, data=data)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    return jsonify(updated), 200


@user_bp.route("/history", methods=["GET"])
def read_history():
    """Return recent planned routes for convenience."""
    client_id = str(request.args.get("client_id") or "default")[:64]
    limit = request.args.get("limit", 5)
    try:
        history = get_route_history(client_id=client_id, limit=int(limit))
    except ValueError:
        history = get_route_history(client_id=client_id, limit=5)
    return jsonify({"history": history}), 200
