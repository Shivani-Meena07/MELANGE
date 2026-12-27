"""Independent 60-minute rolling replays, followed by retrospective scoring."""

import csv
from collections import defaultdict
from datetime import datetime, timedelta
from pathlib import Path
from statistics import median
from tempfile import TemporaryDirectory

from .history import generate
from .sandworm import Observation, WINDOW, predict


def replay(folder):
    windows = defaultdict(list)
    with (folder / "observations.csv").open(encoding="utf-8") as stream:
        for row in csv.DictReader(stream):
            region = row["region_id"]
            now = datetime.fromisoformat(row["observed_at"])
            reading = Observation(region, now, float(row["seismic_index"]),
                                  float(row["vibration_index"]), float(row["extraction_intensity_pct"]))
            windows[region] = (windows[region] + [reading])[-WINDOW:]
            if len(windows[region]) == WINDOW:
                yield predict(windows[region], as_of=now)


def score(forecasts, events, signal):
    cutoff = forecasts[-1].issued_at - timedelta(hours=1)
    eligible = hits = false_alarms = 0
    leads = {}
    errors = []
    for f in forecasts:
        now = f.issued_at
        region_events = events.get(f.region_id, ())
        if now > cutoff or any(start <= now < end for start, end in region_events):
            continue
        eligible += 1
        if not signal(f.arrival_minutes):
            continue
        onset = next((s for s, _ in region_events if now < s <= now + timedelta(hours=1)), None)
        if onset is None:
            false_alarms += 1
            continue
        hits += 1
        lead = int((onset - now).total_seconds() / 60)
        leads.setdefault((f.region_id, onset), lead)
        if f.arrival_minutes > 0:
            errors.append(abs(f.arrival_minutes - lead))
    total = sum(map(len, events.values()))
    return dict(eligible=eligible, hits=hits, false_alarms=false_alarms, detected=len(leads),
                missed=total - len(leads), median_lead=median(leads.values()) if leads else None,
                eta_mae=round(sum(errors) / len(errors), 2) if errors else None)


def main():
    for seed in (137, 928):
        with TemporaryDirectory(dir=Path(__file__).parent) as directory:
            folder = Path(directory)
            generate(folder, days=14, seed=seed)
            forecasts = list(replay(folder))
            events = defaultdict(list)
            with (folder / "events.csv").open(encoding="utf-8") as stream:
                for row in csv.DictReader(stream):
                    if row["threat_kind"] == "sandworm":
                        start = datetime.fromisoformat(row["started_at"])
                        events[row["region_id"]].append(
                            (start, start + timedelta(minutes=int(row["duration_minutes"]))))
            for name, signal in (
                ("future", lambda eta: eta is not None and eta > 0),
                ("persistence/current", lambda eta: eta == 0),
                ("either", lambda eta: eta is not None),
            ):
                print(seed, name, score(forecasts, events, signal))


if __name__ == "__main__":
    main()
