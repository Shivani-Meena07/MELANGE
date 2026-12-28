import os
import unittest

os.environ["MONGO_URI"] = "mongodb://127.0.0.1:27017"

from fastapi.testclient import TestClient

from app.main import app
from app.database import client as mongo_client


class MainIntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = cls.enterClassContext(TestClient(app))

    @classmethod
    def tearDownClass(cls):
        mongo_client.close()

    def test_existing_health_and_threat_routes_are_available_once(self):
        self.assertEqual(self.client.get("/api/health").status_code, 200)
        self.assertEqual(self.client.get("/").status_code, 200)
        response = self.client.get("/api/threats/scenarios")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()["scenarios"]), 7)
        registered = [
            route
            for included in app.routes
            for route in getattr(getattr(included, "original_router", None), "routes", [])
            if getattr(route, "path", None) == "/api/threats/scenarios"
        ]
        self.assertEqual(len(registered), 1)

    def test_frontend_cors_preflight(self):
        response = self.client.options(
            "/api/threats/dashboard/demo",
            headers={
                "Origin": "http://127.0.0.1:5173",
                "Access-Control-Request-Method": "GET",
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers["access-control-allow-origin"],
            "http://127.0.0.1:5173",
        )
