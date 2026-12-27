# Phase 5 shield capability for Member 4

From backend/src run `python -B -m unittest discover -s threat_engine/tests -v`.
All ratings, loads and power assumptions below are fictional simulation inputs.

## Integration

```python
from threat_engine.schemas import ShieldSpecification
from threat_engine.shield import Shield, assess

spec = ShieldSpecification("S1", "A", 100, 100, False)
shield = Shield(spec=spec, available=True, rated_strength=100,
                remaining_kwh=60, power_kw=12, coverage_pct=100)
result = assess(shield, storm_forecast, worm=worm_forecast.for_site("A"))
```

Supply the full sandstorm.Forecast from predict, including the regional timeline.
The caller verifies site membership in that region and provides a synchronized
equipment snapshot. ShieldSpecification.energy_capacity_kwh is storage capacity.
remaining_kwh is usable charge at issuance and cannot exceed capacity. No
charging, startup cost, wear, switching delay or sharing between sites is modeled.
Availability describes readiness. Active is the observed switch state. Both
counterfactuals ignore the switch state and never change hardware or records.

Optional worm is a SandwormPrediction for the same site, region and UTC instant.
The caller supplies its site ID as context only. concurrent_worm_risk is None
without a prediction. True flags current High/Critical or an arrival inside
the half-open assessment window. False only means no such signal was supplied
within the worm model's own horizon. It cannot rule out later encounters.
Shield.supported defaults to frozenset({ThreatKind.SANDSTORM}). Removing storm
support disables protection. Even if a caller declares sandworm support there
is no worm mitigation formula, so no worm protection is credited. This flag
does not estimate worm attraction, damage or operational safety.

## Time and calculations

Assessment begins now, independent of predicted arrival. duration_minutes is
an optional known positive whole-minute protection span **from issuance**.
For a delayed event include the lead time in the span. Leave it unset when
duration is unknown. Never infer duration from arrival. Unknown or longer
spans set conditional=True and stop at the last timeline point (normally
240 minutes). storm_window_protected describes only the modeled storm load
within the evaluated span. It never certifies a whole unknown event.

* LoadSettings defaults to wind_reference_kmh=100 and wind_weight=0.70.
  Load points = 100 × weight × min(wind_kmh / reference, 1)²
  + (1 − weight) × dust_density_pct. Scoring probabilities, risk indices,
  severity labels and visibility are absent from this formula. Each 15-minute
  interval uses the larger endpoint load, conservatively including the next
  endpoint for a shortened final interval.
* Coverage c = coverage_pct / 100. Effective strength in load points equals
  rated_strength × integrity_pct / 100 × c. Unavailable, unsupported,
  zero-integrity, zero-rating and uncovered shields provide zero strength.
  Strength margin = effective strength minus peak load, independent of energy.
* While powered the shield offsets min(effective strength, c × load). This
  cap keeps uncovered load exposed even at very high nominal ratings.
  Off or depleted intervals retain all load. Residual means are time weighted.
  Peak residual includes even a partially unpowered interval.
* Constant demand equals configured power_kw while energized. Required energy
  = power_kw × window_minutes / 60 for hypothetical continuous operation,
  even when equipment is unavailable. Off requires zero. Energy margin =
  starting charge minus required energy. A negative margin is the shortfall.
  Actual modeled draw per interval = power_kw × powered_minutes / 60,
  limited by charge. Uptime is energized time within the window, including
  fractional minutes. It does not imply sufficient strength.
* Window protection requires enabled hardware, sufficient energy and zero
  residual throughout. Exact equality suffices. Consult reasons and concurrent
  limitations separately. Member 4 can read both Scenario objects and their
  intervals without invoking any command or final response decision.

## Examples

Steady 100 km/h wind and 50% dust produce 85 load points. With full integrity
and coverage, rating 100, 60 kWh remaining and 12 kW draw, a known 60-minute
span requires 12 kWh. Margins are +15 points and +48 kWh. Residual falls
from 85 to zero. With unknown duration the four-hour window requires 48 kWh
and remains conditional. At 60% integrity the powered residual is 25 points.
With only 4 kWh for a 30-minute span the shield runs 20 minutes, leaving
10 minutes exposed, mean residual 28.33 and peak 85.
