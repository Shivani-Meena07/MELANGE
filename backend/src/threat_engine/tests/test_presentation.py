import json
import unittest
from dataclasses import replace
from datetime import datetime, timedelta, timezone
from unittest.mock import patch

from threat_engine import demo, presentation, regional, service


class PresentationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.batch = regional.assess(demo.regional_snapshots())

    def test_projection_scopes_and_no_recomputation(self):
        with patch.object(service, "assess", side_effect=AssertionError("recomputed")):
            result = presentation.project(self.batch, selected_region_id="EB")
        json.dumps(result, allow_nan=False)
        d = result["dashboard"]
        self.assertEqual(d["selectedSiteId"], "PROVISIONAL-EB-1")
        self.assertEqual(d["regionName"], "Eastern Basin")
        self.assertEqual(d["priorityAction"]["siteId"], d["selectedSiteId"])
        self.assertEqual(d["operationalImpact"]["unshielded"]["lost_tonnes"], 120)
        self.assertEqual(d["selectedRegionTotals"]["unshielded"]["lost_tonnes"], 120)
        self.assertEqual(d["portfolioTotals"]["unshielded"]["lost_tonnes"], 480)
        self.assertEqual(d["portfolioTotals"]["avoidedTonnes"], 240)
        self.assertTrue(d["alternativeActions"])
        self.assertTrue(d["shieldAssessment"]["storm_window_protected"])

    def test_selection(self):
        for kwargs in (dict(selected_site_id="missing"), dict(selected_region_id="unknown"),
                       dict(selected_region_id="ND", selected_site_id="PROVISIONAL-EB-1")):
            with self.assertRaises(ValueError):
                presentation.project(self.batch, **kwargs)
        d = presentation.project(self.batch, selected_site_id="PROVISIONAL-SR-1")["dashboard"]
        self.assertEqual(d["selectedRegionId"], "SR")
        self.assertEqual(d["forecast"]["arrivalLabel"], "Unknown")
        self.assertEqual(d["forecast"]["wormArrivalLabel"], "Now")

    def test_timeline(self):
        d = presentation.project(self.batch, selected_region_id="EB")["dashboard"]
        self.assertEqual(len(d["forecastStats"]), 4)
        self.assertEqual([r["label"] for r in d["forecastTimeline"]], ["NOW", "+1H", "+2H", "+3H", "+4H"])
        now = d["forecastTimeline"][0]
        self.assertEqual((now["wind"], now["dust"], now["visibilityM"], now["visibility"]),
                         (40, 40, 1080, 60))
        self.assertEqual(d["forecast"]["arrivalMinutes"], 30)
        self.assertEqual(d["forecastTimeline"][-1]["visibilityM"], 552.06)

    def test_high_wind(self):
        s = demo.snapshot("normal")
        weather = tuple(replace(row, wind_speed_kmh=120) for row in s.weather)
        d = presentation.project(regional.assess([replace(s, weather=weather)]))["dashboard"]
        self.assertEqual(d["forecast"]["windSpeedKmh"], 120)
        self.assertEqual(d["forecastTimeline"][0]["wind"], 120)
        self.assertEqual(d["chartScale"]["windMaxKmh"], 150)

    def test_visibility_reference(self):
        self.assertEqual(presentation.visibility_index(0), 0)
        self.assertEqual(presentation.visibility_index(2000), 100)
        self.assertEqual(presentation.visibility_index(900), 50)
        self.assertEqual(presentation.visibility_index(900, 1000), 90)
        for ref in (0, -1, float("nan"), float("inf"), True):
            with self.assertRaises(ValueError):
                presentation.project(self.batch, visibility_reference_m=ref)

    def test_formats(self):
        for value, label in ((0, "Now"), (None, "Unknown"), (30, "30m"), (60, "1h"), (135, "2h 15m")):
            self.assertEqual(presentation.format_arrival(value), label)
        local = datetime(2026, 1, 2, 1, 30, tzinfo=timezone(timedelta(hours=5, minutes=30)))
        self.assertEqual(presentation.format_timestamp(local), "20:00 · 01 Jan UTC")
        with self.assertRaises(ValueError):
            presentation.format_timestamp(local.replace(tzinfo=None))

    def test_zones_and_alerts(self):
        d = presentation.project(self.batch)["dashboard"]
        self.assertEqual(len(d["threatZones"]), 5)
        zones = {z["regionId"]: z for z in d["threatZones"]}
        self.assertEqual(zones["SR"]["risk"], 85)
        self.assertEqual(zones["SR"]["stormRisk"], 8.5)
        self.assertEqual(zones["WE"]["arrival"], "Unknown")
        self.assertEqual(len(d["alerts"]), 5)
        for a in d["alerts"]:
            self.assertIsNone(a["status"])
            self.assertEqual(a["recordType"], "prediction")
            self.assertTrue(a["detectedAt"].endswith("+00:00"))
            self.assertEqual(a["detected"], "12:00 · 01 Jan UTC")
            self.assertTrue(a["precautions"])

    def test_map_exact_ids_and_severity(self):
        overlay = presentation.build_map_overlay(self.batch, ["PROVISIONAL-ND-1", "provisional-eb-1"])
        self.assertEqual(len(overlay["unresolvedSiteIds"]), 4)
        self.assertFalse(overlay["spatialEventDataAvailable"])
        updates = {row["regionId"]: row for row in overlay["siteRiskUpdates"]}
        self.assertEqual(updates["ND"]["severity"], "Critical")
        self.assertEqual(updates["ND"]["arrivalMinutes"], 0)
        self.assertEqual(updates["EB"]["environmentalRiskLevel"], 46.5)
        self.assertEqual(updates["SR"]["environmentalRiskLevel"], 85)
        for group in self.batch.regions:
            row = updates[group.region_id]
            self.assertEqual(row["siteId"], group.sites[0].site_id)
            self.assertEqual(row["environmentalRiskLevel"], max(row["stormRiskIndex"], row["wormRiskIndex"]))
            self.assertFalse({"x", "z", "radius", "active", "position"} & row.keys())

    def test_missing_state(self):
        s = replace(demo.snapshot("missing"), device=None)
        d = presentation.project(regional.assess([s]))["dashboard"]
        for key in ("responsePlans", "personnelRecords", "machineryTelemetry", "shieldActive",
                    "shieldAssessment", "safetyZones"):
            self.assertIsNone(d[key])
        self.assertIsNone(d["portfolioTotals"]["unshielded"]["personnel_exposed"])
        self.assertTrue(d["uncertainties"])
