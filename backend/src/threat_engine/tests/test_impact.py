import unittest
from dataclasses import replace
from datetime import UTC, datetime, timedelta

from threat_engine import impact, sandstorm, sandworm, shield
from threat_engine.schemas import EnvironmentalReading, OperationalExposure, ShieldSpecification


class ImpactTests(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 1, 1, tzinfo=UTC)
        self.forecast = sandstorm.predict(
            [EnvironmentalReading("ND", self.now, 100, 100, 0)], as_of=self.now)
        self.storm = self.forecast.prediction
        self.worm = sandworm.predict(
            [sandworm.Observation("ND", self.now, 100, 90, 90)],
            as_of=self.now).for_site("A")
        self.row = impact.Exposure.from_shared(
            OperationalExposure("X", "A", "ND", 6, 2, 120), active=True)
        self.device = shield.Shield(spec=ShieldSpecification("S", "A", 100, 100, False),
                                    available=True, rated_strength=100, power_kw=12,
                                    remaining_kwh=80, coverage_pct=100)

    def compare(self, **changes):
        assessment = shield.assess(replace(self.device, **changes), self.forecast)
        return impact.assess([self.row], storm=self.storm, storm_minutes=60, shields=[assessment])

    def test_normal(self):
        normal = sandstorm.predict([EnvironmentalReading("ND", self.now, 8, 5, 1800)],
                                   as_of=self.now)
        result = impact.assess([self.row], storm=normal.prediction)
        self.assertEqual(result.unshielded.operations, ())
        self.assertEqual(result.shielded.lost_tonnes, 0)

    def test_severe_and_protected(self):
        result = self.compare()
        off, on = result.unshielded, result.shielded
        self.assertEqual((off.personnel_exposed, off.harvesters_at_risk), (6, 2))
        self.assertEqual((off.downtime_minutes, off.lost_tonnes), (60, 120))
        self.assertEqual((on.personnel_exposed, on.harvesters_at_risk, on.lost_tonnes), (0, 0, 0))
        self.assertFalse(self.device.spec.active)

    def test_weak_shield(self):
        result = self.compare(rated_strength=60).shielded
        self.assertEqual(result.downtime_minutes, 60)
        self.assertAlmostEqual(result.lost_tonnes, 48)
        self.assertEqual(result.personnel_exposed, 6)

    def test_depletion_and_delayed_start(self):
        result = self.compare(remaining_kwh=4).shielded
        self.assertEqual((result.downtime_minutes, result.lost_tonnes), (40, 80))
        assessment = shield.assess(replace(self.device, remaining_kwh=4), self.forecast)
        late = impact.assess([self.row], storm=replace(self.storm, arrival_minutes=15),
                             storm_minutes=10, shields=[assessment])
        self.assertEqual(late.shielded.lost_tonnes, 10)

    def test_worm_only(self):
        result = impact.assess([self.row], worm=self.worm, worm_minutes=30)
        self.assertEqual(result.unshielded, result.shielded)
        self.assertEqual(result.shielded.lost_tonnes, 60)

    def test_overlap_and_production(self):
        result = impact.assess([self.row], storm=self.storm, storm_minutes=60,
                               worm=replace(self.worm, arrival_minutes=30), worm_minutes=60,
                               shields=[shield.assess(self.device, self.forecast)],
                               settings=impact.Settings(0.5, 0.75))
        self.assertEqual(result.unshielded.downtime_minutes, 90)
        self.assertEqual(result.unshielded.lost_tonnes, 120)
        self.assertEqual(result.unshielded.personnel_exposed, 6)
        self.assertEqual(result.shielded.lost_tonnes, 90)
        self.assertEqual(result.shielded.harvesters_at_risk, 2)

    def test_duplicate_records_and_shared_resources(self):
        a = replace(self.row, personnel_count=2, personnel_ids=frozenset({"1", "2"}),
                    harvester_ids=frozenset({"a", "b"}))
        b = replace(a, operation_id="Y", site_id="B", personnel_ids=frozenset({"2", "3"}))
        c = replace(self.row, operation_id="Z", site_id="C", region_id="EB")
        off = impact.assess([b, a, a, c], storm=self.storm, storm_minutes=30).unshielded
        self.assertEqual(off.affected_sites, {"A", "B"})
        self.assertEqual(off.affected_regions, {"ND"})
        self.assertEqual([op.operation_id for op in off.operations], ["X", "Y"])
        self.assertEqual((off.personnel_exposed, off.harvesters_at_risk), (3, 2))
        self.assertEqual((off.downtime_minutes, off.lost_tonnes), (30, 120))

    def test_ambiguous_staff(self):
        rows = [self.row, replace(self.row, operation_id="Y")]
        off = impact.assess(rows, worm=self.worm, worm_minutes=45).unshielded
        self.assertIsNone(off.personnel_exposed)
        self.assertIsNone(off.harvesters_at_risk)
        self.assertEqual(off.lost_tonnes, 180)

    def test_unknown_duration_or_shield(self):
        result = impact.assess([self.row], storm=self.storm)
        self.assertIsNone(result.unshielded.downtime_minutes)
        self.assertIsNone(result.unshielded.lost_tonnes)
        self.assertEqual(result.unshielded.personnel_exposed, 6)
        for shields in ([], [shield.assess(self.device, self.forecast, duration_minutes=15)]):
            result = impact.assess([self.row], storm=self.storm, storm_minutes=30, shields=shields)
            self.assertIsNone(result.shielded.lost_tonnes)
            self.assertEqual(result.unshielded.lost_tonnes, 60)

    def test_zero_vs_unknown(self):
        empty = replace(self.row, personnel_count=0, active_harvester_count=0,
                        extraction_tonnes_per_hour=0)
        off = impact.assess([empty], worm=self.worm, worm_minutes=30).unshielded
        self.assertEqual((off.personnel_exposed, off.harvesters_at_risk, off.lost_tonnes), (0, 0, 0))
        self.assertEqual(off.downtime_minutes, 30)
        unknown = replace(self.row, personnel_count=None, extraction_tonnes_per_hour=None)
        off = impact.assess([unknown], worm=self.worm, worm_minutes=30).unshielded
        self.assertIsNone(off.personnel_exposed)
        self.assertIsNone(off.lost_tonnes)
        self.assertEqual(off.downtime_minutes, 30)
        self.assertIsNone(impact.assess(None, worm=self.worm).unshielded.lost_tonnes)
        self.assertIsNone(impact.assess([self.row]).unshielded.lost_tonnes)

    def test_inactive(self):
        off = impact.assess([replace(self.row, active=False)], worm=self.worm).unshielded
        self.assertEqual((off.downtime_minutes, off.lost_tonnes), (0, 0))
        self.assertEqual(off.personnel_exposed, 6)

    def test_unknown_activity_and_zero_fraction(self):
        unknown = replace(self.row, active=None)
        result = impact.assess([unknown], storm=self.storm, storm_minutes=30)
        self.assertIsNone(result.unshielded.downtime_minutes)
        self.assertIsNone(result.unshielded.lost_tonnes)
        result = impact.assess([unknown], storm=self.storm,
                               settings=impact.Settings(storm_fraction=0))
        self.assertEqual(result.unshielded.lost_tonnes, 0)

    def test_region_alignment(self):
        with self.assertRaises(ValueError):
            impact.assess([self.row], worm=replace(self.worm, region_id="EB"))
        with self.assertRaises(ValueError):
            impact.assess([self.row], storm=self.storm, shields=[
                replace(shield.assess(self.device, self.forecast), region_id="EB")])

    def test_invalid_inputs(self):
        for x in (-1, 1.1, float("nan"), True):
            with self.assertRaises(ValueError):
                impact.Settings(storm_fraction=x)
        with self.assertRaises(ValueError):
            replace(self.row, personnel_ids=frozenset({"1"}))
        with self.assertRaises(ValueError):
            replace(self.row, extraction_tonnes_per_hour=-1)
        with self.assertRaises(ValueError):
            impact.assess([self.row, replace(self.row, active=False)], storm=self.storm)
        with self.assertRaises(ValueError):
            impact.assess([self.row], storm=self.storm, storm_minutes=-1)
        with self.assertRaises(ValueError):
            impact.assess([self.row], storm=self.storm,
                          worm=replace(self.worm, issued_at=self.now + timedelta(hours=1)))
