"""Reproducible fictional MELANGE scenarios. No real telemetry or actions."""

import argparse
from datetime import UTC, datetime, timedelta

from . import impact, sandworm, service, shield
from .schemas import EnvironmentalReading, ShieldSpecification

SCENARIOS = ("normal", "approaching", "protected", "depleted", "worm", "simultaneous", "missing")
LABEL = "Fictional MELANGE simulation. All inputs are synthetic."


def snapshot(name: str) -> service.Snapshot:
    if name not in SCENARIOS:
        raise ValueError("Unknown fictional scenario")
    now = datetime(2026, 1, 1, 12, tzinfo=UTC)
    region, site = "ND", "DEMO-A"
    weather = []
    signals = []
    for i in range(8):
        time = now - timedelta(minutes=15 * (7 - i))
        level = 10
        if name == "approaching":
            level = 5 + i * 5
        elif name in ("protected", "depleted", "simultaneous", "missing"):
            level = 100
        weather.append(EnvironmentalReading(region, time, level, level, 1800 - 18 * level))
        seismic, vibration, extraction = (100, 100, 100) if name in ("worm", "simultaneous") else (8, 30, 35)
        signals.append(sandworm.Observation(region, time, seismic, vibration, extraction))

    operations = (impact.Exposure(
        operation_id="DEMO-X", site_id=site, region_id=region, active=True,
        personnel_count=4, active_harvester_count=2, extraction_tonnes_per_hour=120),)
    device = shield.Shield(
        spec=ShieldSpecification("DEMO-S", site, 100, 100, False), available=True,
        rated_strength=100, remaining_kwh=4 if name == "depleted" else 80,
        power_kw=12, coverage_pct=100)
    return service.Snapshot(
        region_id=region, site_id=site, as_of=now, weather=tuple(weather), signals=tuple(signals),
        operations=None if name == "missing" else operations, device=device,
        storm_minutes=60 if name in ("protected", "depleted", "simultaneous") else None,
        worm_minutes=60 if name in ("worm", "simultaneous") else None)


def run(name: str):
    return {"label": LABEL, "scenario": name, "assessment": service.assess(snapshot(name))}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("scenario", nargs="?", default="normal", choices=(*SCENARIOS, "all"))
    name = parser.parse_args().scenario
    print(service.to_json([run(s) for s in SCENARIOS] if name == "all" else run(name)))


if __name__ == "__main__":
    main()
