# Synchronized regional simulation

From backend/src, Python 3.13:

```python
from threat_engine import demo, regional, service

batch = regional.assess(demo.regional_snapshots())
print(service.to_json(batch))
```

Pass a nonempty iterable of service.Snapshot objects. Each is evaluated once
by service.assess. Site IDs are globally unique in a batch. The issue instant
must agree after UTC conversion. Phase 8 validates each site's observation
history and equipment. Different sites in a region may supply different
observations. The caller owns identity mappings, instrument freshness and
consistency of model settings. No geographic propagation is inferred.

Operations are distinct production streams with globally unique stable IDs.
Identical repeated records within a site collapse via Phase 6. Conflicts fail
the whole request. Shared personnel and harvester IDs are allowed. Separate
shield assessments assume independent equipment and energy budgets, so callers
must not allocate one physical device to multiple simultaneous scenarios.

## Results

regions is sorted by region ID, with sites sorted by site ID. Each site retains
its full Phase 8 result. Each region and the complete batch have a summary:

* highest_storm_score and highest_worm_score are independent maxima of current
  simulated site indices (0–100). They can come from different sites. They are
  neither combined probabilities nor forecast peaks. highest_severity uses
  the highest reported category across both threats.
* earliest_known_arrival_minutes is the smallest non-null storm or worm ETA
  relative to the common instant. Zero means already elevated. Null means no
  known crossing. A known minimum cannot rule out an earlier unknown threat.
* alerts retain their original identities and precautions. Deduplication uses
  region, site and alert ID. Recommendations retain the site's operation IDs,
  original advice and site rank (1 is primary). Equal advice is collapsed only
  within the same scope. Sort by original priority, known available minutes
  ascending, unknown times last within priority, then site rank and stable IDs.
  Unknown timing is not evidence of safety. This is a review order, not a
  global dispatch plan. Advisory actions are never executed.
* unshielded and shielded each contain potential affected_site_ids and
  affected_operation_ids, counts, personnel_exposed, harvesters_at_risk,
  lost_tonnes and elapsed_downtime_minutes. Affected means listed in the
  corresponding Phase 6 result, including potential unresolved exposure.
  A shield cannot remove worm exposure. Missing inventory keeps known ID
  lists but makes complete affected counts and resource totals null. An
  explicitly empty inventory has zero listed operations.
* Resource totals reuse Phase 6 identity accounting on affected allocations.
  Global totals are computed again from site assignments, never by summing
  regional headcounts. Two crews {P1,P2} and {P2,P3} count as three people.
  A single anonymous positive count alone is usable. Unresolved overlap or
  missing counts yield null. Distinct operation rates must already account
  for any shared production capacity.
* Sum site losses in metric tonnes only when all are known. avoided_tonnes
  equals unshielded minus shielded when both totals exist. Do not pool sites
  with different simulation clocks. If all downtime values are known and
  at most one is positive, elapsed time is the largest value (including zero).
  Otherwise the service returns null because interval overlap cannot be
  reconstructed reliably from the Phase 6 totals. Site durations remain visible.

## Fictional demonstration

All site IDs use the PROVISIONAL prefix. The five region codes follow
history.REGIONS. All fixtures use the same simulated 2026-01-01 12:00 UTC
snapshot and distinct provisional resource IDs. No coordinates are supplied.

| Region | Input scenario | Unshielded t | Shielded t |
| --- | --- | ---: | ---: |
| ND Northern Dunes | Simultaneous threats | 120 | 120 |
| EB Eastern Basin | Approaching storm, assumed 60 minutes after onset | 120 | 0 |
| CB Central Basin | Severe protected storm | 120 | 0 |
| SR Southern Ridge | Critical sandworm | 120 | 120 |
| WE Western Expanse | Normal conditions | 0 | 0 |

The example produces five alerts for four potentially affected sites.
Unshielded exposure includes 16 personnel and eight harvesters. Shielded
exposure includes eight personnel and four harvesters. Estimated loss falls
from 480 to 240 metric tonnes. Combined elapsed downtime is unknown. All
figures are scenario outputs, not observed outcomes.
