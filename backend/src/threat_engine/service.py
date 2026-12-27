"""One synchronized site assessment. No I/O or wall-clock dependencies."""

from dataclasses import dataclass, fields, is_dataclass
from datetime import UTC, datetime
from enum import Enum
import json
from math import isfinite

from . import impact, response, sandstorm, sandworm, shield
from .schemas import EnvironmentalReading, SandwormPrediction


@dataclass(frozen=True, kw_only=True)
class Snapshot:
    region_id: str
    site_id: str
    as_of: datetime
    weather: tuple[EnvironmentalReading, ...]
    signals: tuple[sandworm.Observation, ...]
    operations: tuple[impact.Exposure, ...] | None = None
    device: shield.Shield | None = None
    storm_minutes: int | None = None
    worm_minutes: int | None = None
    destination: response.Destination | None = None
    storm_settings: sandstorm.Settings = sandstorm.Settings()
    worm_settings: sandworm.Settings = sandworm.Settings()
    load_settings: shield.LoadSettings = shield.LoadSettings()
    disruption: impact.Settings = impact.Settings()


@dataclass(frozen=True)
class Assessment:
    region_id: str
    site_id: str
    as_of: datetime
    current_weather: EnvironmentalReading
    current_signals: sandworm.Observation
    storm: sandstorm.Forecast
    hourly: tuple[EnvironmentalReading, ...]
    worm: SandwormPrediction
    worm_scores: tuple[float, ...]
    worm_contributions: sandworm.Factors
    shield: shield.Assessment | None
    impact: impact.Comparison
    primary: response.Advice
    alternatives: tuple[response.Advice, ...]
    alerts: tuple[response.Alert, ...]
    operation_ids: tuple[str, ...]
    available_minutes: float | None
    storm_minutes: int | None
    worm_minutes: int | None
    assumptions: tuple[str, ...]
    uncertainties: tuple[str, ...]


def assess(snapshot: Snapshot) -> Assessment:
    s = snapshot
    if not isinstance(s.as_of, datetime) or s.as_of.utcoffset() is None:
        raise ValueError("Supply an offset-aware simulation time")
    now = s.as_of.astimezone(UTC)
    for readings, expected in ((s.weather, EnvironmentalReading), (s.signals, sandworm.Observation)):
        if not isinstance(readings, tuple) or not readings or any(
                not isinstance(r, expected) or r.region_id != s.region_id for r in readings):
            raise ValueError("Expected nonempty regional observation tuples")
    for minutes in (s.storm_minutes, s.worm_minutes):
        if minutes is not None and (type(minutes) is not int or minutes <= 0):
            raise ValueError("Expected positive whole minutes or None")
    if s.device is not None and (not isinstance(s.device, shield.Shield)
                                 or s.device.spec.site_id != s.site_id):
        raise ValueError("Shield must belong to the assessed site")
    active = None
    if s.operations is not None:
        if not isinstance(s.operations, tuple) or any(
                not isinstance(op, impact.Exposure) or op.site_id != s.site_id
                or op.region_id != s.region_id for op in s.operations):
            raise ValueError("Operations must match snapshot region and site")
        if any(op.active is True for op in s.operations):
            active = True
        elif all(op.active is False for op in s.operations):
            active = False

    atmosphere = sandstorm.predict(s.weather, as_of=now, settings=s.storm_settings)
    seismic = sandworm.predict(s.signals, as_of=now, settings=s.worm_settings)
    worm = seismic.for_site(s.site_id)
    storm = atmosphere.prediction
    protection = None
    if s.device is not None:
        span = None
        if storm.arrival_minutes is not None and s.storm_minutes is not None:
            span = storm.arrival_minutes + s.storm_minutes
        protection = shield.assess(s.device, atmosphere, duration_minutes=span,
                                   worm=worm, settings=s.load_settings)
    comparison = impact.assess(
        s.operations, storm=storm, worm=worm, storm_minutes=s.storm_minutes,
        worm_minutes=s.worm_minutes, shields=(protection,) if protection else (),
        settings=s.disruption)
    plan = response.assess(
        (storm, worm), detected_at=now, impact=comparison, shield=protection,
        site_id=s.site_id, extraction_active=active, destination=s.destination,
        shield_active=s.device.spec.active if s.device else None)
    assumptions = comparison.assumptions + (
        "Regional forecasts applied to the caller's site at the simulation instant.",
        "Forecasts start at issuance and advance every 15 minutes. Arrival offsets use minutes.",
        "Scores and strength are simulated points. Production uses metric tonnes.",
        "Storm contributions are wind, dust, visibility loss and trend points in that order.",
        "Shield intervals use load points, minutes and kWh. Seismic and vibration indices use 0-100.",
        "Equipment and operations are caller snapshots at issuance. Recommendations are advisory.",
    )
    return Assessment(
        region_id=s.region_id, site_id=s.site_id, as_of=now,
        current_weather=s.weather[-1], current_signals=s.signals[-1],
        storm=atmosphere, hourly=atmosphere.hourly, worm=worm, worm_scores=seismic.scores,
        worm_contributions=seismic.contributions, shield=protection, impact=comparison,
        primary=plan.primary, alternatives=plan.alternatives, alerts=plan.alerts,
        operation_ids=plan.operation_ids, available_minutes=plan.available_minutes,
        storm_minutes=s.storm_minutes, worm_minutes=s.worm_minutes,
        assumptions=assumptions, uncertainties=plan.uncertainties)


def to_data(value):
    """Convert engine objects into plain JSON values, preserving named factors."""
    if isinstance(value, Enum):
        return to_data(value.value)
    if isinstance(value, datetime):
        if value.utcoffset() is None:
            raise ValueError("Cannot serialize a naive timestamp")
        return value.astimezone(UTC).isoformat()
    if is_dataclass(value):
        return {f.name: to_data(getattr(value, f.name)) for f in fields(value)}
    if isinstance(value, tuple) and hasattr(value, "_asdict"):
        return to_data(value._asdict())
    if isinstance(value, dict):
        return {key: to_data(item) for key, item in value.items()}
    if isinstance(value, frozenset):
        return sorted(to_data(item) for item in value)
    if isinstance(value, (tuple, list)):
        return [to_data(item) for item in value]
    if isinstance(value, float) and not isfinite(value):
        raise ValueError("Nonfinite JSON number")
    if value is None or isinstance(value, (str, int, float, bool)):
        return value
    raise TypeError(f"Unsupported JSON type: {type(value).__name__}")


def to_json(value) -> str:
    return json.dumps(to_data(value), allow_nan=False, indent=2, sort_keys=True)
