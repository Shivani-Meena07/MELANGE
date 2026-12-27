"""Provisional region and operational contracts pending team agreement.

IDs are opaque, case-sensitive strings supplied by the owning module.
Timestamps must include a UTC offset. Durations are relative to the forecast.
"""

from dataclasses import dataclass
from datetime import datetime
from enum import StrEnum
from math import isfinite


def _text(name: str, value: str) -> None:
    if not isinstance(value, str) or not value or value != value.strip():
        raise ValueError(f"{name} must be nonempty text without outer whitespace")


def _id(name: str, value: str) -> None:
    _text(name, value)
    if any(char.isspace() for char in value):
        raise ValueError(f"{name} cannot contain whitespace")


def _measure(name: str, value: float, maximum: float | None = None) -> None:
    if type(value) not in (int, float) or not isfinite(value) or value < 0:
        raise ValueError(f"{name} must be a finite nonnegative number")
    if maximum is not None and value > maximum:
        raise ValueError(f"{name} cannot exceed {maximum}")


def _count(name: str, value: int) -> None:
    if type(value) is not int or value < 0:
        raise ValueError(f"{name} must be a nonnegative integer")


def _timestamp(value: datetime) -> None:
    if not isinstance(value, datetime) or value.utcoffset() is None:
        raise ValueError("Timestamp requires a UTC offset")


class Severity(StrEnum):
    LOW = "Low"
    MODERATE = "Moderate"
    HIGH = "High"
    CRITICAL = "Critical"


class ThreatKind(StrEnum):
    SANDSTORM = "sandstorm"
    SANDWORM = "sandworm"


@dataclass(frozen=True, slots=True)
class Region:
    region_id: str
    name: str

    def __post_init__(self) -> None:
        _id("region_id", self.region_id)
        _text("name", self.name)


@dataclass(frozen=True, slots=True)
class EnvironmentalReading:
    region_id: str
    observed_at: datetime
    wind_speed_kmh: float
    dust_density_pct: float
    visibility_m: float

    def __post_init__(self) -> None:
        _id("region_id", self.region_id)
        _timestamp(self.observed_at)
        _measure("wind_speed_kmh", self.wind_speed_kmh)
        _measure("dust_density_pct", self.dust_density_pct, 100)
        _measure("visibility_m", self.visibility_m)


@dataclass(frozen=True, slots=True)
class SimulatedRiskScore:
    """Simulation index from 0 to 100. No calibrated probability is implied."""

    points: float

    def __post_init__(self) -> None:
        _measure("points", self.points, 100)


@dataclass(frozen=True, slots=True, kw_only=True)
class _Prediction:
    prediction_id: str
    region_id: str
    issued_at: datetime
    risk_score: SimulatedRiskScore
    severity: Severity
    arrival_minutes: int | None = None

    def __post_init__(self) -> None:
        _id("prediction_id", self.prediction_id)
        _id("region_id", self.region_id)
        _timestamp(self.issued_at)
        if not isinstance(self.risk_score, SimulatedRiskScore):
            raise ValueError("risk_score requires a SimulatedRiskScore")
        if not isinstance(self.severity, Severity):
            raise ValueError("severity requires a Severity member")
        if self.arrival_minutes is not None:
            _count("arrival_minutes", self.arrival_minutes)


@dataclass(frozen=True, slots=True, kw_only=True)
class SandstormPrediction(_Prediction):
    peak_wind_kmh: float
    minimum_visibility_m: float

    def __post_init__(self) -> None:
        _Prediction.__post_init__(self)
        _measure("peak_wind_kmh", self.peak_wind_kmh)
        _measure("minimum_visibility_m", self.minimum_visibility_m)


@dataclass(frozen=True, slots=True, kw_only=True)
class SandwormPrediction(_Prediction):
    site_id: str

    def __post_init__(self) -> None:
        _Prediction.__post_init__(self)
        _id("site_id", self.site_id)


@dataclass(frozen=True, slots=True)
class ShieldSpecification:
    shield_id: str
    site_id: str
    integrity_pct: float
    energy_capacity_kwh: float
    active: bool

    def __post_init__(self) -> None:
        _id("shield_id", self.shield_id)
        _id("site_id", self.site_id)
        _measure("integrity_pct", self.integrity_pct, 100)
        _measure("energy_capacity_kwh", self.energy_capacity_kwh)
        if type(self.active) is not bool:
            raise ValueError("active requires a boolean")


@dataclass(frozen=True, slots=True)
class OperationalExposure:
    operation_id: str
    site_id: str
    region_id: str
    personnel_count: int
    active_harvester_count: int
    extraction_tonnes_per_hour: float

    def __post_init__(self) -> None:
        _id("operation_id", self.operation_id)
        _id("site_id", self.site_id)
        _id("region_id", self.region_id)
        _count("personnel_count", self.personnel_count)
        _count("active_harvester_count", self.active_harvester_count)
        _measure("extraction_tonnes_per_hour", self.extraction_tonnes_per_hour)


@dataclass(frozen=True, slots=True)
class ResponseRecommendation:
    recommendation_id: str
    prediction_id: str
    threat_kind: ThreatKind
    action: str
    reason: str
    operation_ids: tuple[str, ...] = ()

    def __post_init__(self) -> None:
        _id("recommendation_id", self.recommendation_id)
        _id("prediction_id", self.prediction_id)
        if not isinstance(self.threat_kind, ThreatKind):
            raise ValueError("threat_kind requires a ThreatKind member")
        _text("action", self.action)
        _text("reason", self.reason)
        if not isinstance(self.operation_ids, tuple):
            raise ValueError("operation_ids requires a tuple")
        for operation_id in self.operation_ids:
            _id("operation_id", operation_id)
        if len(set(self.operation_ids)) != len(self.operation_ids):
            raise ValueError("Duplicate operation IDs")
