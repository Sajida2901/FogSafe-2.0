"""Tests for FogSafe 2.0 health, route validation, and assistant endpoints."""

import unittest
from unittest.mock import patch
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app import create_app


class TestRouteEndpoints(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.client = self.app.test_client()

    def test_health_endpoint(self):
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data["status"], "ok")
        self.assertEqual(data["service"], "FogSafe 2.0")

    def test_route_plan_validation_rejects_short_origin(self):
        res = self.client.post(
            "/api/route/plan", json={"origin": "a", "destination": "Hyderabad"}
        )
        self.assertEqual(res.status_code, 400)
        self.assertIn("error", res.get_json())

    def test_route_plan_validation_rejects_same_locations(self):
        res = self.client.post(
            "/api/route/plan", json={"origin": "Hyderabad", "destination": "hyderabad"}
        )
        self.assertEqual(res.status_code, 400)

    @patch("routes.route_api.fetch_checkpoint_weather")
    @patch("routes.route_api.plan_route")
    @patch("routes.route_api.geocode_place")
    def test_route_plan_success_flow(self, mock_geo, mock_plan, mock_weather):
        mock_geo.side_effect = [
            {"name": "Hyderabad", "display_name": "Hyderabad, India", "lat": 17.385, "lon": 78.4867},
            {"name": "Warangal", "display_name": "Warangal, India", "lat": 17.9689, "lon": 79.5941},
        ]
        mock_plan.return_value = {
            "origin": {"name": "Hyderabad", "display_name": "Hyderabad, India", "lat": 17.385, "lon": 78.4867},
            "destination": {"name": "Warangal", "display_name": "Warangal, India", "lat": 17.9689, "lon": 79.5941},
            "distance_km": 148.2,
            "duration_min": 182.5,
            "geometry": [[17.385, 78.4867], [17.9689, 79.5941]],
            "checkpoints": [
                {"index": 1, "label": "Start", "lat": 17.385, "lon": 78.4867, "distance_km": 0.0},
                {"index": 2, "label": "Destination", "lat": 17.9689, "lon": 79.5941, "distance_km": 148.2},
            ],
        }
        mock_weather.return_value = [
            {
                "index": 1,
                "label": "Start",
                "lat": 17.385,
                "lon": 78.4867,
                "distance_km": 0.0,
                "data_available": True,
                "temperature_c": 19.0,
                "relative_humidity_pct": 65.0,
                "dew_point_c": 12.0,
                "wind_speed_kmh": 14.0,
                "visibility_m": 10000.0,
                "weather_code": 0,
                "weather_description": "Clear sky",
                "timestamp": "2026-01-10T06:00",
            },
            {
                "index": 2,
                "label": "Destination",
                "lat": 17.9689,
                "lon": 79.5941,
                "distance_km": 148.2,
                "data_available": True,
                "temperature_c": 18.0,
                "relative_humidity_pct": 70.0,
                "dew_point_c": 12.5,
                "wind_speed_kmh": 12.0,
                "visibility_m": 9000.0,
                "weather_code": 1,
                "weather_description": "Mainly clear",
                "timestamp": "2026-01-10T06:00",
            },
        ]
        res = self.client.post(
            "/api/route/plan",
            json={"origin": "Hyderabad", "destination": "Warangal", "language": "en"},
        )
        self.assertEqual(res.status_code, 200)
        body = res.get_json()
        self.assertEqual(body["route"]["distance_km"], 148.2)
        self.assertEqual(body["assessment"]["risk_level"], "LOW")

    def test_assistant_endpoint_detects_vehicle_intent(self):
        res = self.client.post(
            "/api/assistant/respond",
            json={"message": "Open vehicle mode", "language": "en"},
        )
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data["intent"], "vehicle")
        self.assertEqual(data["action"], "NAVIGATE_VEHICLE")


if __name__ == "__main__":
    unittest.main()
