import json
import unittest

from fastapi.testclient import TestClient

from app.member3_threats.dev_app import app
from src.threat_engine import demo, regional, service

BASE = "/api/threats"
MAP_SITE_IDS = {
    "ND": "SP-743",
    "EB": "SP-762",
    "CB": "SP-742",
    "SR": "SP-765",
    "WE": "SP-748",
}


def payload(name="protected"):
    """Translate a real Phase 8 fixture independently of the HTTP adapter."""
    data = service.to_data(demo.snapshot(name))
    device = data.pop("device")
    data["shield"] = {**device.pop("spec"), **device}
    return data


class RouterTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = cls.enterClassContext(TestClient(app))

    def post(self, body):
        return self.client.post(BASE + "/simulate", json=body)

    def test_catalog(self):
        result = self.client.get(BASE + "/scenarios")
        self.assertEqual(result.status_code, 200)
        rows = result.json()["scenarios"]
        self.assertEqual(len(rows), 7)
        self.assertEqual(tuple(row["id"] for row in rows), demo.SCENARIOS)
        self.assertTrue(all(row["name"] and row["description"] for row in rows))

    def test_all_calculated_demos(self):
        for name in demo.SCENARIOS:
            with self.subTest(name=name):
                result = self.client.get(BASE + "/scenarios/" + name)
                self.assertEqual(result.status_code, 200)
                body = result.json()
                self.assertEqual(body["scenario_id"], name)
                self.assertEqual(body["label"], demo.LABEL)
                self.assertFalse(body["saved_to_database"])
                self.assertEqual(body["assessment"], service.to_data(demo.run(name)["assessment"]))

    def test_unknown_scenario(self):
        self.assertEqual(self.client.get(BASE + "/scenarios/unknown").status_code, 404)

    def test_complete_conversion_and_json(self):
        for name in demo.SCENARIOS:
            with self.subTest(name=name):
                result = self.post(payload(name))
                self.assertEqual(result.status_code, 200, result.text[:500])
                body = result.json()
                self.assertFalse(body["saved_to_database"])
                self.assertEqual(body["data_source"], "request_payload")
                self.assertEqual(body["assessment"], service.to_data(demo.run(name)["assessment"]))
                json.dumps(body, allow_nan=False)

    def test_minimal_and_empty_inventory(self):
        data = payload()
        for key in ("operations", "shield", "worm_minutes", "storm_minutes", "destination",
                    "storm_settings", "worm_settings", "load_settings", "disruption"):
            del data[key]
        for row in data["weather"] + data["signals"]:
            del row["region_id"]
        result = self.post(data).json()["assessment"]
        self.assertIsNone(result["shield"])
        self.assertIsNone(result["impact"]["unshielded"]["personnel_exposed"])
        self.assertIsNone(result["storm_minutes"])
        self.assertEqual(result, self.post(dict(data, operations=None)).json()["assessment"])
        empty = self.post(dict(data, operations=[])).json()["assessment"]
        self.assertEqual(empty["impact"]["unshielded"]["personnel_exposed"], 0)

    def test_context_inheritance_and_settings(self):
        data = payload("depleted")
        op = data["operations"][0]
        del op["site_id"], op["region_id"], data["shield"]["site_id"]
        op["personnel_ids"] = ["A", "B", "C", "D"]
        data["destination"] = dict(site_id="B", suitable=True, available=True)
        data["worm_settings"]["horizon_minutes"] = 30
        data["disruption"]["storm_fraction"] = 0.5
        result = self.post(data).json()["assessment"]
        self.assertEqual(result["shield"]["shielded"]["uptime_minutes"], 20)
        self.assertEqual(result["impact"]["shielded"]["lost_tonnes"], 40)
        self.assertEqual(len(result["worm_scores"]), 3)
        self.assertIn("B", [row["destination_id"] for row in result["alternatives"]])

    def test_invalid_inputs(self):
        for patch in (dict(site_id=" "), dict(region_id="WRONG"), dict(site_id="WRONG"),
                      dict(weather=[]), dict(signals=[]), dict(storm_minutes=True),
                      dict(extra=1), dict(worm_settings={"horizon_minutes": 31}),
                      dict(storm_settings={"weights": [0, 0, 0, 0]}),
                      dict(disruption={"storm_fraction": -0.5})):
            with self.subTest(patch=patch):
                self.assertEqual(self.post(dict(payload(), **patch)).status_code, 422)

    def test_measurements_and_identity(self):
        for group, key, value in (
            ("weather", "wind_speed_kmh", 151), ("weather", "visibility_m", -1),
            ("weather", "dust_density_pct", 101), ("signals", "seismic_index", True),
            ("signals", "region_id", "EB"), ("operations", "site_id", "B"),
            ("operations", "active_harvester_count", -1), ("shield", "site_id", "B"),
            ("shield", "remaining_kwh", 101), ("shield", "power_kw", 0),
        ):
            with self.subTest(group=group, key=key):
                data = payload()
                row = data[group] if group == "shield" else data[group][0]
                row[key] = value
                self.assertEqual(self.post(data).status_code, 422)

    def test_nonfinite(self):
        for number in (float("nan"), float("inf"), -float("inf")):
            data = payload()
            data["weather"][0]["wind_speed_kmh"] = number
            result = self.client.post(BASE + "/simulate", content=json.dumps(data),
                                      headers={"Content-Type": "application/json"})
            self.assertEqual(result.status_code, 422)

    def test_timestamps(self):
        for invalid in ("2026-01-01T12:00:00", "2026-01-01T11:00:00Z", 0):
            self.assertEqual(self.post(dict(payload(), as_of=invalid)).status_code, 422)
        for group in ("weather", "signals"):
            data = payload()
            data[group][-1]["observed_at"] = "2026-01-01T12:00:00"
            self.assertEqual(self.post(data).status_code, 422)
        data = payload()
        data["as_of"] = "2026-01-01T17:30:00+05:30"
        self.assertEqual(self.post(data).json()["assessment"]["as_of"], "2026-01-01T12:00:00+00:00")
        del data["signals"][2]
        self.assertEqual(self.post(data).status_code, 422)

    def test_openapi_and_swagger(self):
        paths = self.client.get("/openapi.json").json()["paths"]
        self.assertEqual(set(paths), {BASE + part for part in
                         ("/simulate", "/scenarios", "/scenarios/{scenario_id}",
                          "/regions/simulate", "/regions/demo", "/dashboard", "/dashboard/demo",
                          "/map/demo")})
        self.assertIn("422", paths[BASE + "/simulate"]["post"]["responses"])
        self.assertIn("404", paths[BASE + "/scenarios/{scenario_id}"]["get"]["responses"])
        self.assertIn("Swagger UI", self.client.get("/docs").text)

    def test_regional_demo(self):
        result = self.client.get(BASE + "/regions/demo")
        self.assertEqual(result.status_code, 200)
        body = result.json()
        self.assertIn("provisional", body["label"])
        self.assertFalse(body["saved_to_database"])
        expected = regional.assess(demo.regional_snapshots())
        self.assertEqual(body["assessment"], service.to_data(expected))
        json.dumps(body, allow_nan=False)

    def test_regional_post(self):
        a, b = payload("simultaneous"), payload("protected")
        b["site_id"] = b["shield"]["site_id"] = b["operations"][0]["site_id"] = "DEMO-B"
        b["operations"][0]["operation_id"] = "DEMO-Y"
        b["shield"]["shield_id"] = "DEMO-S2"
        result = self.client.post(BASE + "/regions/simulate", json={"sites": [a, b]})
        self.assertEqual(result.status_code, 200)
        data = result.json()["assessment"]
        self.assertEqual(len(data["regions"][0]["sites"]), 2)
        self.assertEqual(data["summary"]["avoided_tonnes"], 120)
        self.assertIsNone(data["summary"]["unshielded"]["personnel_exposed"])
        self.assertEqual(len(data["summary"]["alerts"]), 3)

    def test_regional_invalid_requests(self):
        a = payload()
        for sites in ([], [a, a], [dict(a, signals=[])], [dict(a, as_of="not-a-date")],
                      [dict(a, site_id="wrong")], [dict(a, region_id="wrong")]):
            result = self.client.post(BASE + "/regions/simulate", json={"sites": sites})
            self.assertEqual(result.status_code, 422)

    def test_dashboard_demo(self):
        url = BASE + "/dashboard/demo"
        data = self.client.get(url, params={"selected_region_id": "EB"}).json()
        self.assertFalse(data["saved_to_database"])
        self.assertIn("provisional", data["label"])
        self.assertEqual(data["dashboard"]["forecast"]["arrivalLabel"], "30m")
        self.assertEqual(len(data["map"]["unresolvedSiteIds"]), 5)
        self.assertEqual(self.client.get(url, params={"selected_site_id": "absent"}).status_code, 422)

    def test_map_demo_uses_supplied_site_ids(self):
        response = self.client.post(BASE + "/map/demo", json={"site_ids_by_region": MAP_SITE_IDS})
        self.assertEqual(response.status_code, 200, response.text)
        body = response.json()
        self.assertEqual(body["data_source"], "fictional_simulation")
        self.assertIn("synthetic", body["label"])
        self.assertEqual(
            {update["siteId"] for update in body["map"]["siteRiskUpdates"]},
            set(MAP_SITE_IDS.values()),
        )
        self.assertEqual(body["map"]["unresolvedSiteIds"], [])
        self.assertFalse(body["map"]["spatialEventDataAvailable"])

    def test_map_demo_rejects_missing_or_duplicate_site_ids(self):
        missing_region = dict(MAP_SITE_IDS)
        del missing_region["WE"]
        duplicate_site = dict(MAP_SITE_IDS, WE="SP-743")
        for mapping in (missing_region, duplicate_site):
            with self.subTest(mapping=mapping):
                result = self.client.post(
                    BASE + "/map/demo",
                    json={"site_ids_by_region": mapping},
                )
                self.assertEqual(result.status_code, 422)

    def test_dashboard_post(self):
        body = {"sites": [payload("depleted")], "selected_site_id": "DEMO-A",
                "known_map_site_ids": ["DEMO-A"], "visibility_reference_m": 1200}
        result = self.client.post(BASE + "/dashboard", json=body)
        self.assertEqual(result.status_code, 200)
        data = result.json()
        self.assertEqual(data["map"]["unresolvedSiteIds"], [])
        self.assertEqual(data["dashboard"]["chartScale"]["visibilityReferenceM"], 1200)
        self.assertEqual(data["dashboard"]["operationalImpact"]["shielded"]["lost_tonnes"], 80)
        self.assertIsNone(data["dashboard"]["alerts"][0]["status"])

    def test_dashboard_validation(self):
        body = {"sites": [payload()]}
        for change in (dict(sites=[]), dict(selected_region_id="EB"),
                       dict(visibility_reference_m=0), dict(known_map_site_ids=[" "])):
            self.assertEqual(self.client.post(BASE + "/dashboard", json=body | change).status_code, 422)
