"""Tests for transparent heuristic fog risk assessment service."""

import unittest
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from services.risk_assessment_service import assess_route_risk


class TestRiskAssessmentService(unittest.TestCase):
    def test_dense_fog_classified_as_high(self):
        checkpoints = [
            {
                "index": 1,
                "label": "Start",
                "lat": 28.6,
                "lon": 77.2,
                "distance_km": 0.0,
                "data_available": True,
                "temperature_c": 10.0,
                "relative_humidity_pct": 98.0,
                "dew_point_c": 9.6,
                "wind_speed_kmh": 3.0,
                "visibility_m": 180.0,
                "weather_code": 45,
                "weather_description": "Fog",
                "timestamp": "2026-01-10T06:00",
            }
        ]
        result = assess_route_risk(checkpoints, language="en")
        self.assertEqual(result["risk_level"], "HIGH")
        self.assertGreaterEqual(result["risk_score"], 55)
        self.assertTrue(len(result["reasons"]) > 0)

    def test_clear_conditions_classified_as_low(self):
        checkpoints = [
            {
                "index": 1,
                "label": "Start",
                "lat": 17.3,
                "lon": 78.4,
                "distance_km": 0.0,
                "data_available": True,
                "temperature_c": 26.0,
                "relative_humidity_pct": 50.0,
                "dew_point_c": 14.0,
                "wind_speed_kmh": 14.0,
                "visibility_m": 10000.0,
                "weather_code": 0,
                "weather_description": "Clear sky",
                "timestamp": "2026-01-10T10:00",
            }
        ]
        result = assess_route_risk(checkpoints, language="en")
        self.assertEqual(result["risk_level"], "LOW")
        self.assertNotIn("guaranteed safe", result["summary"].lower())

    def test_missing_weather_data_is_never_classified_low(self):
        checkpoints = [
            {
                "index": 1,
                "label": "Start",
                "lat": 17.3,
                "lon": 78.4,
                "distance_km": 0.0,
                "data_available": False,
                "visibility_m": None,
                "weather_code": None,
            }
        ]
        result = assess_route_risk(checkpoints, language="en")
        self.assertEqual(result["risk_level"], "UNAVAILABLE")
        self.assertIsNone(result["risk_score"])

    def test_moderate_mist_classified_as_moderate(self):
        checkpoints = [
            {
                "index": 1,
                "label": "Midpoint",
                "lat": 17.6,
                "lon": 78.9,
                "distance_km": 40.0,
                "data_available": True,
                "temperature_c": 15.0,
                "relative_humidity_pct": 90.0,
                "dew_point_c": 13.0,
                "wind_speed_kmh": 6.0,
                "visibility_m": 2200.0,
                "weather_code": 3,
                "weather_description": "Overcast",
                "timestamp": "2026-01-10T06:00",
            }
        ]
        result = assess_route_risk(checkpoints, language="hi")
        self.assertEqual(result["risk_level"], "MODERATE")
        self.assertIn("alert", result)
        self.assertTrue(len(result["alert"]["recommendations"]) > 0)


if __name__ == "__main__":
    unittest.main()
