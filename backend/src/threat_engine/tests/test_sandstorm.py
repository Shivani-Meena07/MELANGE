import unittest
from dataclasses import replace
from datetime import UTC, datetime

from threat_engine.evaluate_storm import evaluate
from threat_engine.sandstorm import STEP, Settings, predict
from threat_engine.schemas import EnvironmentalReading, SandstormPrediction, Severity


class StormTests(unittest.TestCase):
    now = datetime(2026, 1, 1, 12, tzinfo=UTC)

    def readings(self, levels):
        return [EnvironmentalReading("ND", self.now - STEP * (len(levels) - i - 1),
                                     x, x, 1800 - 18 * x) for i, x in enumerate(levels)]

    def forecast(self, levels):
        return predict(self.readings(levels), as_of=self.now)

    def test_normal(self):
        f = self.forecast([20] * 5)
        self.assertIsInstance(f.prediction, SandstormPrediction)
        self.assertEqual(f.prediction.severity, Severity.LOW)
        self.assertIsNone(f.prediction.arrival_minutes)
        self.assertEqual(f.scores, (17.,) * 17)

    def test_worsening_first_crossing(self):
        f = self.forecast([20, 25, 30, 35, 40])
        self.assertEqual(f.prediction.severity, Severity.MODERATE)
        self.assertAlmostEqual(sum(f.contributions), f.prediction.risk_score.points, places=2)
        self.assertEqual(f.prediction.arrival_minutes, 30)
        self.assertTrue(all(x < 50 for x in f.scores[:2]))
        self.assertGreaterEqual(f.scores[2], 50)

    def test_current_and_recovery(self):
        f = self.forecast([95, 90, 85, 80, 75])
        self.assertEqual(f.prediction.arrival_minutes, 0)
        self.assertEqual(f.contributions[-1], 0)
        self.assertLess(f.scores[-1], f.scores[0])
        self.assertIsNone(self.forecast([65, 60, 55, 50, 45]).prediction.arrival_minutes)

    def test_boundaries_and_configuration(self):
        for value, level in [(0, "Low"), (24.99, "Low"), (25, "Moderate"), (49.99, "Moderate"),
                             (50, "High"), (79.99, "High"), (80, "Critical"), (100, "Critical")]:
            self.assertEqual(Settings().severity(value).value, level)
        f = predict(self.readings([40]), as_of=self.now,
                    settings=Settings(weights=(1, 0, 0, 0), thresholds=(20, 40, 70)))
        self.assertEqual(f.prediction.arrival_minutes, 0)

    def test_missing_history(self):
        with self.assertRaises(ValueError):
            self.forecast([])
        for levels in ([15], [5, 40]):
            f = self.forecast(levels)
            self.assertIsNone(f.prediction.arrival_minutes)
            self.assertEqual(len(set(f.scores)), 1)
        self.assertEqual(self.forecast([100]).prediction.arrival_minutes, 0)

    def test_invalid_inputs_and_future_cutoff(self):
        a, b, c = self.readings([10, 20, 30])
        for rows in ([a, c], [c, b, a], [c, c], [b, replace(c, region_id="EB")],
                     [replace(c, wind_speed_kmh=151)], [replace(c, visibility_m=2001)],
                     [None], [b], [c, replace(c, observed_at=self.now + STEP)]):
            with self.subTest(rows=rows), self.assertRaises(ValueError):
                predict(rows, as_of=self.now)
        with self.assertRaises(ValueError):
            predict([c], as_of=self.now.replace(tzinfo=None))
        with self.assertRaises(ValueError):
            Settings(weights=(1, -1, 0, 1))
        with self.assertRaises(ValueError):
            Settings(thresholds=(25, 25, 80))

    def test_bounds_and_hourly(self):
        for levels in ([0, 50, 100], [100, 50, 0]):
            f = self.forecast(levels)
            self.assertEqual(len(f.timeline), 17)
            self.assertEqual([r.observed_at for r in f.hourly],
                             [self.now + STEP * 4 * i for i in range(5)])
            self.assertEqual(f.prediction.peak_wind_kmh, max(r.wind_speed_kmh for r in f.timeline))
            self.assertEqual(f.prediction.minimum_visibility_m, min(r.visibility_m for r in f.timeline))
            for r, score in zip(f.timeline, f.scores, strict=True):
                self.assertTrue(0 <= r.wind_speed_kmh <= 150)
                self.assertTrue(0 <= r.dust_density_pct <= 100)
                self.assertTrue(0 <= r.visibility_m <= 2000)
                self.assertTrue(0 <= score <= 100)

    def test_retrospective_counting(self):
        events = {"ND": [(self.now, self.now + STEP)]}
        rows = [("ND", self.now + i * STEP, 15) for i in (-2, -1, 0, 1, 17)]
        metrics = evaluate(rows, events, lambda eta: eta is not None)
        self.assertEqual(metrics["eligible"], 3)
        self.assertEqual(metrics["detected"], 1)
        self.assertEqual(metrics["false_alarms"], 1)
        self.assertEqual(metrics["median_lead_minutes"], 30)
