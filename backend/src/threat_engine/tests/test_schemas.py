"""Run from backend/src with python -B -m unittest discover -s threat_engine/tests."""

import unittest
from dataclasses import FrozenInstanceError, replace
from datetime import UTC, datetime

from threat_engine.schemas import (
    EnvironmentalReading, OperationalExposure, Region, ResponseRecommendation,
    SandstormPrediction, SandwormPrediction, Severity, ShieldSpecification,
    SimulatedRiskScore, ThreatKind,
)


class SchemaTests(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 1, 1, tzinfo=UTC)
        self.common = dict(
            prediction_id="P-1", region_id="R-1", issued_at=self.now,
            risk_score=SimulatedRiskScore(75), severity=Severity.HIGH,
        )

    def test_region_id_is_opaque_and_immutable(self):
        region = Region("team.region-7", "Northern Dunes")
        with self.assertRaises(FrozenInstanceError):
            region.region_id = "R-2"
        for invalid in ("", " R-1", "Northern Dunes", None):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                replace(region, region_id=invalid)

    def test_readings_use_physical_units(self):
        reading = EnvironmentalReading("R-1", self.now, 120, 100, 420)
        self.assertEqual(reading.visibility_m, 420)
        for change in (dict(wind_speed_kmh=-1), dict(dust_density_pct=101),
                       dict(visibility_m=float("nan")), dict(observed_at=datetime(2026, 1, 1))):
            with self.subTest(change=change), self.assertRaises(ValueError):
                replace(reading, **change)

    def test_score_bounds(self):
        for points in (0, 0.5, 100):
            self.assertEqual(SimulatedRiskScore(points).points, points)
        for invalid in (-1, 100.1, float("inf"), float("nan"), True, "90"):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                SimulatedRiskScore(invalid)

    def test_storm_and_worm_validate_common_fields(self):
        storm = SandstormPrediction(**self.common, peak_wind_kmh=120, minimum_visibility_m=0)
        worm = SandwormPrediction(**self.common, site_id="SP-742", arrival_minutes=0)
        self.assertIsNone(storm.arrival_minutes)
        self.assertEqual(worm.arrival_minutes, 0)
        for prediction in (storm, worm):
            for change in (dict(risk_score=0.75), dict(severity="High"),
                           dict(arrival_minutes=-1), dict(arrival_minutes=1.5),
                           dict(issued_at=self.now.replace(tzinfo=None))):
                with self.subTest(prediction=prediction, change=change), self.assertRaises(ValueError):
                    replace(prediction, **change)
        with self.assertRaises(ValueError):
            replace(storm, minimum_visibility_m=-1)
        with self.assertRaises(ValueError):
            replace(worm, site_id="")

    def test_shield(self):
        shield = ShieldSpecification("S-1", "SP-742", 100, 50, False)
        for change in (dict(integrity_pct=101), dict(active=1), dict(energy_capacity_kwh=-1)):
            with self.subTest(change=change), self.assertRaises(ValueError):
                replace(shield, **change)

    def test_exposure(self):
        exposure = OperationalExposure("EX-04", "SP-742", "R-1", 0, 0, 0)
        for change in (dict(personnel_count=True), dict(active_harvester_count=1.5),
                       dict(personnel_count=-1), dict(extraction_tonnes_per_hour=-1)):
            with self.subTest(change=change), self.assertRaises(ValueError):
                replace(exposure, **change)

    def test_recommendation(self):
        response = ResponseRecommendation(
            "REC-1", "P-1", ThreatKind.SANDSTORM, "Pause", "Poor visibility", ("EX-04",)
        )
        for change in (dict(operation_ids=("A", "A")), dict(operation_ids=["A"]),
                       dict(operation_ids=("",)), dict(reason=" "), dict(threat_kind="storm")):
            with self.subTest(change=change), self.assertRaises(ValueError):
                replace(response, **change)
