"""Synchronized summaries of independent Phase 8 site simulations."""

from collections import defaultdict
from dataclasses import dataclass
from datetime import UTC, datetime
from math import fsum
from typing import Iterable

from . import impact, response, service
from .schemas import Severity


@dataclass(frozen=True)
class Advisory:
    region_id: str
    site_id: str
    operation_ids: tuple[str, ...]
    available_minutes: float | None
    site_rank: int
    advice: response.Advice


@dataclass(frozen=True)
class Totals:
    affected_site_ids: tuple[str, ...]
    affected_operation_ids: tuple[str, ...]
    affected_site_count: int | None
    affected_operation_count: int | None
    personnel_exposed: int | None
    harvesters_at_risk: int | None
    lost_tonnes: float | None
    elapsed_downtime_minutes: float | None


@dataclass(frozen=True)
class Summary:
    highest_storm_score: float
    highest_worm_score: float
    highest_severity: Severity
    earliest_known_arrival_minutes: int | None
    unshielded: Totals
    shielded: Totals
    avoided_tonnes: float | None
    alerts: tuple[response.Alert, ...]
    recommendations: tuple[Advisory, ...]
    uncertainties: tuple[str, ...]


@dataclass(frozen=True)
class Region:
    region_id: str
    sites: tuple[service.Assessment, ...]
    summary: Summary


@dataclass(frozen=True)
class Assessment:
    as_of: datetime
    regions: tuple[Region, ...]
    summary: Summary
    assumptions: tuple[str, ...]


def _totals(scenarios, allocations, complete, notes, label):
    sites = set()
    operations = set()
    losses = []
    durations = []
    for scenario in scenarios:
        sites.update(scenario.affected_sites)
        operations.update(op.operation_id for op in scenario.operations)
        losses.append(scenario.lost_tonnes)
        durations.append(scenario.downtime_minutes)
    affected = [allocations[key] for key in sorted(operations)]
    people = impact._resources(affected, True) if complete else None
    machines = impact._resources(affected, False) if complete else None
    if people is None or machines is None:
        notes.add(f"{label}: missing counts or unresolved overlap in resource assignments.")
    if None in durations or sum(d > 0 for d in durations) > 1:
        elapsed = None
        notes.add(f"{label}: combined downtime cannot be inferred from site durations.")
    else:
        elapsed = max(durations)
    loss = None if None in losses else fsum(losses)
    return Totals(tuple(sorted(sites)), tuple(sorted(operations)),
                  len(sites) if complete else None, len(operations) if complete else None,
                  people, machines, loss, elapsed)


def _rank(item):
    time = item.available_minutes
    return (item.advice.priority, time is None, time, item.site_rank, item.region_id, item.site_id)


def _summarize(sites, allocations, missing):
    notes = set()
    alerts = {}
    recommendations = {}
    predictions = []
    complete = True
    for site in sites:
        predictions.extend((site.storm.prediction, site.worm))
        notes.update(f"{site.site_id}: {message}" for message in site.uncertainties)
        if site.site_id in missing:
            complete = False
            notes.add(f"{site.site_id}: inventory unknown. Affected IDs are partial.")
        for alert in site.alerts:
            alerts.setdefault((site.region_id, site.site_id, alert.alert_id), alert)
        for rank, advice in enumerate((site.primary, *site.alternatives), 1):
            key = (site.region_id, site.site_id, site.operation_ids, advice)
            recommendations.setdefault(key, Advisory(
                site.region_id, site.site_id, site.operation_ids, site.available_minutes, rank, advice))

    off = _totals((s.impact.unshielded for s in sites), allocations, complete, notes, "Unshielded")
    on = _totals((s.impact.shielded for s in sites), allocations, complete, notes, "Shielded")
    avoided = None if None in (off.lost_tonnes, on.lost_tonnes) else off.lost_tonnes - on.lost_tonnes
    return Summary(
        highest_storm_score=max(s.storm.prediction.risk_score.points for s in sites),
        highest_worm_score=max(s.worm.risk_score.points for s in sites),
        highest_severity=max((p.severity for p in predictions), key=tuple(Severity).index),
        earliest_known_arrival_minutes=min(
            (p.arrival_minutes for p in predictions if p.arrival_minutes is not None), default=None),
        unshielded=off, shielded=on, avoided_tonnes=avoided,
        alerts=tuple(alerts.values()), recommendations=tuple(sorted(recommendations.values(), key=_rank)),
        uncertainties=tuple(sorted(notes)))


def assess(snapshots: Iterable[service.Snapshot]) -> Assessment:
    """Validate the batch and evaluate each site once. No partial success."""
    by_site = {}
    allocations = {}
    missing = set()
    instant = None
    for item in snapshots:
        if not isinstance(item, service.Snapshot):
            raise ValueError("Expected service.Snapshot records")
        if not isinstance(item.as_of, datetime) or item.as_of.utcoffset() is None:
            raise ValueError("Expected an offset-aware common timestamp")
        now = item.as_of.astimezone(UTC)
        if instant is not None and instant != now:
            raise ValueError("Sites must share a simulation instant")
        instant = now
        if not isinstance(item.site_id, str) or item.site_id in by_site:
            raise ValueError("Expected distinct site identifiers")
        by_site[item.site_id] = item
        if item.operations is None:
            missing.add(item.site_id)
        else:
            for op in item.operations:
                if not isinstance(op, impact.Exposure) or op.site_id != item.site_id or op.region_id != item.region_id:
                    raise ValueError("Operation does not match its site and region")
                if allocations.setdefault(op.operation_id, op) != op:
                    raise ValueError("Conflicting operation identifier")
    if not by_site:
        raise ValueError("Supply at least one site")
    groups = defaultdict(list)
    for key in sorted(by_site):
        result = service.assess(by_site[key])
        groups[result.region_id].append(result)
    regions = tuple(Region(key, tuple(sites), _summarize(sites, allocations, missing))
                    for key, sites in sorted(groups.items()))
    all_sites = tuple(site for region in regions for site in region.sites)
    return Assessment(instant, regions, _summarize(all_sites, allocations, missing), (
        "Maximum current site scores are simulated regional indices, not combined probabilities.",
        "Each operation identifies a distinct production stream. Resources use globally stable IDs.",
        "Affected IDs indicate potential exposure. Unknown totals are null.",
        "Recommendations remain site-specific and advisory.",
    ))
