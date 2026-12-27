import unittest
from dataclasses import replace
from datetime import UTC, datetime, timedelta

from threat_engine import impact, sandstorm, sandworm, shield
from threat_engine.response import Action, Destination, assess
from threat_engine.schemas import EnvironmentalReading, ShieldSpecification, ThreatKind


class ResponseTests(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 1, 1, tzinfo=UTC)
        self.storm = self.weather(100)
        self.calm = self.weather(10)
        self.worm = self.seismic(100)
        self.quiet = self.seismic(10)
        self.row = impact.Exposure(operation_id="X", site_id="A", region_id="ND", active=True,
                                   personnel_count=4, active_harvester_count=2,
                                   extraction_tonnes_per_hour=120)
        self.device = shield.Shield(spec=ShieldSpecification("S", "A", 100, 100, False),
                                    available=True, rated_strength=100, remaining_kwh=80,
                                    power_kw=12, coverage_pct=100)

    def weather(self, level):
        row = EnvironmentalReading("ND", self.now, level, level, 1800 - level * 18)
        return sandstorm.predict([row], as_of=self.now)

    def seismic(self, level):
        row = sandworm.Observation("ND", self.now, level, level, level)
        return sandworm.predict([row], as_of=self.now).for_site("A")

    def report(self, storm=None, worm=None, device=None, duration=60, row=None, **kwargs):
        storm = storm or self.storm
        worm = worm or self.quiet
        protection = shield.assess(device or self.device, storm, worm=worm)
        comparison = impact.assess([row or self.row], storm=storm.prediction, worm=worm,
                                   storm_minutes=duration, worm_minutes=60, shields=[protection])
        return assess([storm.prediction, worm], detected_at=self.now, impact=comparison,
                      shield=protection, extraction_active=True, shield_active=False, **kwargs)

    def actions(self, report):
        return [a.action for a in (report.primary, *report.alternatives)]

    def test_normal(self):
        result = self.report(self.calm)
        self.assertEqual(result.primary.action, Action.CONTINUE)
        self.assertFalse(result.alerts)

    def test_moderate(self):
        result = self.report(self.weather(40))
        self.assertEqual(result.primary.action, Action.MONITOR)
        self.assertEqual(len(result.alerts), 1)

    def test_critical_priority(self):
        result = self.report()
        self.assertEqual(result.primary.action, Action.EVACUATE)
        self.assertEqual(result.operation_ids, ("X",))
        self.assertEqual(result.available_minutes, 0)
        self.assertEqual(result.consequences.unshielded.lost_tonnes, 120)
        self.assertIn(Action.SUSPEND, self.actions(result))
        priorities = [a.priority for a in (result.primary, *result.alternatives)]
        self.assertEqual(priorities, sorted(priorities))

    def test_full_shield(self):
        result = self.report(row=replace(self.row, personnel_count=0))
        self.assertEqual(result.primary.action, Action.SHIELD)
        self.assertIn("32 kWh", result.primary.explanation)
        self.assertFalse(self.device.spec.active)

    def test_insufficient_strength_and_energy(self):
        for change in (dict(rated_strength=50), dict(remaining_kwh=1), dict(available=False)):
            result = self.report(device=replace(self.device, **change))
            self.assertNotIn(Action.SHIELD, self.actions(result))
            self.assertTrue(result.uncertainties)

    def test_worm_only(self):
        result = self.report(self.calm, self.worm)
        self.assertNotIn(Action.SHIELD, self.actions(result))
        self.assertNotIn(Action.CONTINUE, self.actions(result))
        self.assertEqual(result.alerts[0].threat_kind, ThreatKind.SANDWORM)

    def test_simultaneous(self):
        result = self.report(worm=self.worm)
        self.assertEqual(len(result.alerts), 2)
        self.assertEqual(len({a.alert_id for a in result.alerts}), 2)
        self.assertNotIn(Action.CONTINUE, self.actions(result))
        self.assertIn(Action.SECURE, self.actions(result))
        self.assertNotIn(Action.SHIELD, [r.action for r in result.alerts[1].precautions])
        self.assertEqual(result.consequences.shielded.lost_tonnes, 120)

    def test_unknown_arrival_and_duration(self):
        f = replace(self.storm, prediction=replace(self.storm.prediction, arrival_minutes=None))
        result = self.report(f, duration=None)
        self.assertIsNone(result.available_minutes)
        self.assertIsNone(result.consequences.unshielded.lost_tonnes)
        self.assertNotIn(Action.SHIELD, self.actions(result))
        self.assertIn(Action.REQUEST, self.actions(result))

    def test_missing_information(self):
        for forecasts in ([], [self.quiet], [self.calm.prediction, self.quiet], [self.worm]):
            result = assess(forecasts, detected_at=self.now)
            self.assertEqual(result.primary.action, Action.REQUEST)
            self.assertNotIn(Action.CONTINUE, self.actions(result))

    def test_destination(self):
        for dest in (None, Destination("B", False, True), Destination("B", True, False),
                     Destination("A", True, True)):
            self.assertNotIn(Action.RELOCATE, self.actions(self.report(destination=dest)))
        result = self.report(destination=Destination("B", True, True))
        self.assertEqual(result.alternatives[0].destination_id, "B")

    def test_deterministic_and_duplicate(self):
        a = assess([self.worm, self.storm.prediction, self.worm], detected_at=self.now)
        b = assess([self.storm.prediction, self.worm], detected_at=self.now)
        self.assertEqual(a, b)
        self.assertEqual(len(a.alerts), 2)
        self.assertEqual(a.alerts[0].detected_at, self.now)
        self.assertEqual(a.alerts[0].site_id, "A")

    def test_future_warning_and_delay(self):
        f = replace(self.calm, prediction=replace(self.calm.prediction, arrival_minutes=60))
        result = self.report(f)
        self.assertIn(Action.REDUCE, self.actions(result))
        self.assertNotIn(Action.SUSPEND, self.actions(result))
        delayed = assess([f.prediction, self.quiet], detected_at=self.now + timedelta(minutes=35),
                         impact=result.consequences, extraction_active=True)
        self.assertEqual(delayed.available_minutes, 25)
        self.assertIn(Action.SUSPEND, self.actions(delayed))
        self.assertNotIn(Action.REDUCE, self.actions(delayed))

    def test_no_reactivation_or_stale_activation(self):
        comparison = self.report().consequences
        for active, delay in ((True, 0), (None, 0), (False, 10)):
            result = assess([self.storm.prediction, self.quiet], impact=comparison,
                            shield=shield.assess(self.device, self.storm), shield_active=active,
                            detected_at=self.now + timedelta(minutes=delay), extraction_active=True)
            self.assertNotIn(Action.SHIELD, self.actions(result))

    def test_invalid_context(self):
        for forecasts in ([self.worm, self.quiet],
                          [self.worm, replace(self.storm.prediction, region_id="EB")]):
            with self.assertRaises(ValueError):
                assess(forecasts, detected_at=self.now)
        with self.assertRaises(ValueError):
            assess([self.worm], detected_at=self.now.replace(tzinfo=None))
        with self.assertRaises(ValueError):
            assess([self.worm], detected_at=self.now, site_id="B")
