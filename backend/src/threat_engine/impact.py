"""Deterministic regional impact scenarios. See IMPACT.md for scope and units."""

from dataclasses import dataclass
from math import fsum, isfinite
from typing import Iterable

from .schemas import OperationalExposure, SandstormPrediction, SandwormPrediction, Severity
from .shield import Assessment


def _id(value):
    if not isinstance(value, str) or not value or any(c.isspace() for c in value):
        raise ValueError("Expected a nonempty ID without whitespace")


@dataclass(frozen=True, kw_only=True)
class Exposure:
    operation_id: str
    site_id: str
    region_id: str
    active: bool | None = None
    personnel_count: int | None = None
    active_harvester_count: int | None = None
    extraction_tonnes_per_hour: float | None = None
    personnel_ids: frozenset[str] | None = None
    harvester_ids: frozenset[str] | None = None

    @classmethod
    def from_shared(cls, row: OperationalExposure, *, active: bool | None):
        return cls(operation_id=row.operation_id, site_id=row.site_id, region_id=row.region_id,
                   active=active, personnel_count=row.personnel_count,
                   active_harvester_count=row.active_harvester_count,
                   extraction_tonnes_per_hour=row.extraction_tonnes_per_hour)

    def __post_init__(self):
        for value in (self.operation_id, self.site_id, self.region_id):
            _id(value)
        if self.active is not None and type(self.active) is not bool:
            raise ValueError("Expected boolean activity or None")
        for count, ids in ((self.personnel_count, self.personnel_ids),
                           (self.active_harvester_count, self.harvester_ids)):
            if count is not None and (type(count) is not int or count < 0):
                raise ValueError("Invalid resource count")
            if ids is not None:
                if not isinstance(ids, frozenset) or (count is not None and count != len(ids)):
                    raise ValueError("Expected complete, consistent resource IDs")
                for value in ids:
                    _id(value)
        rate = self.extraction_tonnes_per_hour
        if rate is not None and (type(rate) not in (int, float) or not isfinite(rate) or rate < 0):
            raise ValueError("Invalid extraction rate")


@dataclass(frozen=True)
class Settings:
    storm_fraction: float = 1.0
    worm_fraction: float = 1.0

    def __post_init__(self):
        for x in (self.storm_fraction, self.worm_fraction):
            if type(x) not in (int, float) or not 0 <= x <= 1:
                raise ValueError("Expected disruption fraction in [0,1]")


@dataclass(frozen=True)
class OperationImpact:
    region_id: str
    site_id: str
    operation_id: str
    personnel_exposed: int | None
    harvesters_at_risk: int | None
    downtime_minutes: float | None
    lost_tonnes: float | None
    reasons: tuple[str, ...]


@dataclass(frozen=True)
class Scenario:
    operations: tuple[OperationImpact, ...]
    personnel_exposed: int | None
    harvesters_at_risk: int | None
    downtime_minutes: float | None
    lost_tonnes: float | None
    uncertainties: tuple[str, ...]
    explanations: tuple[str, ...] = ()

    @property
    def affected_regions(self) -> frozenset[str]:
        return frozenset(op.region_id for op in self.operations)

    @property
    def affected_sites(self) -> frozenset[str]:
        return frozenset(op.site_id for op in self.operations)


@dataclass(frozen=True)
class Comparison:
    unshielded: Scenario
    shielded: Scenario
    settings: Settings
    assumptions: tuple[str, ...]


# Half-open minutes from issue, with a relative disruption multiplier.
Span = tuple[float, float, float]


def _integrate(spans: list[Span]) -> tuple[float, float]:
    bounds = sorted({t for a, b, _ in spans for t in (a, b)})
    downtime = equivalent = 0.
    for start, end in zip(bounds, bounds[1:]):
        fraction = max((f for a, b, f in spans if a <= start < b), default=0)
        if fraction > 0:
            downtime += end - start
            equivalent += (end - start) * fraction
    return downtime, equivalent


def _protected(start, end, assessment):
    """Recover the powered portion from Phase 5's interval-average residual."""
    spans = []
    for interval in assessment.shielded.intervals:
        a = interval.start_minutes
        b = a + interval.minutes
        if b <= start or a >= end or not interval.load:
            continue
        split = a + interval.powered_minutes
        if split > a:
            mean_fraction = interval.mean_residual_load / interval.load
            ratio = 1 - (1 - mean_fraction) * interval.minutes / interval.powered_minutes
            if ratio > 1e-10 and min(end, split) > max(start, a):
                spans.append((max(start, a), min(end, split), min(1., ratio)))
        if min(end, b) > max(start, split):
            spans.append((max(start, split), min(end, b), 1.))
    return spans


def _resources(rows, people):
    known = set()
    anonymous = []
    for row in rows:
        ids, count = ((row.personnel_ids, row.personnel_count) if people else
                      (row.harvester_ids, row.active_harvester_count))
        if ids is not None:
            known.update(ids)
        elif count is None:
            return None
        elif count:
            anonymous.append(count)
    if not anonymous:
        return len(known)
    return anonymous[0] if len(anonymous) == 1 and not known else None


def assess(exposures: Iterable[Exposure] | None, *,
           storm: SandstormPrediction | None = None, worm: SandwormPrediction | None = None,
           storm_minutes: int | None = None, worm_minutes: int | None = None,
           shields: Iterable[Assessment] = (), settings: Settings = Settings()) -> Comparison:
    """Assess one synchronized pair of predictions over caller-listed operations."""
    assumptions = ("Modeled disruption only. Risk indices are not probabilities.",
                   "One production stream per operation. Overlap uses maximum disruption.",
                   "Worm exposure remains regional. Shields only mitigate storm load.")
    rows = {}
    sites = {}
    for row in (() if exposures is None else exposures):
        if not isinstance(row, Exposure):
            raise ValueError("Expected Exposure or Exposure.from_shared")
        if rows.setdefault(row.operation_id, row) != row:
            raise ValueError("Conflicting operation records")
        if sites.setdefault(row.site_id, row.region_id) != row.region_id:
            raise ValueError("Conflicting site regions")

    threats = []
    for pred, kind, duration, fraction in (
        (storm, SandstormPrediction, storm_minutes, settings.storm_fraction),
        (worm, SandwormPrediction, worm_minutes, settings.worm_fraction),
    ):
        if duration is not None and (type(duration) is not int or duration <= 0 or pred is None):
            raise ValueError("Expected positive duration with a prediction")
        if pred is not None:
            if not isinstance(pred, kind):
                raise ValueError("Unexpected prediction type")
            if pred.arrival_minutes is not None or pred.severity in (Severity.HIGH, Severity.CRITICAL):
                threats.append((pred, duration, fraction))
    if storm and worm and storm.issued_at != worm.issued_at:
        raise ValueError("Predictions must share an issue time")
    if worm and sites.get(worm.site_id, worm.region_id) != worm.region_id:
        raise ValueError("Worm site conflicts with exposure region")
    by_site = {}
    for shield in shields:
        if (not isinstance(shield, Assessment) or storm is None
                or shield.region_id != storm.region_id or shield.issued_at != storm.issued_at
                or sites.get(shield.site_id, shield.region_id) != shield.region_id
                or by_site.setdefault(shield.site_id, shield) != shield):
            raise ValueError("Expected one aligned shield assessment per site")

    def scenario(protected):
        if exposures is None or (storm is None and worm is None):
            return Scenario((), None, None, None, None, ("Missing exposure inventory or predictions.",))
        affected = []
        impacts = []
        all_spans = []
        notes = set()
        explanations = set()
        if not threats:
            explanations.add("No current or projected elevated threat in supplied predictions.")
        for key in sorted(rows):
            row = rows[key]
            reasons = []
            spans = []
            uncertain = False
            for pred, duration, fraction in threats:
                if pred.region_id != row.region_id:
                    continue
                start = pred.arrival_minutes
                label = "Storm" if pred is storm else "Sandworm"
                issue = None
                if start is None or duration is None:
                    issue = f"{label} arrival or duration unknown."
                elif protected and pred is storm:
                    shield = by_site.get(row.site_id)
                    if shield is None or start + duration > shield.window_minutes:
                        issue = "Missing or incomplete shield assessment."
                    else:
                        if shield.conditional:
                            notes.add("Shield protection conditional on modeled forecast window.")
                        residual = _protected(start, start + duration, shield)
                        if not residual:
                            explanations.add(f"{row.site_id}: no residual storm load in supplied span.")
                            continue
                        spans.extend((a, b, f * fraction) for a, b, f in residual)
                        reasons.append("Storm disruption scaled by interval residual load.")
                else:
                    spans.append((start, start + duration, fraction))
                if issue:
                    notes.add(issue)
                    uncertain |= fraction > 0
                reasons.append(issue or f"{label} exposure from +{start} minutes for {duration} minutes.")
            if not reasons:
                continue
            affected.append(row)
            downtime, equivalent = _integrate(spans)
            rate = row.extraction_tonnes_per_hour
            if row.active is False or (not uncertain and not downtime):
                downtime = loss = 0.
                if row.active is False:
                    reasons.append("Extraction inactive.")
            else:
                if row.active is None or uncertain:
                    downtime = None
                else:
                    all_spans.extend(spans)
                loss = 0. if rate == 0 else (
                    None if downtime is None or rate is None else equivalent * rate / 60)
            if downtime is None or loss is None:
                notes.add("Incomplete operational or threat data. Full totals unavailable.")
            impacts.append(OperationImpact(row.region_id, row.site_id, key, _resources([row], True),
                                           _resources([row], False), downtime, loss, tuple(reasons)))
        people, machines = _resources(affected, True), _resources(affected, False)
        if people is None or machines is None:
            notes.add("Resource counts missing or shared assignments cannot be resolved.")
        total_time = None if any(i.downtime_minutes is None for i in impacts) else _integrate(all_spans)[0]
        total_loss = None if any(i.lost_tonnes is None for i in impacts) else fsum(i.lost_tonnes for i in impacts)
        return Scenario(tuple(impacts), people, machines, total_time, total_loss,
                        tuple(sorted(notes)), tuple(sorted(explanations)))

    return Comparison(scenario(False), scenario(True), settings, assumptions)
