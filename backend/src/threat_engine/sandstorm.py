"""Observation-only, single-region sandstorm simulation. See SANDSTORM.md."""

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from math import isclose
from typing import Sequence

from .schemas import EnvironmentalReading, SandstormPrediction, Severity, SimulatedRiskScore

STEP = timedelta(minutes=15)


def _unit(x):
    return max(0.0, min(1.0, x))


@dataclass(frozen=True)
class Settings:
    weights: tuple[float, float, float, float] = (0.35, 0.25, 0.25, 0.15)
    thresholds: tuple[int, int, int] = (25, 50, 80)

    def __post_init__(self):
        if (not isinstance(self.weights, tuple) or len(self.weights) != 4
                or any(type(w) not in (int, float) or not 0 <= w <= 1 for w in self.weights)
                or not isclose(sum(self.weights), 1)):
            raise ValueError("Four nonnegative weights must sum to one")
        if (not isinstance(self.thresholds, tuple) or len(self.thresholds) != 3
                or any(type(t) is not int for t in self.thresholds)
                or not 0 < self.thresholds[0] < self.thresholds[1] < self.thresholds[2] <= 100):
            raise ValueError("Expected three increasing integer thresholds in 1..100")

    def severity(self, points: float) -> Severity:
        if type(points) not in (float, int) or not 0 <= points <= 100:
            raise ValueError("Expected points in 0..100")
        return tuple(Severity)[sum(points >= t for t in self.thresholds)]


@dataclass(frozen=True)
class Forecast:
    prediction: SandstormPrediction
    timeline: tuple[EnvironmentalReading, ...]
    # Weighted points in wind, dust, visibility loss, worsening order.
    contributions: tuple[float, ...]
    scores: tuple[float, ...]

    @property
    def hourly(self):
        return self.timeline[::4]


def _values(row):
    return row.wind_speed_kmh, row.dust_density_pct, row.visibility_m


def _components(values, slopes, settings):
    wind, dust, visibility = values
    dw, dd, dv = slopes
    worsening = (_unit(dw / 6) + _unit(dd / 6) + _unit(-dv / 108)) / 3
    factors = (_unit(wind / 100), dust / 100, _unit(1 - visibility / 1800), worsening)
    return tuple(100 * w * f for w, f in zip(settings.weights, factors))


def predict(history: Sequence[EnvironmentalReading], *, as_of: datetime,
            settings: Settings = Settings()) -> Forecast:
    """Require a contiguous window ending at as_of. Use at most one hour of trends."""
    if not history:
        raise ValueError("At least one reading required")
    if not isinstance(as_of, datetime) or as_of.utcoffset() is None:
        raise ValueError("as_of must include a UTC offset")
    issued = as_of.astimezone(UTC)
    for i, row in enumerate(history):
        if not isinstance(row, EnvironmentalReading):
            raise ValueError("Expected EnvironmentalReading")
        expected = issued - STEP * (len(history) - 1 - i)
        if row.region_id != history[0].region_id or row.observed_at.astimezone(UTC) != expected:
            raise ValueError("Require one region at 15-minute intervals ending at as_of")
        if row.wind_speed_kmh > 150 or row.visibility_m > 2000:
            raise ValueError("Outside simulation envelope of 150 km/h and 2000 m")

    current = history[-1]
    values = _values(current)
    n = min(4, len(history) - 1)
    slopes = (0., 0., 0.)
    if n >= 2:
        slopes = tuple((v - old) / n for v, old in zip(values, _values(history[-1 - n])))
    timeline = [current]
    parts = _components(values, slopes, settings)
    scores = [min(100., round(sum(parts), 2))]
    for step in range(1, 17):
        values = tuple(max(0., min(limit, v + delta))
                       for v, delta, limit in zip(values, slopes, (150, 100, 2000)))
        timeline.append(EnvironmentalReading(current.region_id, issued + STEP * step,
                                             *(round(v, 2) for v in values)))
        slopes = tuple(delta * 0.84 for delta in slopes)
        scores.append(min(100., round(sum(_components(values, slopes, settings)), 2)))

    arrival = next((15 * i for i, score in enumerate(scores)
                    if score >= settings.thresholds[1]), None)
    prediction = SandstormPrediction(
        prediction_id=f"storm-{current.region_id}-{issued.isoformat()}",
        region_id=current.region_id, issued_at=issued,
        risk_score=SimulatedRiskScore(scores[0]), severity=settings.severity(scores[0]),
        arrival_minutes=arrival, peak_wind_kmh=max(r.wind_speed_kmh for r in timeline),
        minimum_visibility_m=min(r.visibility_m for r in timeline),
    )
    return Forecast(prediction, tuple(timeline), parts, tuple(scores))
