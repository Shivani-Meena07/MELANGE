# Member 3 simulation adapter

Independent FastAPI router for the Phase 8 service. All assessments are fictional
and advisory. There are no database calls, saved records or equipment commands.
The development app registers only this router. It does not import app.main.

## Run locally

Use Python 3.13.5 with FastAPI 0.129.0, Pydantic 2.12.5 and Uvicorn 0.41.0.
FastAPI TestClient also needs HTTPX (tested with 0.29.0). These are the provided
environment versions, not new dependency pins. From the repository root:

```powershell
Set-Location backend
python -B -m uvicorn app.member3_threats.dev_app:app --host 127.0.0.1 --port 8000
```

Swagger UI is at http://127.0.0.1:8000/docs and the schema at
http://127.0.0.1:8000/openapi.json. Keep this unauthenticated demo local.
The working directory matters because the adapter imports src.threat_engine.

## Endpoints

| Method and path | Result |
| --- | --- |
| GET /api/threats/scenarios | Fictional label and scenarios with id, name and description |
| GET /api/threats/scenarios/{scenario_id} | Run the selected Phase 8 demo, or 404 for an unknown ID |
| POST /api/threats/simulate | Assess one caller-supplied snapshot, or 422 for invalid input |
| POST /api/threats/regions/simulate | Assess a synchronized batch of site snapshots |
| GET /api/threats/regions/demo | Run the fictional five-region demo with provisional site IDs |

Scenario IDs are normal, approaching, protected, depleted, worm, simultaneous
and missing. The CLI option all is not an individual scenario ID.

From another PowerShell window:

```powershell
$base = "http://127.0.0.1:8000/api/threats"
Invoke-RestMethod "$base/scenarios"
$demo = Invoke-RestMethod "$base/scenarios/simultaneous"
$demo.assessment.primary
```

## Example POST body for Swagger UI

Fictional single-reading example. The engine holds signals constant with this
short history. For trend analysis use five weather and eight signal readings.

```json
{
  "region_id": "ND",
  "site_id": "DEMO-A",
  "as_of": "2026-01-01T12:00:00Z",
  "weather": [
    {"observed_at":"2026-01-01T12:00:00Z","wind_speed_kmh":100,"dust_density_pct":100,"visibility_m":0}
  ],
  "signals": [
    {"observed_at":"2026-01-01T12:00:00Z","seismic_index":8,"vibration_index":30,"extraction_intensity_pct":35}
  ],
  "storm_minutes": 60,
  "operations": [
    {"operation_id":"DEMO-X","active":true,"personnel_count":4,"active_harvester_count":2,"extraction_tonnes_per_hour":120}
  ],
  "shield": {
    "shield_id":"DEMO-S","active":false,"available":true,"integrity_pct":100,
    "energy_capacity_kwh":100,"remaining_kwh":4,"rated_strength":100,
    "power_kw":12,"coverage_pct":100,"supported":["sandstorm"]
  }
}
```

This models 20 powered minutes and 80 metric tonnes of shielded loss versus
120 unshielded. No actual damage, calibrated probability or operational action
is inferred.

## Contract

* Required fields are region_id, site_id, as_of, weather and signals. Supply
  nonempty arrays in chronological 15-minute steps ending at as_of. Each
  timestamp must be ISO 8601 with T and an explicit offset or Z. Output is UTC.
  The caller verifies site membership and data freshness without a database.
  Nested region IDs on readings and operations and site IDs on operations and
  shield inherit the request context when omitted or null. Conflicts fail.
* Wind is 0–150 km/h, visibility 0–2000 m. Dust, extraction intensity, coverage
  and integrity are percentages. Seismic and vibration indices are 0–100.
  Numeric fields must be finite JSON numbers. Use integer counts and positive
  whole minutes. Unknown fields are rejected.
* Optional operations omitted or null means missing inventory. [] confirms an
  empty inventory. Counts, active state and rate may be null. Supply complete
  personnel_ids and harvester_ids arrays to identify shared resources.
* Optional shield is a flattened specification and equipment snapshot. Energy
  is in kWh, demand in kW and strength in fictional points. Supported defaults
  to sandstorm. No modeled worm mitigation. Optional destination requires
  site_id, suitable and available from the caller.
* storm_minutes and worm_minutes are optional disruption spans after crossing.
  Unknown durations stay null. Settings objects can override engine defaults.
  storm_settings accepts weights in wind, dust, visibility loss, trend order.
  worm_settings accepts named weights (seismic, vibration, extraction, exposure,
  trend) and horizon_minutes (15–240 in steps of 15). Both accept three
  increasing thresholds. Weights sum to one. load_settings accepts
  wind_reference_kmh and wind_weight. disruption accepts storm_fraction and
  worm_fraction. See the Phase 8 SERVICE.md for domain details.
* Both calculation routes return status, data_source, saved_to_database=false,
  scenario_id, label and assessment. POST uses request_payload and null demo
  metadata. Demo GET uses fictional_simulation. Assessment is the complete
  service.to_data output, including forecasts, shield, impact, primary,
  alternatives, alerts and uncertainties. Unknown results remain JSON null.
  HTTP 422 detail contains field errors or a domain validation message.
* The router owns its /api/threats prefix. Future registration should include
  app.member3_threats.router.router once without another prefix. Member 4's
  persistent endpoints are separate. No shared registration is included here.

## Regional requests

The POST body is an object with a required nonempty `sites` array. Each entry
uses the complete single-site simulation contract above. For example, with
two validated single-site request objects in PowerShell:

```powershell
$batch = @{ sites = @($siteA, $siteB) } | ConvertTo-Json -Depth 20
Invoke-RestMethod "$base/regions/simulate" -Method Post -ContentType "application/json" -Body $batch
$regional = Invoke-RestMethod "$base/regions/demo"
$regional.assessment.summary
```

Use a common UTC instant, unique site IDs and distinct operation IDs across
sites. Invalid batches return 422 without partial results. Both routes return
the same non-persistent envelope as the single-site routes. The regional
assessment includes as_of, assumptions, regions and summary. Each region
contains region_id, sites and its own summary. Site assessments retain all
original Phase 8 fields. See ../../src/threat_engine/REGIONAL.md for ranking,
coverage, maximum risk indices and null totals. The regional demo is separate
from the seven single-site scenarios. No database or stored history is used.

## Tests

Run separately to preserve the two existing import roots. From backend:

```powershell
python -B -m unittest discover -s app/member3_threats/tests -v
Set-Location src
python -B -m unittest discover -s threat_engine/tests -v
```

TestClient runs in process and does not need a running Uvicorn server.
