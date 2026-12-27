# Phase 7 environmental response and alerts

Run from backend/src with Python 3.13 using
`python -B -m unittest discover -s threat_engine/tests -v`.

## Integration contract

```python
from threat_engine import response

report = response.assess(
    [storm_forecast.prediction, worm_forecast.for_site(site_id)],
    detected_at=detected_at, site_id=site_id,
    impact=site_comparison, shield=site_assessment,
    extraction_active=True, shield_active=False,
    destination=response.Destination("SP-800", suitable=True, available=True),
)
```

The example assumes an independently verified destination. Omit it otherwise.
Use one site per call, or a region-only storm prediction with no site context.
The worm site ID is caller context. Predictions remain regional. The caller
must supply the same site, forecast versions, issue time and operating snapshot
to Phases 5–7. Mixed regions, sites, issue times and conflicting same-kind
predictions are rejected. Phase 6 does not carry prediction IDs or timestamps,
so the caller must verify provenance. Its unshielded operation IDs supply the
potential exposure scope. Empty IDs can mean unavailable data or no Phase 6
exposure. The report retains the full Comparison including both scenarios,
uncertainties, people, active harvesters, downtime in minutes and metric tonnes
of potential lost production. These are simulated estimates. Risk points are
not probabilities. No action is executed or stored.

Supply a timezone-aware detection instant at or after issuance. Alert ETA
minutes remain relative to issued_at. Report available_minutes is the earliest
elevated crossing minus elapsed time, floored at zero. Unknown elevated timing
or no crossing yields None. Refresh forecasts before use. The shared prediction
records have no expiration time. A prediction of one kind alone cannot clear
the other kind. Activity flags default to unknown. They describe actual state,
not a simulated on/off comparison.

## Policy

* Low without a crossing generates no alert. Continue requires both forecasts
  low without crossings, confirmed active extraction, a supplied comparison,
  no conflicting exposure or known gaps. Moderate without crossing calls for
  increased monitoring. Any projected crossing, High or Critical is elevated.
* Critical, unknown elevated arrival or at most 30 minutes remaining is urgent.
  The 30-minute boundary is a fictional policy assumption, not a measured
  mobilization time. Urgent exposure prioritizes evacuation of known personnel.
  Missing personnel counts prioritize requesting confirmation. Relocation
  requires exposed personnel, a known different origin and a destination
  explicitly verified suitable and available. Route and transfer feasibility
  still need confirmation. No destination is selected by the module.
* Machinery comes next. Secure known exposed harvesters. Activation requires
  a confirmed inactive shield, a fully protected Phase 5 storm window with
  nonnegative energy margin, assessment at issue time and a crossing inside
  the window. No credit beyond that span. Activation ranks ahead of securing
  equipment when modeled loss declines and no elevated or unresolved worm
  risk competes. Storm protection never suppresses worm warnings.
* For active extraction, urgent threats suggest temporary suspension, other
  elevated crossings suggest reduction. These exclude each other and continuation.
  Monitoring and requests for information accompany unresolved risks. Unknown
  durations remain Phase 6 uncertainties. No benefit is assigned to evacuation,
  securing, relocation, suspension or reduction. Shield comparisons reuse Phase 6
  and do not predict what an operator will actually achieve.

Priority 1 is personnel, 2 machinery, 3 operations and 4 follow-up monitoring.
Within a priority, tuple order gives the policy ranking. Alternatives can be
complementary precautions. Advice.preconditions must be checked before acting.
Alert precautions reuse ResponseRecommendation for the matching prediction
and reflect the combined site plan, excluding shield activation for worms.
Use the full report for preconditions. Alert IDs hash threat kind, region,
site, prediction ID and UTC issue time. Identical inputs collapse within a
call. Detection time is supplied, never fabricated. There is no acknowledgement,
persistent deduplication or lifecycle.

## Worked examples

1. Both readings low, active extraction and complete zero-impact comparison
   yield continuation and no alerts. Missing worm input instead requests data.
2. Critical storm, four exposed workers, two machines and 120 t unshielded
   loss yield evacuation first. With complete storm coverage, 32 kWh margin
   and 0 t protected loss, activation ranks before securing machinery. If the
   battery cannot cover the window, activation drops out.
3. Add a simultaneous critical worm encounter leaving 120 t protected loss.
   Two alerts share the operation scope. Evacuation remains first, securing
   machinery precedes storm shielding, and continuation is excluded.
4. A modeled crossing at +60 minutes with 35 minutes elapsed leaves 25 minutes.
   Active extraction receives suspension advice instead of reduction. A new
   shield start requires a fresh assessment.
