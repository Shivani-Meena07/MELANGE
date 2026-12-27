"""Rolling-origin comparison. Event data is opened only after forecasting."""

import csv
from collections import defaultdict, deque
from datetime import datetime, timedelta
from pathlib import Path
from statistics import median
from tempfile import TemporaryDirectory

from .history import generate
from .sandstorm import predict
from .schemas import EnvironmentalReading


def replay(folder):
    windows = defaultdict(lambda: deque(maxlen=5))
    forecasts = []
    with (folder / "observations.csv").open(encoding="utf-8") as stream:
        for row in csv.DictReader(stream):
            region = row["region_id"]
            now = datetime.fromisoformat(row["observed_at"])
            windows[region].append(EnvironmentalReading(
                region, now, float(row["wind_speed_kmh"]), float(row["dust_density_pct"]),
                float(row["visibility_m"])))
            if len(windows[region]) == 5:
                result = predict(tuple(windows[region]), as_of=now)
                forecasts.append((region, now, result.prediction.arrival_minutes))
    return forecasts


def evaluate(forecasts, events, signal):
    """Score eligible regional issue times and distinct onsets independently."""
    horizon = timedelta(hours=4)
    cutoff = forecasts[-1][1] - horizon
    eligible = false_alarms = hits = 0
    leads = {}
    errors = []
    for region, now, eta in forecasts:
        if now > cutoff or any(start <= now < end for start, end in events[region]):
            continue
        eligible += 1
        if not signal(eta):
            continue
        onset = next((s for s, _ in events[region] if now < s <= now + horizon), None)
        if onset is None:
            false_alarms += 1
        else:
            hits += 1
            lead = int((onset - now).total_seconds() / 60)
            leads.setdefault((region, onset), lead)
            if eta > 0:
                errors.append(abs(eta - lead))
    total = sum(len(items) for items in events.values())
    return dict(eligible=eligible, positive_hits=hits, false_alarms=false_alarms,
                detected=len(leads), missed=total - len(leads),
                median_lead_minutes=median(leads.values()) if leads else None,
                future_eta_mae_minutes=round(sum(errors) / len(errors), 1) if errors else None)


def main():
    with TemporaryDirectory(dir=Path(__file__).parent) as directory:
        folder = Path(directory)
        generate(folder, days=14, seed=731)
        forecasts = replay(folder)
        events = defaultdict(list)
        with (folder / "events.csv").open(encoding="utf-8") as stream:
            for row in csv.DictReader(stream):
                if row["threat_kind"] == "sandstorm":
                    start = datetime.fromisoformat(row["started_at"])
                    end = start + timedelta(minutes=int(row["duration_minutes"]))
                    events[row["region_id"]].append((start, end))
        for name, signal in (
            ("forecast", lambda eta: eta is not None),
            ("persistence", lambda eta: eta == 0),
            ("future only", lambda eta: eta is not None and eta > 0),
        ):
            print(name, evaluate(forecasts, events, signal))


if __name__ == "__main__":
    main()
