# Phase 11 dashboard and map projection

From backend/src with Python 3.13:

```python
from threat_engine import demo, regional, presentation
batch = regional.assess(demo.regional_snapshots())
view = presentation.project(batch, selected_region_id="EB")
print(view["dashboard"]["forecast"])
print(view["map"]["unresolvedSiteIds"])
```

Reuse the same completed batch for other selections. The projection does no
I/O and invokes no prediction, impact or response engine. Each HTTP request
creates one regional assessment for both outputs. No stored selection or
database lookup is involved.

## HTTP contract

Run from backend with
`python -B -m uvicorn app.member3_threats.dev_app:app --host 127.0.0.1 --port 8000`.
Open /docs or try /api/threats/dashboard/demo?selected_region_id=EB.

* GET /api/threats/dashboard/demo takes optional selected_region_id,
  selected_site_id and visibility_reference_m query parameters. All five site
  IDs are provisional and unresolved. The label identifies fictional inputs.
* POST /api/threats/dashboard accepts the same sites array as
  /api/threats/regions/simulate, plus optional selected_region_id,
  selected_site_id, visibility_reference_m and known_map_site_ids. The latter
  is an array of exact IDs verified by the caller in the external map catalogue.
  No implied association by name, order or proximity. No coordinate fields.
* Omit selection to take the first region then first site in Phase 10's
  deterministic ID order. Region alone selects its first site. Site alone
  resolves its region. An unknown or contradictory selection returns 422.
  Reference metres must be finite and strictly positive, default 1800.
* The response envelope contains status="success", saved_to_database=false,
  data_source ("fictional_simulation" or "request_payload"), label (nullable),
  dashboard and map. These two sibling objects replace the raw assessment
  property on these two routes only.

Example fictional POST with limited history and missing operational data:

```json
{
  "selected_site_id": "DEMO-A",
  "known_map_site_ids": [],
  "visibility_reference_m": 1800,
  "sites": [{
    "region_id": "ND", "site_id": "DEMO-A", "as_of": "2026-01-01T12:00:00Z",
    "weather": [{"observed_at": "2026-01-01T12:00:00Z", "wind_speed_kmh": 120,
                 "dust_density_pct": 70, "visibility_m": 900}],
    "signals": [{"observed_at": "2026-01-01T12:00:00Z", "seismic_index": 15,
                 "vibration_index": 25, "extraction_intensity_pct": 35}]
  }]
}
```

## Member 1 — Sandstorm Protocol

Use dashboard.asOf (ISO 8601 UTC) for comparisons, displayTime for display.
selectedRegionId, selectedSiteId and regionName identify the following site data.
The five provisional region names use the Phase 2 catalogue. Unknown region
codes remain intact until a verified catalogue provides a display name.

| Field | Meaning |
| --- | --- |
| forecast | windSpeedKmh, dustDensityPct, visibilityM, stormSeverity, stormRiskIndex, wormSeverity, wormRiskIndex, peakWindKmh, minimumVisibilityM |
| forecast.arrivalMinutes / arrivalLabel | Storm crossing relative to issue. wormArrivalMinutes and wormArrivalLabel refer to worm risk |
| forecastStats | Four visible cards with label, value, trend, icon and tone. Peak wind is a forecast maximum, not a measured gust |
| forecastTimeline | NOW and +1H through +4H, each with observedAt, displayTime, wind (km/h), dust (%), visibilityM (m) and visibility (display index) |
| chartScale | windMaxKmh=150, dustMaxPct=100, visibilityMaxIndex=100 and visibilityReferenceM |
| priorityAction / alternativeActions | title, explanation, priority, siteId, regionId, region, severity, affectedOperations, availableMinutes, preconditions and destinationId |
| shieldAssessment | Original Phase 5 comparison or null. Conditional protection is limited to the forecast window |
| operationalImpact | Original Phase 6 selected-site comparison, including unshielded and shielded estimates |
| selectedRegionTotals / portfolioTotals | Separate Phase 10 unshielded and shielded totals, avoidedTonnes and uncertainties |
| threatZones | All regions sorted by descending risk then regionId. region, regionId, severity, risk, stormRisk, wormRisk, arrival and arrivalMinutes |
| alerts | All portfolio forecasts with original IDs and operation references. Filter by siteId for selected-site use |
| assumptions / uncertainties | Batch and selected-site assumptions, and selected-site gaps. Read corresponding uncertainties in each totals object too |

Embedded Phase 5/6 records, totals and precautionDetails retain their existing
snake_case and unit suffixes. Use portfolioTotals.unshielded.affected_site_count
for the overall threatened-site count. Use selected-site operationalImpact
for the priority card's consequences. Never substitute portfolio losses there.
An unknown total is null. A missing operation list cannot establish zero exposure.
Do not reuse the hardcoded Northern Dunes priority or +3H peak statement.

In SandstormCharts.jsx replace the common /100 divisor with a per-series
divisor from chartScale. Plot y = top + (1 - value / seriesMax) * height.
For example, 120 km/h occupies 80% of the wind range and stays 120 in labels.
Visibility uses round(100 × clamp(metres / reference, 0, 1), 2). The 900 m
example displays 50 while preserving 900 m. Label this as a visibility index.
Risk values are simulated points out of 100, not probabilities. Show the returned
severity label. Zero arrival means Now, null means Unknown. An arrival is a
modeled threshold crossing, not a confirmed incident.

Alert fields are id, predictionId, threatKind, regionId, siteId, region, title,
severity, issuedAt, detectedAt, detected, arrivalMinutes, arrival, description,
consequences, precautions (display text), precautionDetails (structured),
operations, recordType="prediction" and status=null. Disable lifecycle actions
when alertLifecycleAvailable is false. Keep action preconditions visible.

## Member 2 — ArrakisMap

map.asOf matches the dashboard. Index map.siteRiskUpdates by siteId. Each row
contains the original siteId and regionId, stormRiskIndex, wormRiskIndex,
environmentalRiskLevel (maximum current score), severity (highest reported
category) and arrivalMinutes (earliest known crossing, or null). A current
threat can therefore have arrivalMinutes=0. The risk and ETA can come from
different hazards. No combined probability is implied.

Supply a verified set of known_map_site_ids on POST. Without one all updates
remain in unresolvedSiteIds. Only join an exact verified siteId to an existing
marker id. Preserve the existing x/z, siteStatus and resource information.
Use a new sites array when changing measurements, demoMode=false and the
risk-zones filter. Keep richer metadata outside the renderer because its
normalizer discards unknown fields. For example:

```js
const unresolved = new Set(map.unresolvedSiteIds);
const updates = new Map(map.siteRiskUpdates.map(row => [row.siteId, row]));
const sites = catalogue.map(site => {
  const row = updates.get(site.id);
  if (!row || unresolved.has(site.id)) return site;
  return { ...site, environmentalRiskLevel: row.environmentalRiskLevel };
});
```

The renderer's 34/67 site cutoffs differ from the engine defaults 25/50/80.
Keep scores unchanged and display the engine label separately. This contribution
is not a complete renderer snapshot. spatialEventDataAvailable=false. It supplies
no active event, path, radius, coordinate, machinery or shield geometry. Do not
erase separately supplied telemetry or synthesize map events from alerts.

## Member 4 — operational authority

Provide consistent site, region and operation IDs, verified marker associations,
fresh assignments and measurement units. Use the regional request contract
in ../../app/member3_threats/API.md. The adapter validates request consistency,
not catalogue ownership. responsePlans, personnelRecords, safetyZones,
machineryTelemetry and shieldActive are explicitly null. Supply these and
incident lifecycle records separately from the authoritative system. Alert IDs
identify predicted warnings only. Advice never executes a command. No database,
shared app registration or frontend state is changed.

Run core tests from backend/src with
`python -B -m unittest discover -s threat_engine/tests` and API tests from
backend with `python -B -m unittest discover -s app/member3_threats/tests`.
