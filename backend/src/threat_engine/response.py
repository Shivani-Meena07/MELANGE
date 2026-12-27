"""Single-region MELANGE response advice. No operational side effects."""

from dataclasses import dataclass
from datetime import UTC, datetime
from enum import IntEnum, StrEnum
from hashlib import sha256
from typing import Iterable

from .impact import Comparison
from .schemas import (ResponseRecommendation, SandstormPrediction, SandwormPrediction,
                      Severity, ThreatKind)
from .shield import Assessment

Prediction = SandstormPrediction | SandwormPrediction


class Action(StrEnum):
    CONTINUE = "Continue extraction"
    MONITOR = "Increase environmental monitoring"
    SHIELD = "Activate shields"
    SECURE = "Secure machinery"
    REDUCE = "Reduce extraction activity"
    SUSPEND = "Temporarily suspend extraction"
    EVACUATE = "Recommend personnel evacuation"
    RELOCATE = "Recommend relocation"
    REQUEST = "Request additional information"


class Priority(IntEnum):
    PERSONNEL = 1
    MACHINERY = 2
    OPERATIONS = 3
    MONITORING = 4


def _identifier(value):
    if not isinstance(value, str) or not value or any(c.isspace() for c in value):
        raise ValueError("Expected a nonempty ID without whitespace")


@dataclass(frozen=True)
class Destination:
    site_id: str
    suitable: bool
    available: bool

    def __post_init__(self):
        _identifier(self.site_id)
        if type(self.suitable) is not bool or type(self.available) is not bool:
            raise ValueError("Destination checks must be boolean")


@dataclass(frozen=True)
class Advice:
    action: Action
    priority: Priority
    explanation: str
    preconditions: tuple[str, ...]
    destination_id: str | None = None


@dataclass(frozen=True)
class Alert:
    alert_id: str
    threat_kind: ThreatKind
    prediction_id: str
    region_id: str
    site_id: str | None
    severity: Severity
    detected_at: datetime
    issued_at: datetime
    arrival_minutes: int | None
    potential_consequences: str
    precautions: tuple[ResponseRecommendation, ...]
    operation_ids: tuple[str, ...]


@dataclass(frozen=True)
class Report:
    primary: Advice
    alternatives: tuple[Advice, ...]
    operation_ids: tuple[str, ...]
    available_minutes: float | None
    consequences: Comparison | None
    uncertainties: tuple[str, ...]
    alerts: tuple[Alert, ...]


def _key(*parts):
    return sha256(repr(parts).encode()).hexdigest()[:24]


def assess(predictions: Iterable[Prediction], *, detected_at: datetime,
           impact: Comparison | None = None, shield: Assessment | None = None,
           site_id: str | None = None, extraction_active: bool | None = None,
           shield_active: bool | None = None, destination: Destination | None = None) -> Report:
    """Use one synchronized snapshot, optionally scoped to a single site."""
    if not isinstance(detected_at, datetime) or detected_at.utcoffset() is None:
        raise ValueError("Caller must supply an offset-aware detection time")
    if site_id is not None:
        _identifier(site_id)
    for flag in (extraction_active, shield_active):
        if flag is not None and type(flag) is not bool:
            raise ValueError("Expected boolean state or None")
    if destination is not None and not isinstance(destination, Destination):
        raise ValueError("Expected Destination")
    by_kind = {}
    for p in predictions:
        if not isinstance(p, (SandstormPrediction, SandwormPrediction)):
            raise ValueError("Expected storm or worm prediction")
        kind = ThreatKind.SANDSTORM if isinstance(p, SandstormPrediction) else ThreatKind.SANDWORM
        if by_kind.setdefault(kind, p) != p:
            raise ValueError("Supply one consistent prediction per threat")
    storm = by_kind.get(ThreatKind.SANDSTORM)
    worm = by_kind.get(ThreatKind.SANDWORM)
    anchor = storm or worm
    if any(p.region_id != anchor.region_id or p.issued_at != anchor.issued_at
           for p in by_kind.values()):
        raise ValueError("Predictions must share region and issue time")
    elapsed = 0.
    if anchor:
        elapsed = (detected_at.astimezone(UTC) - anchor.issued_at.astimezone(UTC)).total_seconds() / 60
        if elapsed < 0:
            raise ValueError("Detection precedes prediction")
    if shield and (not storm or shield.region_id != storm.region_id or shield.issued_at != storm.issued_at):
        raise ValueError("Shield assessment requires an aligned storm prediction")
    sites = {s for s in (site_id, worm.site_id if worm else None, shield.site_id if shield else None) if s}
    if impact:
        for scenario in (impact.unshielded, impact.shielded):
            for row in scenario.operations:
                if not anchor or row.region_id != anchor.region_id:
                    raise ValueError("Impact region mismatch")
                sites.add(row.site_id)
    if len(sites) > 1:
        raise ValueError("Assess each site separately")
    site = next(iter(sites), None)
    off = impact.unshielded if impact else None
    operations = tuple(sorted({op.operation_id for op in off.operations})) if off else ()
    people = off.personnel_exposed if off else None
    machines = off.harvesters_at_risk if off else None
    loss = off.lost_tonnes if off else None
    tracked = [(k, by_kind[k]) for k in ThreatKind if k in by_kind
               and (by_kind[k].severity != Severity.LOW or by_kind[k].arrival_minutes is not None)]
    elevated = [p for _, p in tracked if p.severity in (Severity.HIGH, Severity.CRITICAL)
                or p.arrival_minutes is not None]
    remaining = None
    if elevated and all(p.arrival_minutes is not None for p in elevated):
        remaining = max(0., min(p.arrival_minutes for p in elevated) - elapsed)
    critical = any(p.severity == Severity.CRITICAL for p in elevated)
    urgent = bool(elevated) and (critical or remaining is None or remaining <= 30)
    gaps = set()
    if not storm or not worm:
        gaps.add("Incomplete storm and sandworm forecast coverage.")
    if extraction_active is None:
        gaps.add("Extraction status unknown.")
    if not impact:
        gaps.add("Operational impact and exposure unavailable.")
    else:
        gaps.update(off.uncertainties)
        gaps.update(impact.shielded.uncertainties)
        if None in (people, machines, loss, off.downtime_minutes):
            gaps.add("Incomplete operational totals.")
    if elevated and remaining is None:
        gaps.add("Earliest elevated threat arrival unknown.")
    if elevated and not operations and extraction_active:
        gaps.add("No affected operations identified for active extraction.")
    if not tracked and (people or machines or loss):
        gaps.add("Exposure estimates conflict with low forecasts.")
    unresolved_worm = shield and shield.concurrent_worm_risk and worm not in elevated
    if unresolved_worm:
        gaps.add("Shield assessment flags unresolved sandworm risk.")
    choices = []

    def add(action, priority, reason, *conditions, target=None):
        choices.append(Advice(action, priority, reason, conditions, target))

    if elevated and people:
        if urgent:
            add(Action.EVACUATE, Priority.PERSONNEL,
                f"{people} potentially exposed personnel and critical, imminent or uncertain timing.",
                "Confirm a safe route, transport and receiving capacity.")
        if (destination and destination.suitable and destination.available
                and site and destination.site_id != site):
            add(Action.RELOCATE, Priority.PERSONNEL,
                f"Caller verified suitability and availability at {destination.site_id}.",
                "Confirm transfer time and route safety.", target=destination.site_id)
    if elevated and people is None:
        gaps.add("Confirm personnel exposure before relying on the response plan.")

    if elevated and machines:
        add(Action.SECURE, Priority.MACHINERY, f"{machines} active harvesters potentially exposed.",
            "Confirm securing equipment will not delay personnel protection.")
    if storm in elevated:
        if not shield:
            gaps.add("No storm shield assessment.")
        else:
            if not shield.storm_window_protected:
                gaps.add(f"Storm protection incomplete. Strength margin {shield.shielded.strength_margin:g} "
                         f"points, energy margin {shield.shielded.energy_margin_kwh:g} kWh.")
            if shield.conditional:
                gaps.add("Shield assessment applies only to its modeled window.")
            if shield_active is None:
                gaps.add("Shield activation state unknown.")
            if storm.arrival_minutes is None or max(elapsed, storm.arrival_minutes) >= shield.window_minutes:
                gaps.add("Storm timing outside confirmed protection window.")
            elif (shield.storm_window_protected and shield.shielded.energy_margin_kwh >= 0
                  and shield_active is False and elapsed == 0):
                reason = (f"Storm load covered through +{shield.window_minutes} minutes from issue. "
                          f"Energy margin {shield.shielded.energy_margin_kwh:g} kWh. "
                          "No sandworm protection.")
                if loss is not None and impact.shielded.lost_tonnes is not None:
                    reason += f" Modeled loss {loss:g} t off, {impact.shielded.lost_tonnes:g} t on."
                add(Action.SHIELD, Priority.MACHINERY, reason,
                    "Recheck readiness, charge and activation time before use.")
                if (machines and worm not in elevated and not unresolved_worm and loss is not None
                        and impact.shielded.lost_tonnes is not None and impact.shielded.lost_tonnes < loss):
                    choices[-2], choices[-1] = choices[-1], choices[-2]
            elif elapsed > 0 and shield_active is False:
                gaps.add("Refresh shield assessment for a delayed start.")

    if elevated and extraction_active:
        action = Action.SUSPEND if urgent else Action.REDUCE
        reason = "Critical, imminent or uncertain arrival." if urgent else "Elevated threat beyond 30 minutes."
        if loss is not None:
            reason += f" Estimated unshielded production at risk: {loss:g} metric tonnes."
        if worm in elevated:
            reason += " Storm shields cannot mitigate the modeled sandworm threat."
        add(action, Priority.OPERATIONS, reason, "Confirm operating constraints with the site lead.")
    if tracked and not elevated:
        add(Action.MONITOR, Priority.OPERATIONS, "Moderate conditions without a modeled crossing.")
    if gaps:
        add(Action.REQUEST, Priority.PERSONNEL if elevated and people is None else Priority.OPERATIONS,
            " ".join(sorted(gaps)))
    if not tracked and not gaps and extraction_active and not (people or machines or loss):
        add(Action.CONTINUE, Priority.OPERATIONS, "Both forecasts low without a modeled crossing.",
            "Reassess when conditions change.")
    if elevated or not choices:
        add(Action.MONITOR, Priority.MONITORING, "Track signal changes and refresh the assessment.")
    choices.sort(key=lambda a: a.priority)
    alerts = []
    for kind, pred in tracked:
        key = _key(kind.value, pred.region_id, site, pred.prediction_id,
                   pred.issued_at.astimezone(UTC).isoformat())
        consequence = ("Wind and dust may disrupt work and reduce visibility." if pred is storm
                       else "Seismic activity may expose crews and machinery. Shields offer no modeled protection.")
        precautions = tuple(ResponseRecommendation(
            f"REC-{_key(key, a.action.value, a.destination_id)}", pred.prediction_id, kind,
            a.action.value, a.explanation, operations) for a in choices
            if pred is storm or a.action != Action.SHIELD)
        alerts.append(Alert(f"ENV-{key}", kind, pred.prediction_id, pred.region_id, site, pred.severity,
                            detected_at, pred.issued_at, pred.arrival_minutes, consequence,
                            precautions, operations))
    return Report(choices[0], tuple(choices[1:]), operations, remaining, impact,
                  tuple(sorted(gaps)), tuple(alerts))
