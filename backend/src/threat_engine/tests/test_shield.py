import unittest
from dataclasses import replace
from datetime import UTC, datetime

from threat_engine import sandstorm, sandworm
from threat_engine.schemas import EnvironmentalReading, ShieldSpecification, ThreatKind
from threat_engine.shield import LoadSettings, Shield, assess


class ShieldTests(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 1, 1, tzinfo=UTC)
        self.reading = EnvironmentalReading("ND", self.now, 100, 50, 500)
        self.storm = sandstorm.predict([self.reading], as_of=self.now)
        self.shield = Shield(spec=ShieldSpecification("S1", "A", 100, 100, False),
                             available=True, rated_strength=100, remaining_kwh=60,
                             power_kw=12, coverage_pct=100)

    def test_adequate_and_no_activation(self):
        result = assess(self.shield, self.storm, duration_minutes=60)
        self.assertTrue(result.storm_window_protected)
        self.assertFalse(result.conditional)
        self.assertFalse(self.shield.spec.active)
        self.assertIsNone(result.concurrent_worm_risk)
        self.assertEqual(result.unshielded.mean_residual_load, 85)
        self.assertEqual(result.unshielded.consumed_kwh, 0)
        self.assertEqual(result.shielded.mean_residual_load, 0)
        self.assertEqual(result.shielded.energy_margin_kwh, 48)
        self.assertEqual(result.shielded.strength_margin, 15)

    def test_insufficient_strength_and_integrity(self):
        for weak in (replace(self.shield, rated_strength=60),
                     replace(self.shield, spec=replace(self.shield.spec, integrity_pct=60))):
            result = assess(weak, self.storm)
            self.assertFalse(result.storm_window_protected)
            self.assertEqual(result.shielded.effective_strength, 60)
            self.assertEqual(result.shielded.mean_residual_load, 25)
            self.assertEqual(result.shielded.strength_margin, -25)

    def test_partial_interval_depletion(self):
        result = assess(replace(self.shield, remaining_kwh=4), self.storm, duration_minutes=30)
        self.assertFalse(result.storm_window_protected)
        on = result.shielded
        self.assertEqual(on.uptime_minutes, 20)
        self.assertEqual(on.energy_margin_kwh, -2)
        self.assertEqual(on.consumed_kwh, 4)
        self.assertEqual(on.intervals[-1].powered_minutes, 5)
        self.assertAlmostEqual(on.mean_residual_load, 85 / 3)
        self.assertEqual(on.peak_residual_load, 85)

    def test_exact_boundaries(self):
        shield = replace(self.shield, rated_strength=85, remaining_kwh=0.1, power_kw=0.3)
        result = assess(shield, self.storm, duration_minutes=20)
        self.assertTrue(result.storm_window_protected)
        self.assertEqual(result.shielded.strength_margin, 0)
        self.assertEqual(result.shielded.energy_margin_kwh, 0)
        self.assertEqual(result.shielded.intervals[-1].minutes, 5)

    def test_unavailable_zero_coverage_and_unsupported(self):
        for change in (dict(available=False), dict(coverage_pct=0), dict(remaining_kwh=0),
                       dict(supported=frozenset()), dict(rated_strength=0)):
            result = assess(replace(self.shield, **change), self.storm)
            self.assertFalse(result.storm_window_protected)
            self.assertEqual(result.shielded.consumed_kwh, 0)
            self.assertEqual(result.shielded.mean_residual_load, 85)

    def test_partial_coverage_caps_protection(self):
        result = assess(replace(self.shield, rated_strength=200, coverage_pct=50), self.storm)
        self.assertFalse(result.storm_window_protected)
        self.assertEqual(result.shielded.mean_residual_load, 42.5)

    def test_conditional_window(self):
        for duration in (None, 300):
            result = assess(self.shield, self.storm, duration_minutes=duration)
            self.assertTrue(result.conditional)
            self.assertEqual(result.window_minutes, 240)
            self.assertEqual(result.shielded.required_kwh, 48)
            self.assertEqual(len(result.shielded.intervals), 16)

    def test_worm_limitation(self):
        worm = sandworm.predict([sandworm.Observation("ND", self.now, 100, 100, 100)],
                                as_of=self.now).for_site("A")
        result = assess(self.shield, self.storm, worm=worm)
        self.assertTrue(result.concurrent_worm_risk)
        self.assertIn("Sandworm protection unsupported.", result.reasons)
        self.assertEqual(result.shielded, assess(self.shield, self.storm).shielded)
        declared = replace(self.shield, supported=frozenset(ThreatKind))
        self.assertTrue(any("unmodeled" in r for r in assess(declared, self.storm, worm=worm).reasons))
        with self.assertRaises(ValueError):
            assess(self.shield, self.storm, worm=replace(worm, site_id="B"))

    def test_load_uses_conditions_only(self):
        changed = replace(self.storm, prediction=replace(
            self.storm.prediction, risk_score=sandstorm.SimulatedRiskScore(0)))
        self.assertEqual(assess(self.shield, changed), assess(self.shield, self.storm))
        result = assess(self.shield, changed, settings=LoadSettings(wind_weight=0))
        self.assertEqual(result.unshielded.mean_residual_load, 50)

    def test_invalid(self):
        for change in (dict(remaining_kwh=101), dict(power_kw=0), dict(coverage_pct=-1),
                       dict(rated_strength=float("nan")), dict(available=1),
                       dict(supported=frozenset({"sandstorm"}))):
            with self.subTest(change=change), self.assertRaises(ValueError):
                replace(self.shield, **change)
        for duration in (0, -10, True, 3.5):
            with self.assertRaises(ValueError):
                assess(self.shield, self.storm, duration_minutes=duration)
        with self.assertRaises(ValueError):
            LoadSettings(wind_weight=2)
        with self.assertRaises(ValueError):
            assess(self.shield, replace(self.storm, timeline=self.storm.timeline[1:]))
