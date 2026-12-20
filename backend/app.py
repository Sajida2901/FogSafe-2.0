"""Main Flask application factory and entry point for FogSafe 2.0."""

from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from database.db import init_db, close_db
from routes.route_api import route_bp
from routes.weather_api import weather_bp
from routes.risk_api import risk_bp
from routes.user_api import user_bp
from routes.assistant_api import assistant_bp
from routes.storage_api import storage_bp
from utils.helpers import utc_now_iso


def create_app():
    """Create and configure the FogSafe 2.0 Flask application."""
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(
        app,
        resources={r"/api/*": {"origins": Config.CORS_ORIGINS}},
        supports_credentials=False,
    )

    init_db(Config.DATABASE_PATH)
    app.teardown_appcontext(close_db)

    # Register blueprints
    app.register_blueprint(route_bp)
    app.register_blueprint(weather_bp)
    app.register_blueprint(risk_bp)
    app.register_blueprint(user_bp)
    app.register_blueprint(assistant_bp)
    app.register_blueprint(storage_bp)

    @app.route("/api/health", methods=["GET"])
    def health_check():
        return (
            jsonify(
                {
                    "status": "ok",
                    "service": Config.APP_NAME,
                    "timestamp": utc_now_iso(),
                    "database": "sqlite",
                    "weather_provider": "Open-Meteo (free)",
                    "routing_provider": "OSRM (free)",
                    "risk_model": "transparent heuristic (experimental)",
                }
            ),
            200,
        )

    @app.errorhandler(404)
    def not_found(_err):
        return jsonify({"error": "Requested API endpoint was not found."}), 404

    @app.errorhandler(405)
    def method_not_allowed(_err):
        return jsonify({"error": "HTTP method not allowed for this endpoint."}), 405

    @app.errorhandler(500)
    def internal_error(_err):
        return jsonify({"error": "An unexpected server error occurred."}), 500

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host=Config.HOST, port=Config.PORT, debug=Config.DEBUG)
