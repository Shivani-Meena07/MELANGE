import unittest
from dataclasses import replace
from datetime import UTC, datetime

from threat_engine.evaluate_worm import score
from threat_engine.sandworm import Factors, Observation, Settings, STEP, predict
from threat_engine.schemas import SandwormPrediction, Severity


class WormTests(unittest.TestCase):
    now = datetime(2026, 1, 1, 12, tzinfo=UTC)

    def rows(self, levels):
        return [Observation("SR", self.now - STEP * (len(levels) - 1 - i), x, x, x)
                for i, x in enumerate(levels)]

    def test_low_and_unknown(self):
        for levels in ([8] * 8, [10, 40], [25]):
            f = predict(self.rows(levels), as_of=self.now)
            self.assertIsNone(f.arrival_minutes)
            self.assertEqual(len(set(f.scores)), 1)
        self.assertEqual(predict(self.rows([8]), as_of=self.now).severity, Severity.LOW)

    def test_rise_and_horizon(self):
        rows = self.rows([12, 20, 28, 36])
        f = predict(rows, as_of=self.now)
        self.assertEqual(len(f.scores), 5)
        self.assertGreater(f.contributions.trend, 0)
        self.assertAlmostEqual(sum(f.contributions), f.risk_score.points, places=2)
        self.assertTrue(all(0 <= x <= 100 for x in f.scores))
        self.assertEqual(f.arrival_minutes, 45)
        short = predict(rows, as_of=self.now, settings=Settings(horizon_minutes=30))
        self.assertEqual(short.scores, f.scores[:3])
        self.assertIsNone(short.arrival_minutes)

    def test_shutdown_residual(self):
        rows = self.rows([90] * 8)
        rows[-1] = Observation("SR", self.now, 90, 0, 0)
        f = predict(rows, as_of=self.now)
        self.assertEqual(f.arrival_minutes, 0)
        self.assertGreater(f.contributions.exposure, 0)
        self.assertGreater(f.risk_score.points, predict(rows[-1:], as_of=self.now).risk_score.points)
        self.assertEqual(f.contributions.extraction, 0)
        self.assertGreater(f.scores[-1], 40)

    def test_boundaries_and_weights(self):
        for x, label in [(0, "Low"), (24.99, "Low"), (25, "Moderate"), (49.99, "Moderate"),
                         (50, "High"), (79.99, "High"), (80, "Critical"), (100, "Critical")]:
            self.assertEqual(Settings().severity(x).value, label)
        cfg = Settings(weights=Factors(1, 0, 0, 0, 0), thresholds=(10, 30, 40))
        self.assertEqual(predict(self.rows([40]), as_of=self.now, settings=cfg).severity,
                         Severity.CRITICAL)

    def test_reproducible_and_site_independent(self):
        rows = self.rows([10, 20, 30])
        f = predict(rows, as_of=self.now)
        self.assertEqual(f, predict(rows, as_of=self.now))
        self.assertIsInstance(f.for_site("A"), SandwormPrediction)
        self.assertEqual(f.for_site("A").risk_score, f.for_site("B").risk_score)
        with self.assertRaises(ValueError):
            f.for_site("")

    def test_invalid_input(self):
        a, b, c = self.rows([10, 20, 30])
        for rows in ([], [a, c], [c, b], [c, c], [b, replace(c, region_id="ND")],
                     [c, replace(c, observed_at=self.now + STEP)], [b], [None]):
            with self.subTest(rows=rows), self.assertRaises(ValueError):
                predict(rows, as_of=self.now)
        for x in (-1, 101, True, float("nan"), float("inf")):
            with self.assertRaises(ValueError):
                replace(c, seismic_index=x)
        with self.assertRaises(ValueError):
            replace(c, observed_at=self.now.replace(tzinfo=None))
        for args in (dict(horizon_minutes=14), dict(horizon_minutes=0),
                     dict(weights=Factors(1, 1, 0, 0, 0)), dict(thresholds=(25, 25, 80))):
            with self.assertRaises(ValueError):
                Settings(**args)

    def test_evaluation_exclusions(self):
        base = predict(self.rows([10]), as_of=self.now)
        forecasts = [replace(base, issued_at=self.now + i * STEP, arrival_minutes=15)
                     for i in (-2, -1, 0, 1, 5)]
        result = score(forecasts, {"SR": [(self.now, self.now + STEP)]}, bool)
        self.assertEqual(result, dict(eligible=3, hits=2, false_alarms=1, detected=1,
                                      missed=0, median_lead=30, eta_mae=7.5))
