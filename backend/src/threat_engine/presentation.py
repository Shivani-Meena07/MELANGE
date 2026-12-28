"""Pure projections of a completed regional assessment. No engine calls or I/O."""

from datetime import UTC, datetime
from math import isfinite
from typing import Collection

from . import regional, response, service
from .history import REGIONS
from .schemas import Severity, ThreatKind

_NAMES = {r.region_id: r.name for r in REGIONS}
DEFAULT_REFERENCE_M = 1800.0


def format_arrival(minutes: int | None) -> str:
    if minutes is None:
        return "Unknown"
    if minutes == 0:
        return "Now"
    hours, minutes = divmod(minutes, 60)
    return " ".join(part for part in (f"{hours}h" if hours else "", f"{minutes}m" if minutes else "") if part)


def format_timestamp(value: datetime) -> str:
    if value.utcoffset() is None:
        raise ValueError("Expected an offset-aware timestamp")
    utc = value.astimezone(UTC)
    month = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()[utc.month - 1]
    return f"{utc:%H:%M} · {utc.day:02} {month} UTC"


def visibility_index(metres: float, reference_m: float = DEFAULT_REFERENCE_M) -> float:
    if type(reference_m) not in (int, float) or not isfinite(reference_m) or reference_m <= 0:
        raise ValueError("Visibility reference must be positive and finite")
    return round(min(1., max(0., metres / reference_m)) * 100, 2)


def _risk(site):
    storm, worm = site.storm.prediction, site.worm
    eta = min((p.arrival_minutes for p in (storm, worm) if p.arrival_minutes is not None),
              default=None)
    return {
        "siteId": site.site_id, "regionId": site.region_id,
        "stormRiskIndex": storm.risk_score.points, "wormRiskIndex": worm.risk_score.points,
        "environmentalRiskLevel": max(storm.risk_score.points, worm.risk_score.points),
        "severity": max(storm.severity, worm.severity, key=tuple(Severity).index).value,
        "arrivalMinutes": eta,
    }


def build_map_overlay(batch: regional.Assessment, known_map_site_ids: Collection[str] = ()):
    if isinstance(known_map_site_ids, str) or any(
            not isinstance(key, str) or not key or key.strip() != key for key in known_map_site_ids):
        raise ValueError("Supply a collection of exact map site IDs")
    known = set(known_map_site_ids)
    updates = [_risk(s) for r in batch.regions for s in r.sites]
    return {
        "asOf": service.to_data(batch.as_of),
        "siteRiskUpdates": updates,
        "unresolvedSiteIds": [r["siteId"] for r in updates if r["siteId"] not in known],
        "spatialEventDataAvailable": False,
    }


def _forecast(site, reference):
    current = site.current_weather
    storm, worm = site.storm.prediction, site.worm
    timeline = [{
        "label": f"+{i}H" if i else "NOW", "observedAt": service.to_data(row.observed_at),
        "displayTime": format_timestamp(row.observed_at), "wind": row.wind_speed_kmh,
        "dust": row.dust_density_pct, "visibilityM": row.visibility_m,
        "visibility": visibility_index(row.visibility_m, reference),
    } for i, row in enumerate(site.hourly)]
    eta = format_arrival(storm.arrival_minutes)
    cards = [
        ("Current Wind Speed", f"{current.wind_speed_kmh:g} km/h",
         f"Projected peak {storm.peak_wind_kmh:g} km/h", "pulse", "amber"),
        ("Dust Density", f"{current.dust_density_pct:g}%",
         f"At +4h {timeline[-1]['dust']:g}%", "resources", "amber"),
        ("Visibility", f"{current.visibility_m:g} m",
         f"Projected minimum {storm.minimum_visibility_m:g} m", "eye", "amber"),
        ("Storm Severity", storm.severity.value.upper(), f"Threshold crossing: {eta}", "warning",
         "red" if storm.severity in (Severity.HIGH, Severity.CRITICAL) else "amber"),
    ]
    return {
        "forecast": {
            "windSpeedKmh": current.wind_speed_kmh, "dustDensityPct": current.dust_density_pct,
            "visibilityM": current.visibility_m, "stormSeverity": storm.severity.value,
            "stormRiskIndex": storm.risk_score.points, "wormRiskIndex": worm.risk_score.points,
            "wormSeverity": worm.severity.value, "arrivalMinutes": storm.arrival_minutes,
            "arrivalLabel": eta, "wormArrivalMinutes": worm.arrival_minutes,
            "wormArrivalLabel": format_arrival(worm.arrival_minutes),
            "peakWindKmh": storm.peak_wind_kmh, "minimumVisibilityM": storm.minimum_visibility_m,
        },
        "forecastStats": [dict(label=k, value=v, trend=t, icon=i, tone=c)
                          for k, v, t, i, c in cards],
        "forecastTimeline": timeline,
        "chartScale": {"windMaxKmh": 150, "dustMaxPct": 100, "visibilityMaxIndex": 100,
                       "visibilityReferenceM": reference},
    }


def _zone(region):
    summary = region.summary
    return {
        "regionId": region.region_id, "region": _NAMES.get(region.region_id, region.region_id),
        "stormRisk": summary.highest_storm_score, "wormRisk": summary.highest_worm_score,
        "risk": max(summary.highest_storm_score, summary.highest_worm_score),
        "severity": summary.highest_severity.value,
        "arrivalMinutes": summary.earliest_known_arrival_minutes,
        "arrival": format_arrival(summary.earliest_known_arrival_minutes),
    }


def _alert(alert: response.Alert):
    kind = "Sandstorm" if alert.threat_kind == ThreatKind.SANDSTORM else "Sandworm"
    timing = format_arrival(alert.arrival_minutes)
    return {
        "id": alert.alert_id, "predictionId": alert.prediction_id, "threatKind": alert.threat_kind.value,
        "title": f"{kind} risk forecast", "regionId": alert.region_id, "siteId": alert.site_id,
        "region": _NAMES.get(alert.region_id, alert.region_id), "severity": alert.severity.value,
        "issuedAt": service.to_data(alert.issued_at), "detectedAt": service.to_data(alert.detected_at),
        "detected": format_timestamp(alert.detected_at), "arrivalMinutes": alert.arrival_minutes,
        "arrival": timing, "status": None, "recordType": "prediction",
        "description": f"Modeled {kind.lower()} risk. Threshold crossing: {timing}.",
        "consequences": alert.potential_consequences,
        "precautions": ". ".join(p.action for p in alert.precautions),
        "precautionDetails": service.to_data(alert.precautions),
        "operations": list(alert.operation_ids),
    }


def _totals(summary):
    return {"unshielded": service.to_data(summary.unshielded),
            "shielded": service.to_data(summary.shielded),
            "avoidedTonnes": summary.avoided_tonnes, "uncertainties": list(summary.uncertainties)}


def project(batch: regional.Assessment, *, selected_site_id: str | None = None,
            selected_region_id: str | None = None, visibility_reference_m: float = DEFAULT_REFERENCE_M,
            known_map_site_ids: Collection[str] = ()) -> dict:
    """Prefer the first input-order-independent Phase 10 match when selection is omitted."""
    match = next(((r, s) for r in batch.regions for s in r.sites
                  if (selected_region_id is None or r.region_id == selected_region_id)
                  and (selected_site_id is None or s.site_id == selected_site_id)), None)
    if match is None:
        raise ValueError("Unknown site, region or mismatched selection")
    region, site = match
    name = _NAMES.get(region.region_id, region.region_id)
    risk = _risk(site)

    def action(advice):
        return {
            "title": advice.action.value, "priority": advice.priority.value,
            "regionId": region.region_id, "siteId": site.site_id, "region": name,
            "severity": risk["severity"], "explanation": advice.explanation,
            "availableMinutes": site.available_minutes, "affectedOperations": list(site.operation_ids),
            "preconditions": list(advice.preconditions), "destinationId": advice.destination_id,
        }

    dashboard = {
        "asOf": service.to_data(batch.as_of), "displayTime": format_timestamp(batch.as_of),
        "selectedRegionId": region.region_id, "selectedSiteId": site.site_id, "regionName": name,
        **_forecast(site, visibility_reference_m),
        "priorityAction": action(site.primary),
        "alternativeActions": [action(a) for a in site.alternatives],
        "shieldAssessment": service.to_data(site.shield),
        "operationalImpact": service.to_data(site.impact),
        "assumptions": list(dict.fromkeys((*batch.assumptions, *site.assumptions))),
        "uncertainties": list(site.uncertainties),
        "selectedRegionTotals": _totals(region.summary),
        "portfolioTotals": _totals(batch.summary),
        "threatZones": sorted((_zone(r) for r in batch.regions), key=lambda z: (-z["risk"], z["regionId"])),
        "alerts": [_alert(a) for a in batch.summary.alerts],
        "alertLifecycleAvailable": False, "responsePlans": None, "personnelRecords": None,
        "safetyZones": None, "machineryTelemetry": None, "shieldActive": None,
    }
    return {"dashboard": dashboard, "map": build_map_overlay(batch, known_map_site_ids)}
