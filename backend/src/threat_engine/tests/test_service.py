import csv
import json
import unittest
from dataclasses import replace
from datetime import datetime, timedelta, timezone

from threat_engine import demo, impact, response, sandstorm, sandworm, service, shield
from threat_engine.history import SAMPLE
from threat_engine.schemas import EnvironmentalReading, Severity, ThreatKind


class ServiceTests(unittest.TestCase):
    def test_phase_two_sample_without_events(self):
        with (SAMPLE / "observations.csv").open(encoding="utf-8") as stream:
            rows = [r for r in csv.DictReader(stream) if r["region_id"] == "ND"][:8]
        times = [datetime.fromisoformat(r["observed_at"]) for r in rows]
        weather = tuple(EnvironmentalReading("ND", t, float(r["wind_speed_kmh"]),
                        float(r["dust_density_pct"]), float(r["visibility_m"]))
                        for t, r in zip(times, rows))
        signals = tuple(sandworm.Observation("ND", t, float(r["seismic_index"]),
                        float(r["vibration_index"]), float(r["extraction_intensity_pct"]))
                        for t, r in zip(times, rows))
        result = service.assess(service.Snapshot(region_id="ND", site_id="DEMO-A",
                                as_of=times[-1], weather=weather, signals=signals))
        self.assertEqual(result.storm.prediction.issued_at, result.worm.issued_at)
        self.assertEqual(result.current_weather, weather[-1])

    def test_normal_and_forecast_grid(self):
        s = demo.snapshot("normal")
        result = service.assess(s)
        self.assertEqual(result.current_weather, s.weather[-1])
        self.assertEqual(result.current_signals, s.signals[-1])
        self.assertEqual(result.primary.action, response.Action.CONTINUE)
        self.assertEqual(result.alerts, ())
        self.assertEqual(len(result.storm.timeline), 17)
        self.assertEqual([r.observed_at for r in result.hourly],
                         [s.as_of + timedelta(hours=i) for i in range(5)])
        self.assertEqual(result.impact.unshielded.lost_tonnes, 0)

    def test_approaching_unknown_duration(self):
        s = demo.snapshot("approaching")
        result = service.assess(s)
        self.assertEqual(result.storm.prediction.arrival_minutes, 30)
        self.assertEqual(result.available_minutes, 30)
        self.assertTrue(result.shield.conditional)
        self.assertEqual(result.shield.window_minutes, 240)
        self.assertIsNone(result.impact.unshielded.lost_tonnes)
        self.assertTrue(result.uncertainties)
        known = service.assess(replace(s, storm_minutes=60))
        self.assertEqual(known.shield.window_minutes, 90)
        self.assertEqual(known.shield.shielded.required_kwh, 18)
        self.assertEqual(known.impact.unshielded.downtime_minutes, 60)

    def test_protected_vs_depleted(self):
        good = service.assess(demo.snapshot("protected"))
        poor = service.assess(demo.snapshot("depleted"))
        self.assertEqual(good.storm.prediction.severity, Severity.CRITICAL)
        self.assertEqual(good.storm, poor.storm)
        self.assertEqual(good.impact.unshielded.lost_tonnes, 120)
        self.assertEqual(good.impact.shielded.lost_tonnes, 0)
        self.assertEqual(poor.shield.shielded.uptime_minutes, 20)
        self.assertEqual(poor.impact.shielded.lost_tonnes, 80)
        self.assertIn(response.Action.SHIELD, [a.action for a in good.alternatives])
        self.assertNotIn(response.Action.SHIELD, [a.action for a in poor.alternatives])

    def test_critical_worm(self):
        result = service.assess(demo.snapshot("worm"))
        self.assertEqual(result.worm.severity, Severity.CRITICAL)
        self.assertEqual(result.worm.arrival_minutes, 0)
        self.assertEqual(result.alerts[0].threat_kind, ThreatKind.SANDWORM)
        self.assertEqual(result.impact.unshielded, result.impact.shielded)
        self.assertEqual(result.primary.action, response.Action.EVACUATE)

    def test_simultaneous_matches_direct_pipeline(self):
        s = demo.snapshot("simultaneous")
        result = service.assess(s)
        storm = sandstorm.predict(s.weather, as_of=s.as_of)
        worm = sandworm.predict(s.signals, as_of=s.as_of).for_site(s.site_id)
        protection = shield.assess(s.device, storm, duration_minutes=60, worm=worm)
        losses = impact.assess(s.operations, storm=storm.prediction, worm=worm, storm_minutes=60,
                               worm_minutes=60, shields=[protection])
        advice = response.assess([storm.prediction, worm], detected_at=s.as_of,
                                 site_id=s.site_id, impact=losses, shield=protection,
                                 extraction_active=True, shield_active=False)
        self.assertEqual((result.storm, result.worm, result.shield, result.impact),
                         (storm, worm, protection, losses))
        self.assertEqual((result.primary, result.alternatives, result.alerts),
                         (advice.primary, advice.alternatives, advice.alerts))
        self.assertEqual(len(result.alerts), 2)
        self.assertEqual(result.impact.shielded.lost_tonnes, 120)
        self.assertEqual(result.impact.unshielded.personnel_exposed, 4)
        for alert in result.alerts:
            self.assertEqual((alert.region_id, alert.site_id, alert.detected_at),
                             (s.region_id, s.site_id, s.as_of))

    def test_missing_vs_empty(self):
        s = demo.snapshot("missing")
        result = service.assess(s)
        self.assertEqual(result.primary.action, response.Action.REQUEST)
        self.assertIsNone(result.impact.unshielded.personnel_exposed)
        data = json.loads(service.to_json(result))
        self.assertIsNone(data["impact"]["shielded"]["lost_tonnes"])
        empty = service.assess(replace(s, operations=()))
        self.assertEqual(empty.impact.unshielded.personnel_exposed, 0)

    def test_missing_shield(self):
        result = service.assess(replace(demo.snapshot("protected"), device=None))
        self.assertIsNone(result.shield)
        self.assertIsNone(result.impact.shielded.lost_tonnes)
        self.assertEqual(result.impact.unshielded.lost_tonnes, 120)

    def test_repeatable_json(self):
        for name in demo.SCENARIOS:
            with self.subTest(name=name):
                first = service.to_json(demo.run(name))
                self.assertEqual(first, service.to_json(demo.run(name)))
                data = json.loads(first)
                self.assertIn("Fictional", data["label"])
                self.assertIn("seismic", data["assessment"]["worm_contributions"])
                self.assertIsInstance(data["assessment"]["primary"]["priority"], int)
                self.assertTrue(data["assessment"]["as_of"].endswith("+00:00"))

    def test_time_and_scope_validation(self):
        s = demo.snapshot("normal")
        for changes in (dict(region_id="EB"), dict(site_id="B"), dict(weather=()),
                        dict(signals=s.signals[:-1]), dict(as_of=s.as_of.replace(tzinfo=None)),
                        dict(weather=s.weather[::2]), dict(storm_minutes=True),
                        dict(operations=(replace(s.operations[0], site_id="B"),)),
                        dict(signals=(replace(s.signals[0], region_id="EB"),) + s.signals[1:])):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                service.assess(replace(s, **changes))
        local = s.as_of.astimezone(timezone(timedelta(hours=5, minutes=30)))
        self.assertEqual(service.assess(s), service.assess(replace(s, as_of=local)))

    def test_custom_settings(self):
        s = replace(demo.snapshot("worm"), worm_settings=sandworm.Settings(horizon_minutes=30),
                    disruption=impact.Settings(worm_fraction=0.5))
        result = service.assess(s)
        self.assertEqual(len(result.worm_scores), 3)
        self.assertEqual(result.impact.unshielded.lost_tonnes, 60)
