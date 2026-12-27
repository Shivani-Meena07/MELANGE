import csv
import unittest
from datetime import datetime, timedelta
from pathlib import Path
from tempfile import TemporaryDirectory

from threat_engine.history import SAMPLE, START, STEP, generate
from threat_engine.schemas import Severity


def rows(folder, name):
    with (folder / name).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream))


class HistoryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        temp = TemporaryDirectory(dir=SAMPLE.parent)
        cls.addClassCleanup(temp.cleanup)
        cls.folder = Path(temp.name)
        generate(cls.folder)
        cls.obs = rows(cls.folder, "observations.csv")
        cls.events = rows(cls.folder, "events.csv")

    def test_reproducible_sample_and_seed(self):
        other = self.folder / "another"
        generate(other, seed=43)
        for name in ("observations.csv", "events.csv"):
            original = (self.folder / name).read_text()
            self.assertEqual(original, (SAMPLE / name).read_text())
            self.assertNotEqual(original, (other / name).read_text())

    def test_custom_length(self):
        other = self.folder / "short"
        generate(other, days=1)
        self.assertEqual(rows(other, "observations.csv"), self.obs[:480])
        with self.assertRaises(ValueError):
            generate(other, days=0)

    def test_chronology_and_coverage(self):
        times = [datetime.fromisoformat(r["observed_at"]) for r in self.obs]
        self.assertEqual(times, sorted(times))
        self.assertEqual({r["region_id"] for r in self.obs}, {"ND", "EB", "SR", "WE", "CB"})
        for region in ("ND", "EB", "SR", "WE", "CB"):
            self.assertEqual([t for t, r in zip(times, self.obs) if r["region_id"] == region],
                             [START + i * timedelta(minutes=15) for i in range(672)])
        starts = [r["started_at"] for r in self.events]
        self.assertEqual(starts, sorted(starts))

    def test_observation_fields_and_ranges(self):
        indices = {"dust_density_pct", "seismic_index", "vibration_index", "extraction_intensity_pct"}
        self.assertEqual(set(self.obs[0]), indices | {"region_id", "observed_at", "wind_speed_kmh",
                                                      "wind_direction_deg", "visibility_m"})
        for row in self.obs:
            for key in indices:
                self.assertTrue(0 <= float(row[key]) <= 100)
            self.assertTrue(0 <= float(row["wind_direction_deg"]) < 360)
            self.assertTrue(0 <= float(row["wind_speed_kmh"]) < 150)
            self.assertTrue(0 < float(row["visibility_m"]) <= 1835)

    def test_scenarios_and_recovery(self):
        self.assertEqual(len(self.events), 21)
        self.assertEqual({e["threat_kind"] for e in self.events}, {"sandstorm", "sandworm"})
        self.assertTrue(any(e["threat_kind"] == "sandstorm" and e["severity"] == "Critical"
                            for e in self.events))
        observations = {(r["region_id"], datetime.fromisoformat(r["observed_at"])): r
                        for r in self.obs}
        covered = set()
        for e in self.events:
            Severity(e["severity"])
            region = e["region_id"]
            start = datetime.fromisoformat(e["started_at"])
            duration = int(e["duration_minutes"])
            self.assertGreater(duration, 0)
            self.assertEqual(duration % 15, 0)
            self.assertEqual(int(e["downtime_minutes"]), duration)
            end = start + timedelta(minutes=duration)
            before = start - timedelta(minutes=int(e["approach_minutes"]))
            after = end + timedelta(minutes=int(e["recovery_minutes"]))
            for i in range((after - before) // STEP):
                time = before + i * STEP
                key = region, time
                self.assertNotIn(key, covered)
                covered.add(key)
                if start <= time < end:
                    self.assertEqual(float(observations[key]["extraction_intensity_pct"]), 0)
            field = "wind_speed_kmh" if e["threat_kind"] == "sandstorm" else "seismic_index"
            early, onset, peak, recovered = [
                float(observations[region, time][field])
                for time in (before, start, end - STEP, after)]
            self.assertGreater(onset, early)
            self.assertGreater(peak, recovered)
        self.assertTrue(observations.keys() - covered)
