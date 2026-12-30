import os
import unittest

os.environ["MONGO_URI"] = "mongodb://127.0.0.1:27017"

from fastapi.testclient import TestClient

from app import database


class MainIntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        from app.main import app

        cls.app = app
        cls.client = cls.enterClassContext(TestClient(cls.app))

    def test_existing_health_and_threat_routes_are_available_once(self):
        self.assertEqual(self.client.get("/api/health").status_code, 200)
        self.assertEqual(self.client.get("/").status_code, 200)
        response = self.client.get("/api/threats/scenarios")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()["scenarios"]), 7)
        registered = []
        for included in self.app.routes:
            if getattr(included, "path", None) == "/api/threats/scenarios":
                registered.append(included)
            else:
                router = getattr(included, "original_router", None)
                registered.extend(
                    route
                    for route in getattr(router, "routes", [])
                    if getattr(route, "path", None) == "/api/threats/scenarios"
                )
        self.assertEqual(len(registered), 1)

    def test_api_routes_share_the_configured_test_database(self):
        from app import machinery_routes, maintenance_routes, threat_routes, water_routes

        for route_module in (
            machinery_routes,
            maintenance_routes,
            threat_routes,
            water_routes,
        ):
            with self.subTest(route_module=route_module.__name__):
                self.assertIs(route_module.db, database.db)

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
