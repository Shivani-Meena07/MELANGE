# Fictional MELANGE history

Run from `backend/src` with Python 3.13. The first command replaces the sample CSVs.
The second writes a separate year without storing the full history in memory.

```powershell
python -B -m threat_engine.history --days 7 --seed 42
python -B -m threat_engine.history --days 365 --seed 42 --output threat_engine/year
python -B -m unittest discover -s threat_engine/tests -v
```

The local random stream starts from the specified integer seed. With the same
Python version, seed and generator, extending the run preserves its prefix.
The fictional clock starts at 2026-01-01 00:00 UTC. Each row covers the next
15 minutes. Times are ISO 8601 with a UTC offset. Both files sort by time.

Provisional IDs are ND (Northern Dunes), EB (Eastern Basin), SR (Southern Ridge),
WE (Western Expanse) and CB (Central Basin). They identify regions, not sites.

## observations.csv

One row per (observed_at, region_id). Wind is in km/h with direction of origin
clockwise from north in degrees [0, 360). Dust is a simulated saturation
percentage. Visibility is in metres. Seismic activity and machinery vibration
are dimensionless 0–100 indices. Extraction intensity is a percentage of nominal
regional capacity. None of these fields represents a probability.

Wind and extraction follow daily cycles with random disturbances. Wind direction
drifts. Dust lags wind and reduces visibility. Machinery vibration follows
extraction. Seismic activity responds to vibration and encounter buildup.
State persists across midnight. Episodes ramp up, hold, then fade during recovery.

## events.csv

One row per (started_at, region_id). Threat kind and severity describe a
scripted incident. Duration, downtime, approach and recovery are in minutes.
For start S and end E = S + duration, approach spans [S - approach, S),
active spans [S, E), recovery spans [E, E + recovery). Other slots are normal.
Extraction stops throughout the active interval and resumes gradually.
Downtime equals active duration. No monetary damage is estimated.

Each day assigns a moderate storm, a high or critical storm and a worm encounter
to three distinct randomly chosen regions. Two regions remain quiet. Worm
severity is a scenario tag independent of signal strength. These frequencies
and units are fictional design assumptions, unsuitable for real-world calibration.

Keep event metadata out of features. For a future-onset label at time t, use
only same-region starts in (t, t + horizon] and exclude incomplete horizons.
Use readings through t only. Exclude ongoing incidents when evaluating advance
warnings since shutdown is observable. Split chronologically and keep entire
episodes and overlapping target windows on one side of the split.
