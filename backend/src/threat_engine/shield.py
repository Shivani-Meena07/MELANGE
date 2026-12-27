"""Fictional regional storm protection for one site. See SHIELD.md."""

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from fractions import Fraction
from math import isfinite

from .sandstorm import Forecast
from .schemas import (EnvironmentalReading, SandwormPrediction, Severity,
                      ShieldSpecification, ThreatKind)


def _number(value, maximum=None):
    if (type(value) not in (int, float) or not isfinite(value) or value < 0
            or (maximum is not None and value > maximum)):
        raise ValueError("Expected a finite nonnegative quantity within bounds")


def _q(value):
    """Preserve decimal inputs at exact strength and energy boundaries."""
    return Fraction(str(value))


@dataclass(frozen=True, kw_only=True)
class Shield:
    spec: ShieldSpecification
    available: bool
    rated_strength: float
    remaining_kwh: float
    power_kw: float
    coverage_pct: float
    supported: frozenset[ThreatKind] = frozenset({ThreatKind.SANDSTORM})

    def __post_init__(self):
        if not isinstance(self.spec, ShieldSpecification) or type(self.available) is not bool:
            raise ValueError("Require a shield specification and boolean availability")
        _number(self.rated_strength)
        _number(self.remaining_kwh, self.spec.energy_capacity_kwh)
        _number(self.power_kw)
        if self.power_kw == 0:
            raise ValueError("Operating power must be positive")
        _number(self.coverage_pct, 100)
        if not isinstance(self.supported, frozenset) or any(
                not isinstance(t, ThreatKind) for t in self.supported):
            raise ValueError("Expected a frozenset of ThreatKind members")


@dataclass(frozen=True)
class LoadSettings:
    wind_reference_kmh: float = 100
    wind_weight: float = 0.7

    def __post_init__(self):
        _number(self.wind_reference_kmh)
        if not self.wind_reference_kmh:
            raise ValueError("Wind reference must be positive")
        _number(self.wind_weight, 1)

    def load(self, row: EnvironmentalReading) -> Fraction:
        w = _q(self.wind_weight)
        wind = min(1, _q(row.wind_speed_kmh) / _q(self.wind_reference_kmh))
        return 100 * w * wind ** 2 + (1 - w) * _q(row.dust_density_pct)


@dataclass(frozen=True)
class Interval:
    start_minutes: int
    minutes: int
    load: float
    used_kwh: float
    powered_minutes: float
    mean_residual_load: float


@dataclass(frozen=True)
class Scenario:
    effective_strength: float
    strength_margin: float
    required_kwh: float
    consumed_kwh: float
    energy_margin_kwh: float
    uptime_minutes: float
    mean_residual_load: float
    peak_residual_load: float
    intervals: tuple[Interval, ...]


@dataclass(frozen=True)
class Assessment:
    shield_id: str
    site_id: str
    region_id: str
    issued_at: datetime
    window_minutes: int
    conditional: bool
    storm_window_protected: bool
    concurrent_worm_risk: bool | None
    unshielded: Scenario
    shielded: Scenario
    reasons: tuple[str, ...]


def _scenario(loads, shield, enabled, requested):
    coverage = _q(shield.coverage_pct) / 100
    strength = _q(shield.rated_strength) * _q(shield.spec.integrity_pct) / 100 * coverage
    strength = strength if enabled else 0
    power = _q(shield.power_kw)
    balance = _q(shield.remaining_kwh)
    total = sum(minutes for _, minutes in loads)
    required = power * total / 60 if requested else 0
    elapsed = used = uptime = residual_sum = peak = 0
    intervals = []
    for load, minutes in loads:
        on = min(minutes, balance * 60 / power) if enabled else 0
        energy = power * on / 60
        balance -= energy
        used += energy
        uptime += on
        protected = min(strength, load * coverage)
        residual = load * minutes - protected * on
        residual_sum += residual
        peak = max(peak, load if on < minutes else load - protected)
        intervals.append(Interval(elapsed, minutes, float(load), float(energy),
                                  float(on), float(residual / minutes)))
        elapsed += minutes
    return Scenario(float(strength), float(strength - max(load for load, _ in loads)),
                    float(required), float(used), float(_q(shield.remaining_kwh) - required),
                    float(uptime), float(residual_sum / total), float(peak), tuple(intervals))


def assess(shield: Shield, storm: Forecast, *, duration_minutes: int | None = None,
           worm: SandwormPrediction | None = None,
           settings: LoadSettings = LoadSettings()) -> Assessment:
    """Compare off versus hypothetical operation starting at forecast issuance."""
    if not isinstance(shield, Shield) or not isinstance(storm, Forecast):
        raise ValueError("Expected Shield and sandstorm.Forecast")
    if duration_minutes is not None and (type(duration_minutes) is not int or duration_minutes <= 0):
        raise ValueError("Duration must be a positive whole number of minutes")
    prediction = storm.prediction
    issued = prediction.issued_at.astimezone(UTC)
    rows = storm.timeline
    if len(rows) < 2 or any(
            not isinstance(row, EnvironmentalReading) or row.region_id != prediction.region_id
            or row.observed_at.astimezone(UTC) != issued + timedelta(minutes=15 * i)
            for i, row in enumerate(rows)):
        raise ValueError("Expected a single aligned regional 15-minute forecast")
    horizon = (len(rows) - 1) * 15
    window = min(duration_minutes or horizon, horizon)
    conditional = duration_minutes is None or duration_minutes > horizon
    loads = [(max(settings.load(rows[i]), settings.load(rows[i + 1])), min(15, window - i * 15))
             for i in range((window + 14) // 15)]
    reasons = []
    if conditional:
        reasons.append("Duration unknown or beyond forecast. Assessment applies only to this window.")
    if not shield.available:
        reasons.append("Shield unavailable.")
    if ThreatKind.SANDSTORM not in shield.supported:
        reasons.append("Storm protection unsupported.")
    if shield.coverage_pct < 100:
        reasons.append("Coverage is partial." if shield.coverage_pct else "No coverage.")
    if shield.spec.integrity_pct < 100:
        reasons.append("Integrity reduces rated strength.")
    enabled = (shield.available and ThreatKind.SANDSTORM in shield.supported
               and shield.coverage_pct > 0 and shield.rated_strength > 0
               and shield.spec.integrity_pct > 0)
    off = _scenario(loads, shield, False, False)
    on = _scenario(loads, shield, enabled, True)
    if on.strength_margin < 0:
        reasons.append("Effective strength below peak storm load.")
    if on.energy_margin_kwh < 0:
        reasons.append("Insufficient energy for continuous operation.")
    adequate = enabled and on.peak_residual_load == 0 and on.energy_margin_kwh >= 0
    if adequate:
        reasons.append("Storm load covered throughout the assessed window.")
    elif not shield.rated_strength:
        reasons.append("No rated protective strength.")

    concurrent = None
    if worm is not None:
        if (not isinstance(worm, SandwormPrediction) or worm.site_id != shield.spec.site_id
                or worm.region_id != prediction.region_id or worm.issued_at.astimezone(UTC) != issued):
            raise ValueError("Sandworm context must match site, region and forecast time")
        concurrent = (worm.severity in (Severity.HIGH, Severity.CRITICAL)
                      or worm.arrival_minutes is not None and worm.arrival_minutes < window)
        if concurrent:
            reasons.append("Elevated sandworm risk overlaps the storm assessment window.")
        if ThreatKind.SANDWORM not in shield.supported:
            reasons.append("Sandworm protection unsupported.")
        else:
            reasons.append("Sandworm capability declared but unmodeled. No protection credited.")
    return Assessment(shield.spec.shield_id, shield.spec.site_id, prediction.region_id, issued,
                      window, conditional, adequate, concurrent, off, on, tuple(reasons))
