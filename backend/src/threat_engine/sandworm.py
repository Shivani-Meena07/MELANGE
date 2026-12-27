"""Regional sandworm risk simulation. See SANDWORM.md for units and limits."""

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from typing import NamedTuple, Sequence

from .schemas import SandwormPrediction, Severity, SimulatedRiskScore

STEP = timedelta(minutes=15)
WINDOW = 8


def _bounded(value):
    if type(value) not in (int, float) or not 0 <= value <= 100:
        raise ValueError("Expected a finite value in 0..100")


@dataclass(frozen=True)
class Observation:
    region_id: str
    observed_at: datetime
    seismic_index: float
    vibration_index: float
    extraction_intensity_pct: float

    def __post_init__(self):
        if (not isinstance(self.region_id, str) or not self.region_id
                or any(c.isspace() for c in self.region_id)):
            raise ValueError("Expected a region ID")
        if not isinstance(self.observed_at, datetime) or self.observed_at.utcoffset() is None:
            raise ValueError("Expected an offset-aware timestamp")
        for value in self.signals:
            _bounded(value)

    @property
    def signals(self):
        return self.seismic_index, self.vibration_index, self.extraction_intensity_pct


class Factors(NamedTuple):
    seismic: float
    vibration: float
    extraction: float
    exposure: float
    trend: float


@dataclass(frozen=True)
class Settings:
    weights: Factors = Factors(0.55, 0.10, 0.05, 0.15, 0.15)
    thresholds: tuple[int, int, int] = (25, 50, 80)
    horizon_minutes: int = 60

    def __post_init__(self):
        if (not isinstance(self.weights, Factors)
                or any(type(w) not in (int, float) or not 0 <= w <= 1 for w in self.weights)
                or abs(sum(self.weights) - 1) > 1e-9):
            raise ValueError("Expected nonnegative Factors summing to 1")
        if (not isinstance(self.thresholds, tuple) or len(self.thresholds) != 3
                or any(type(t) is not int for t in self.thresholds)
                or not 0 < self.thresholds[0] < self.thresholds[1] < self.thresholds[2] <= 100):
            raise ValueError("Expected increasing severity boundaries")
        if (type(self.horizon_minutes) is not int or not 15 <= self.horizon_minutes <= 240
                or self.horizon_minutes % 15):
            raise ValueError("Expected 15 to 240 minutes in quarter hours")

    def severity(self, score):
        _bounded(score)
        return tuple(Severity)[sum(score >= t for t in self.thresholds)]


@dataclass(frozen=True)
class Forecast:
    region_id: str
    issued_at: datetime
    risk_score: SimulatedRiskScore
    severity: Severity
    arrival_minutes: int | None
    contributions: Factors
    scores: tuple[float, ...]

    def for_site(self, site_id: str) -> SandwormPrediction:
        """Attach caller context only. Spatial resolution remains regional."""
        return SandwormPrediction(
            prediction_id=f"worm:{len(self.region_id)}:{self.region_id}:{site_id}:{self.issued_at.isoformat()}",
            region_id=self.region_id, issued_at=self.issued_at, site_id=site_id,
            risk_score=self.risk_score, severity=self.severity, arrival_minutes=self.arrival_minutes,
        )


def _contributions(signals, slopes, loads, weights):
    rise = sum(min(1, max(0, slope / 10)) * share
               for slope, share in zip(slopes, (0.7, 0.2, 0.1)))
    factors = Factors(*signals, sum(loads) / len(loads), 100 * rise)
    return Factors(*(w * value for w, value in zip(weights, factors)))


def predict(history: Sequence[Observation], *, as_of: datetime,
            settings: Settings = Settings()) -> Forecast:
    if not history or not isinstance(as_of, datetime) or as_of.utcoffset() is None:
        raise ValueError("Require observations and an offset-aware issue time")
    issued = as_of.astimezone(UTC)
    for i, row in enumerate(history):
        if (not isinstance(row, Observation) or row.region_id != history[0].region_id
                or row.observed_at.astimezone(UTC) != issued - STEP * (len(history) - i - 1)):
            raise ValueError("Expected one region at 15-minute intervals through as_of")

    recent = history[-WINDOW:]
    signals = recent[-1].signals
    loads = [(r.vibration_index + r.extraction_intensity_pct) / 2 for r in recent]
    n = min(3, len(recent) - 1)
    slopes = (0., 0., 0.)
    if n >= 2:
        slopes = tuple((a - b) / n for a, b in zip(signals, recent[-1 - n].signals))
    current = _contributions(signals, slopes, loads, settings.weights)
    scores = [min(100., round(sum(current), 2))]
    for _ in range(settings.horizon_minutes // 15):
        if n >= 2:
            signals = tuple(min(100., max(0., x + dx)) for x, dx in zip(signals, slopes))
            loads = (loads + [(signals[1] + signals[2]) / 2])[-WINDOW:]
            slopes = tuple(dx * 0.8 for dx in slopes)
        parts = _contributions(signals, slopes, loads, settings.weights)
        scores.append(min(100., round(sum(parts), 2)))
    eta = next((15 * i for i, s in enumerate(scores) if s >= settings.thresholds[1]), None)
    return Forecast(recent[-1].region_id, issued, SimulatedRiskScore(scores[0]),
                    settings.severity(scores[0]), eta, current, tuple(scores))
