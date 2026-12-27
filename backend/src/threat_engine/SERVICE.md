# Integrated threat simulation service

Run from backend/src using Python 3.13 and the standard library.

```powershell
python -B -m threat_engine.demo --help
python -B -m threat_engine.demo
python -B -m threat_engine.demo approaching
python -B -m threat_engine.demo all
python -B -m unittest discover -s threat_engine/tests -v
```

The CLI prints a JSON object with label, scenario and assessment. The default
is normal. The all option prints an array. All demonstration inputs are fictional.
The runner fixes the clock at 2026-01-01 12:00 UTC and builds eight synthetic
quarter-hour readings. No event schedule, live telemetry or stored forecasts
are consulted. Every run invokes the actual prediction and assessment engines.

| Argument | Fictional inputs |
|---|---|
| normal | Low wind, dust and seismic signals with active extraction |
| approaching | Rising wind and dust with falling visibility, no duration supplied |
| protected | One-hour storm scenario, 80 kWh at 12 kW |
| depleted | Same weather with only 4 kWh at 12 kW |
| worm | High seismic, vibration and extraction indices for a one-hour scenario |
| simultaneous | Severe weather plus elevated worm signals, both one hour |
| missing | Severe weather, absent operational inventory and unknown duration |

## Python contract

```python
from threat_engine import demo, service

snapshot = demo.snapshot("simultaneous")  # fictional inputs
result = service.assess(snapshot)
print(result.primary.action, result.impact.shielded.lost_tonnes)
payload = service.to_data(result)
text = service.to_json(result)
```

For custom data construct service.Snapshot with keyword arguments.

* region_id, site_id and as_of identify one site at one offset-aware instant.
  The service uses that instant in UTC for both prediction and detection.
  Site assignments are supplied by the caller. Predictions remain regional.
* weather is a nonempty tuple of schemas.EnvironmentalReading (km/h, dust
  percentage, visibility m). signals is a nonempty tuple of sandworm.Observation
  (seismic and vibration indices 0–100, extraction intensity percent). Both
  must use the snapshot region and end at as_of. Engines require 15-minute
  cadence. Different history lengths are allowed. Supply at least five weather
  and eight seismic samples for the full lookbacks. Phase 2 rows map by name.
* operations is a tuple of impact.Exposure records. Use Exposure.from_shared
  with explicit activity for schemas.OperationalExposure. None means unknown,
  () means a confirmed empty inventory. A site is active if any operation is
  active, inactive if all are inactive or absent from a confirmed empty list,
  otherwise unknown. Use distinct production streams and complete resource IDs
  when assignments overlap. Rates are metric tonnes/hour.
* device is a shield.Shield for the site or None for missing capability data.
  The caller certifies operation and device freshness at as_of because those
  records have no individual timestamp. No equipment state is changed.
* Optional storm_minutes and worm_minutes are positive whole minutes of modeled
  disruption after arrival, or remaining duration for current threats. Neither
  engine estimates full duration. The Phase 5 span includes storm lead time
  plus duration when both are known. Otherwise Phase 5 is conditional over
  the supported forecast window. Phase 6 receives only the supplied durations.
* Optional destination is a response.Destination verified by the caller.
  storm_settings, worm_settings, load_settings and disruption accept their
  respective existing engine settings. Defaults preserve Phases 3–6.

## Output and interpretation

Assessment.current_weather and current_signals preserve the latest inputs.
storm.timeline has 17 readings from issue through +240 minutes. hourly selects
NOW through +4h. storm.prediction and worm contain SimulatedRiskScore.points,
severity and arrival_minutes. Zero means elevated now. Null means no supported
ETA. Scores are fictional indices, never probabilities. worm_scores start at
issuance, spaced 15 minutes apart, with a default 60-minute horizon. The worm
site ID expresses caller context only. Contributions explain current scores.

shield is the Phase 5 comparison or null. impact contains Phase 6 unshielded
and shielded estimates, resource counts, downtime_minutes and lost_tonnes.
Shield power uses kW and energy uses kWh. Protection against sandworms is
never credited. primary, alternatives, alerts, operation_ids and available_minutes
come from Phase 7. Alerts use prediction issue time as detection time. Read
assumptions, uncertainties, shield reasons and scenario explanations together.
No operational action is performed. A primary evacuation recommendation may
remain even with full storm protection because Phase 7 considers unshielded
personnel exposure. These are simulated outcomes and advisory priorities.

Serialization converts dataclass fields and named factors to objects, enums
to their values (priority is numeric), timestamps to UTC ISO 8601, tuples to
arrays and unknowns to null. JSON keys are sorted and nonfinite numbers rejected.

## Future API boundary

A future transport adapter can validate a versioned request, parse timestamps,
construct existing typed inputs and call service.assess once per site. Validate
identity mappings and freshness upstream. Convert validation failures to client
errors and return service.to_data(result) as one JSON body without double
encoding. Preserve nulls, unit suffixes and provenance. Record scenario settings
alongside requests for replay. Authentication, persistence, multi-site aggregation,
alert lifecycle and command execution remain outside this service.
