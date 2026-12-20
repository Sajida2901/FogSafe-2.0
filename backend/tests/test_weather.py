"""Tests for FogSafe 2.0 weather service missing-data and API handling."""

import unittest
from unittest.mock import patch, MagicMock
import requests
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from services.weather_service import fetch_checkpoint_weather


class TestWeatherService(unittest.TestCase):
    @patch("services.weather_service.requests.get")
    def test_handles_network_error_without_inventing_visibility(self, mock_get):
        mock_get.side_effect = requests.ConnectionError("Offline")
        results = fetch_checkpoint_weather(
            [{"index": 1, "label": "Start", "lat": 17.385, "lon": 78.4867, "distance_km": 0.0}]
        )
        self.assertEqual(len(results), 1)
        self.assertFalse(results[0]["data_available"])
        self.assertIsNone(results[0]["visibility_m"])
        self.assertEqual(results[0]["weather_description"], "Unavailable")

    @patch("services.weather_service.requests.get")
    def test_parses_current_weather_payload(self, mock_get):
        mock_resp = MagicMock()
        mock_resp.raise_for_status.return_value = None
        mock_resp.json.return_value = {
            "timezone": "Asia/Kolkata",
            "current": {
                "time": "2026-01-10T06:30",
                "temperature_2m": 12.4,
                "relative_humidity_2m": 96,
                "dew_point_2m": 11.8,
                "weather_code": 45,
                "wind_speed_10m": 4.2,
                "visibility": 320,
            },
        }
        mock_get.return_value = mock_resp

        results = fetch_checkpoint_weather(
            [{"index": 1, "label": "Start", "lat": 28.6139, "lon": 77.209, "distance_km": 0.0}]
        )
        self.assertTrue(results[0]["data_available"])
        self.assertEqual(results[0]["visibility_m"], 320.0)
        self.assertEqual(results[0]["weather_code"], 45)
        self.assertEqual(results[0]["weather_description"], "Fog")


if __name__ == "__main__":
    unittest.main()
