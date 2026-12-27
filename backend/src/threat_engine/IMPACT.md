# Phase 6 operational impact

Run `python -B -m unittest discover -s threat_engine/tests -v` from backend/src.
Python 3.13, standard library only. This is a deterministic scenario model.
It estimates potential interruption and lost output. No damage, monetary cost,
probability, instruction or state change is produced.

## Integration contract

```python
from threat_engine import impact
from threat_engine.schemas import OperationalExposure

record = OperationalExposure("X", "A", "ND", 6, 2, 120)
row = impact.Exposure.from_shared(record, active=True)
comparison = impact.assess(
    [row], storm=storm_forecast.prediction, worm=worm_forecast.for_site("A"),
    storm_minutes=60, worm_minutes=60, shields=[site_assessment],
    settings=impact.Settings(storm_fraction=0.5, worm_fraction=0.75),
)
```

* Operations supplies one snapshot with stable operation, site and region IDs,
  extraction activity and **incremental** metric tonnes/hour per production stream.
  Give each stream one operation ID. Identical records collapse. Conflicting
  operation records or site mappings fail validation. A second ID for the same
  production stream cannot be detected. No schedule changes are inferred.
* Personnel and machinery owners should supply complete frozensets of IDs via
  impact.Exposure (or dataclasses.replace on a converted record) for shared
  assignments. IDs are unioned independently. Counts alone suffice for a single
  nonzero assignment. Multiple anonymous positive counts or mixed named and
  anonymous positive assignments yield unknown totals. Per-operation counts remain.
* Prediction owners supply at most one storm and one worm prediction at the same
  issue time per call. Only matching regions are considered. Worm site ID is
  caller context, not a location fix. All listed operations in the matching
  region are potentially exposed. No propagation between regions is inferred.
  Omit a threat to exclude it from scenario scope. With neither prediction or
  with inventory None, totals are unknown. An empty inventory explicitly lists
  zero operations. Low/Moderate with no crossing means no modeled disruption
  from that prediction, not assurance of safety beyond its horizon.
* Member 4 supplies one Phase 5 assessment per shielded site from the same
  forecast, region and timestamp. Phase 5 does not carry a prediction ID, so
  callers must ensure the forecast version matches. Supply an unavailable
  shield assessment to represent known absence of protection. Missing assessment
  means unknown mitigation. A shield is never credited against a worm.
* Durations are caller-supplied hypothetical positive whole minutes **after
  arrival**. For a current threat use remaining duration. Phase 5 windows start
  at issuance, so they must cover lead time plus duration. The caller owns the
  duration assumption. No duration is inferred from the forecast horizon.

## Calculation and uncertainty

A current High/Critical classification or any modeled crossing identifies a
potential exposure. Counts include all assigned people and active harvesters
if any residual threat remains or protection is unresolved. These are conservative
potential counts, not casualty estimates. Partial site protection cannot locate
individuals. Fully suppressed storm spans are excluded. Inactive extraction
has zero additional downtime and loss but assigned resources can remain exposed.

Use half-open spans [arrival, arrival + duration) in minutes from issuance.
Both fictional disruption fractions default to 1 (complete interruption) and
can independently range from 0 to 1. These are scenario assumptions independent
of risk points. Off uses the configured fractions directly. On scales only
storm disruption by the Phase 5 residual load divided by unprotected load.
Zero load contributes zero shielded disruption. For a Phase 5 interval of
length D with P powered minutes, mean residual R and original load L, the
powered residual fraction is 1 − (1 − R/L) × D/P when P > 0. The remainder
is fully exposed. This reconstructs Phase 5 continuous draw including depletion.
Ratios within 1e-10 of zero are treated as rounding noise.

Split spans at each boundary. In each segment take the maximum simultaneous
disruption fraction per operation. Modeled downtime counts elapsed minutes
with any positive disruption, including partial slowdown. Portfolio downtime
is the union across active operations, not summed machine-minutes.
Potential loss per operation is the sum of rate × segment minutes / 60 ×
segment fraction. Sum distinct streams across operations. A zero rate means
zero loss even when time is unknown. Activity and rate are independent inputs.

None means unresolved. Unknown arrival for an elevated threat, unknown duration,
missing mitigation or a span exceeding shield coverage leaves full affected
timing and loss unknown when they could contribute. No partial subtotal is
substituted for an unknown total. Check each scenario's uncertainties,
explanations and operation reasons. The supplied inventory defines report scope.

## Worked examples

At 120 t/h, 60 minutes at 50% storm disruption and 60 minutes at 75% worm
disruption starting 30 minutes later give 90 interrupted minutes. Loss is
120 × (0.5 × 0.5 + 1 × 0.75) = 120 t. Full storm protection leaves 60 minutes
and 90 t of worm loss. Six personnel and two harvesters are still exposed once.

For a storm alone at full disruption, load 100 and strength 60 with full
coverage and adequate power leave 40% residual, or 48 t over an hour.
At strength 100 with 4 kWh and 12 kW demand, power lasts 20 minutes. The
remaining 40 minutes cost 80 t of modeled production. These are independent
examples, not observed outcomes.
