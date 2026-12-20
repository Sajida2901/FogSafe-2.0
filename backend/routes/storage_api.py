from flask import Blueprint, jsonify, request

from services.s3_storage_service import (
    save_report,
    list_reports,
    get_report,
)

storage_bp = Blueprint("storage_api", __name__, url_prefix="/api/reports")


@storage_bp.route("/save", methods=["POST"])
def save_report_endpoint():
    data = request.get_json(silent=True)

    if not isinstance(data, dict) or not data:
        return jsonify({"error": "Please provide a valid report object."}), 400

    try:
        saved = save_report(data)
        return jsonify({
            "message": "FogSafe report saved successfully.",
            "report": saved,
            "storage": "Local Moto S3 simulation",
        }), 201
    except Exception:
        return jsonify({"error": "Unable to save the report to S3-compatible storage."}), 503


@storage_bp.route("", methods=["GET"])
def list_reports_endpoint():
    try:
        reports = list_reports()
        return jsonify({"reports": reports, "count": len(reports)}), 200
    except Exception:
        return jsonify({"error": "Unable to retrieve reports."}), 503


@storage_bp.route("/<path:report_key>", methods=["GET"])
def get_report_endpoint(report_key):
    try:
        report = get_report(report_key)
        return jsonify(report), 200
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    except Exception:
        return jsonify({"error": "Report not found or storage unavailable."}), 404
