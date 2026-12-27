# Regional sandworm risk

From backend/src with Python 3.13 run:

```powershell
python -B -m unittest discover -s threat_engine/tests -v
python -B -m threat_engine.evaluate_worm
```

Use threat_engine.sandworm.predict(history, as_of=timestamp, settings=Settings()).
Pass a chronological sequence of Observation objects from one region, at 15-minute
intervals ending exactly at the offset-aware issue time. Only the latest eight
readings enter the calculation. No schedule, event label or site data enters it.
Forecast.for_site(site_id) attaches a caller-supplied ID to the shared
SandwormPrediction. The caller owns the region/site mapping. The prediction
remains regional and cannot locate an animal or distinguish sites in that region.

## Index and projection

Settings.weights accepts Factors in the following order. Each input is in
0–100. Multiply each by its weight to obtain Forecast.contributions in points.

| Factor | Definition | Weight |
|---|---|---:|
| Seismic | Current seismic index | 0.55 |
| Vibration | Current machinery vibration index | 0.10 |
| Extraction | Current extraction intensity in percent | 0.05 |
| Exposure | Rolling mean of (vibration + extraction) / 2 across available samples, up to eight | 0.15 |
| Trend | 100 times the weighted rise described below | 0.15 |

For each signal use the net change over the most recent three intervals
(or two if only three observations exist), divided by interval count.
Divide each slope by 10 points per quarter hour and clip to [0,1] for
the rise calculation. Combine rises with shares 70% seismic, 20% vibration,
10% extraction. The score is the sum of weighted contributions rounded to
two decimals, bounded to 0–100. It has no probability interpretation.
The exposure average retains previous machinery load after shutdown while
seismic readings continue to contribute independently.

Settings.thresholds defaults to (25, 50, 80), inclusive lower bounds for
Moderate, High and Critical. Below 25 is Low. Severity describes current
simulated risk. Event severity in the generator is independently scripted.
No damage or encounter severity is inferred.

Settings.horizon_minutes defaults to 60 (15–240 in multiples of 15).
Forecast.scores starts at issue time. For each step add the signed slopes
to the signals, clamp to 0–100, slide the exposure window, multiply slopes
by 0.8, then rescore. With fewer than three samples hold the score constant.
Arrival is zero for current High or Critical, otherwise the first projected
High crossing in minutes, or None when unknown. It estimates an index
crossing, not physical travel time. Damping and weights are heuristic.
A sudden operational change or reversal can invalidate extrapolation.

## Retrospective 60-minute evaluation

Two independent 14-day runs use full eight-sample windows. Predictions are
completed before opening events.csv. Exclude active sandworm intervals
[start, end) and the final incomplete horizons. Recovery stays eligible.
Count each positive region-time as a hit if a same-region encounter starts
in (now, now + 60 minutes], otherwise as a false alarm. Repeated warnings
count separately here. Count each detected event once for coverage and use
its earliest qualifying warning for median lead. ETA MAE is mean absolute
error against scripted onset over matching positive future ETA issue times.
Persistence holds the current index constant and cannot supply a future ETA.

| Seed (eligible times) | Signal | Hit times | False times | Detected | Missed | Median lead min | ETA MAE min |
|---|---|---:|---:|---:|---:|---:|---:|
| 137 (6607) | Future crossing only | 10 | 3 | 8 | 6 | 60 | 28.5 |
| 137 | Current / persistence | 45 | 64 | 14 | 0 | 45 | — |
| 137 | Either | 55 | 67 | 14 | 0 | 60 | 28.5 |
| 928 (6620) | Future crossing only | 10 | 5 | 9 | 5 | 60 | 30 |
| 928 | Current / persistence | 46 | 70 | 14 | 0 | 45 | — |
| 928 | Either | 56 | 75 | 14 | 0 | 60 | 30 |

The combined signal gave earlier median warning with eight extra false times
and no additional encounters detected. Current High readings during recovery
can be false for a new onset while correctly reflecting residual activity.
The same simulator scripts one daily encounter and smooth precursors in both
runs. Windows overlap. These results cannot establish real-world accuracy.
