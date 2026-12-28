import json
import unittest
from dataclasses import replace
from datetime import timedelta, timezone
from unittest.mock import patch

from threat_engine import demo, regional, service
from threat_engine.schemas import Severity


class RegionalTests(unittest.TestCase):
    def setUp(self):
        self.sites = {s.region_id: s for s in demo.regional_snapshots()}
        self.north = self.sites["ND"]
        self.east = self.sites["EB"]

    def test_demo_and_single_evaluation(self):
        with patch.object(service, "assess", wraps=service.assess) as call:
            batch = regional.assess(self.sites.values())
            self.assertEqual(call.call_count, 5)
        self.assertEqual({r.region_id for r in batch.regions}, {"ND", "EB", "CB", "SR", "WE"})
        self.assertEqual(batch, regional.assess(reversed(tuple(self.sites.values()))))
        self.assertEqual(json.loads(service.to_json(batch))["summary"]["highest_severity"], "Critical")
        off, on = batch.summary.unshielded, batch.summary.shielded
        self.assertEqual((off.affected_site_count, off.affected_operation_count), (4, 4))
        self.assertEqual((off.personnel_exposed, off.harvesters_at_risk), (16, 8))
        self.assertEqual((off.lost_tonnes, on.lost_tonnes, batch.summary.avoided_tonnes), (480, 240, 240))
        self.assertIsNone(off.elapsed_downtime_minutes)
        self.assertIsNone(on.elapsed_downtime_minutes)

    def test_multiple_sites_one_region(self):
        other = replace(self.east, region_id="ND",
                        weather=tuple(replace(r, region_id="ND") for r in self.east.weather),
                        signals=tuple(replace(r, region_id="ND") for r in self.east.signals),
                        operations=(replace(self.east.operations[0], region_id="ND"),))
        result = regional.assess([self.north, other])
        self.assertEqual(len(result.regions), 1)
        group = result.regions[0]
        self.assertEqual(len(group.sites), 2)
        summary = group.summary
        self.assertEqual(summary.highest_storm_score, 85)
        self.assertEqual(summary.highest_worm_score, 85)
        self.assertEqual(summary.highest_severity, Severity.CRITICAL)
        self.assertEqual(summary.earliest_known_arrival_minutes, 0)
        self.assertEqual(len({a.alert_id for a in summary.alerts}), 3)
        self.assertEqual({a.site_id for a in summary.alerts}, {other.site_id, self.north.site_id})
        self.assertEqual(summary.recommendations[0].available_minutes, 0)
        self.assertEqual(summary.recommendations[1].available_minutes, 30)
        self.assertEqual(summary.recommendations[0].operation_ids, ("DEMO-OP-ND",))
        self.assertEqual(len(set(summary.recommendations)), len(summary.recommendations))

    def test_shared_assignments_across_regions(self):
        op = replace(self.east.operations[0], personnel_ids=self.north.operations[0].personnel_ids,
                     harvester_ids=frozenset({"ND-H0", "EB-H1"}))
        other = replace(self.east, operations=(op, op))
        result = regional.assess([self.north, other]).summary
        self.assertEqual(result.unshielded.personnel_exposed, 4)
        self.assertEqual(result.unshielded.harvesters_at_risk, 3)
        self.assertEqual(result.unshielded.lost_tonnes, 240)
        self.assertEqual(result.shielded.elapsed_downtime_minutes, 60)

    def test_missing_inventory_and_empty_inventory(self):
        absent = replace(self.east, operations=None)
        summary = regional.assess([self.north, absent]).summary
        self.assertIsNone(summary.avoided_tonnes)
        self.assertIsNone(summary.unshielded.affected_site_count)
        self.assertIsNone(summary.unshielded.personnel_exposed)
        self.assertEqual(summary.unshielded.affected_operation_ids, ("DEMO-OP-ND",))
        self.assertTrue(summary.uncertainties)
        empty = regional.assess([replace(absent, operations=())]).summary
        self.assertEqual(empty.unshielded.affected_site_count, 0)
        self.assertEqual(empty.unshielded.lost_tonnes, 0)

    def test_ambiguous_counts_and_unknown_duration(self):
        op = replace(self.east.operations[0], personnel_ids=None, harvester_ids=None)
        result = regional.assess([self.north, replace(self.east, operations=(op,), storm_minutes=None)])
        self.assertIsNone(result.summary.unshielded.personnel_exposed)
        self.assertIsNone(result.summary.unshielded.harvesters_at_risk)
        self.assertIsNone(result.summary.unshielded.lost_tonnes)
        self.assertIsNone(result.summary.avoided_tonnes)

    def test_known_arrival_and_no_crossing(self):
        west = self.sites["WE"]
        result = regional.assess([west, self.east])
        self.assertEqual(result.summary.earliest_known_arrival_minutes, 30)
        self.assertIsNone(regional.assess([west]).summary.earliest_known_arrival_minutes)
        self.assertEqual(result.summary.unshielded.elapsed_downtime_minutes, 60)

    def test_invalid_batch(self):
        conflict = replace(self.east.operations[0], operation_id=self.north.operations[0].operation_id)
        for other in (self.north, replace(self.east, site_id=self.north.site_id),
                      replace(self.east, operations=(conflict,)),
                      replace(self.east, as_of=self.east.as_of + timedelta(minutes=15)),
                      replace(self.east, operations=self.north.operations)):
            with self.assertRaises(ValueError):
                regional.assess([self.north, other])
        with self.assertRaises(ValueError):
            regional.assess([])

    def test_equivalent_utc_instants(self):
        local = self.east.as_of.astimezone(timezone(timedelta(hours=5, minutes=30)))
        result = regional.assess([self.north, replace(self.east, as_of=local)])
        self.assertEqual(result.as_of, self.north.as_of)
