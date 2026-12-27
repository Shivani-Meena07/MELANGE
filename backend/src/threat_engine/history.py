"""Seeded fictional history. Run with python -m threat_engine.history."""

import argparse
import csv
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from math import sin, tau
from pathlib import Path
from random import Random

from .schemas import EnvironmentalReading, Region, Severity, ThreatKind

REGIONS = (
    Region("ND", "Northern Dunes"),
    Region("EB", "Eastern Basin"),
    Region("SR", "Southern Ridge"),
    Region("WE", "Western Expanse"),
    Region("CB", "Central Basin"),
)
START = datetime(2026, 1, 1, tzinfo=UTC)
STEP = timedelta(minutes=15)
SLOTS = 96
SAMPLE = Path(__file__).parent / "sample"
OBSERVATIONS = (
    "observed_at", "region_id", "wind_speed_kmh", "wind_direction_deg",
    "dust_density_pct", "visibility_m", "seismic_index", "vibration_index",
    "extraction_intensity_pct",
)
EVENTS = (
    "started_at", "region_id", "threat_kind", "severity", "duration_minutes",
    "downtime_minutes", "approach_minutes", "recovery_minutes",
)


@dataclass(frozen=True)
class Episode:
    kind: ThreatKind
    start: int
    length: int
    approach: int
    recovery: int
    severity: Severity

    def strength(self, slot):
        elapsed = slot - self.start
        if elapsed < 0:
            return max(0, 1 + elapsed / (self.approach + 1))
        if elapsed < self.length:
            return 1
        return max(0, 1 - (elapsed - self.length + 1) / (self.recovery + 1))


def daily_schedule(rng):
    # Keep complete episodes within a simulated day, with quiet regions too.
    regions = rng.sample(REGIONS, 3)
    return {
        regions[0]: Episode(ThreatKind.SANDSTORM, rng.randint(16, 64),
                            rng.randint(8, 16), 12, 12, rng.choice((Severity.HIGH, Severity.CRITICAL))),
        regions[1]: Episode(ThreatKind.SANDSTORM, rng.randint(16, 64),
                            rng.randint(4, 10), 8, 8, Severity.MODERATE),
        regions[2]: Episode(ThreatKind.SANDWORM, rng.randint(16, 64),
                            rng.randint(2, 6), 6, 8, rng.choice(tuple(Severity))),
    }


def bounded(value):
    return min(100, max(0, value))


@dataclass
class Conditions:
    direction: float
    wind: float = 18
    dust: float = 20
    extraction: float = 45
    vibration: float = 35
    seismic: float = 10

    def advance(self, rng, region, timestamp, slot, episode):
        storm = worm = 0
        stopped = False
        if episode:
            strength = episode.strength(slot)
            stopped = episode.start <= slot < episode.start + episode.length
            if episode.kind == ThreatKind.SANDSTORM:
                storm = strength * {Severity.MODERATE: 0.55, Severity.HIGH: 0.85,
                                    Severity.CRITICAL: 1}[episode.severity]
            else:
                worm = strength

        # Relax toward changing targets while retaining the previous local state.
        daylight = sin(tau * (slot - 24) / SLOTS)
        self.direction = (self.direction + rng.uniform(-6, 6) + storm * 3) % 360
        self.wind = max(0, self.wind + 0.35 * (18 + 5 * daylight + 85 * storm - self.wind)
                        + rng.uniform(-3, 3))
        self.dust = bounded(self.dust + 0.3 * (6 + 0.95 * self.wind - self.dust)
                            + rng.uniform(-2, 2))
        visibility = max(15, 1800 * (1 - self.dust / 100) + rng.uniform(-35, 35))
        target = 50 + 24 * daylight + 30 * worm
        self.extraction = 0 if stopped else bounded(
            self.extraction + 0.25 * (target - self.extraction) + rng.uniform(-5, 5))
        self.vibration = bounded(0.45 * self.vibration + 0.5 * self.extraction + rng.uniform(-3, 3))
        self.seismic = bounded(0.55 * self.seismic + 0.45 * (5 + 0.2 * self.vibration + 85 * worm)
                               + rng.uniform(-3, 3))
        reading = EnvironmentalReading(region.region_id, timestamp, round(self.wind, 1),
                                       round(self.dust, 1), round(visibility))
        return (reading.observed_at.isoformat(), reading.region_id, reading.wind_speed_kmh,
                round(self.direction, 1) % 360, reading.dust_density_pct, reading.visibility_m,
                round(self.seismic, 1), round(self.vibration, 1), round(self.extraction, 1))


def generate(directory: Path, *, days: int = 7, seed: int = 42):
    if type(days) is not int or days < 1:
        raise ValueError("days must be a positive integer")
    rng = Random(seed)
    states = {region: Conditions(rng.randrange(360)) for region in REGIONS}
    directory.mkdir(parents=True, exist_ok=True)
    with (
        (directory / "observations.csv").open("w", newline="", encoding="utf-8") as obs,
        (directory / "events.csv").open("w", newline="", encoding="utf-8") as events,
    ):
        readings = csv.writer(obs, lineterminator="\n")
        outcomes = csv.writer(events, lineterminator="\n")
        readings.writerow(OBSERVATIONS)
        outcomes.writerow(EVENTS)
        for day in range(days):
            schedule = daily_schedule(rng)
            for slot in range(SLOTS):
                timestamp = START + STEP * (day * SLOTS + slot)
                for region, state in states.items():
                    episode = schedule.get(region)
                    readings.writerow(state.advance(rng, region, timestamp, slot, episode))
                    if episode and slot == episode.start:
                        duration = episode.length * 15
                        outcomes.writerow((timestamp.isoformat(), region.region_id, episode.kind,
                                           episode.severity, duration, duration,
                                           episode.approach * 15, episode.recovery * 15))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--days", type=int, default=7)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--output", type=Path, default=SAMPLE)
    args = parser.parse_args()
    generate(args.output, days=args.days, seed=args.seed)
