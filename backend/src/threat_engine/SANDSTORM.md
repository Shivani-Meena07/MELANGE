# Regional storm simulation

From backend/src on Python 3.13, run:

```powershell
python -B -m unittest discover -s threat_engine/tests -v
python -B -m threat_engine.evaluate_storm
```

Call `threat_engine.sandstorm.predict(readings, as_of=timestamp, settings=Settings())`
with a nonempty sequence of EnvironmentalReading for one region. Use aware
timestamps exactly 15 minutes apart ending at the issue time. Gaps, duplicate,
stale and future samples are rejected. Supply a rolling five-reading window.
Longer inputs are validated but only the final hour affects the result.

Forecast.prediction is the existing SandstormPrediction. Its ID identifies a
region and UTC issue time, so keep configuration versions separately if comparing
runs. Severity and simulated points describe now. Peak wind and minimum visibility
include now through +4h. Forecast.timeline and scores contain 17 aligned entries.
Forecast.hourly selects now and +1, +2, +3, +4 hours. Visibility stays in metres.
Forecast.contributions lists current weighted points in the order below.

## Model

Let clip restrict a value to [0,1]. W is wind in km/h, D is dust percent,
V is visibility in metres. For each series, slope is (latest minus oldest)
divided by the number of quarter-hour intervals in the window. With fewer
than three readings, slopes are zero and the projection holds current values.

| Factor | Normalization | Weight |
|---|---|---:|
| Wind | clip(W / 100) | 0.35 |
| Dust | D / 100 | 0.25 |
| Visibility loss | clip(1 - V / 1800) | 0.25 |
| Worsening | mean of clip(slopeW / 6), clip(slopeD / 6), clip(-slopeV / 108) | 0.15 |

The trend scales represent one strong quarter-hour change in fictional units.
100 times the weighted sum gives a simulated index rounded to two decimals.
It has no probability interpretation. Settings.weights must sum to one.
Default Settings.thresholds are (25, 50, 80), the inclusive lower bounds
of Moderate, High and Critical. Lower scores are Low.

At each future step add the current slope to each series, clamp to the
simulation envelope (0–150 km/h, 0–100%, 0–2000 m), then multiply slopes
by 0.84 to damp extrapolation before rescoring. Inputs outside the envelope
are rejected. Computation retains precision before display rounding.
Weights, bounds and damping are heuristic. The model cannot anticipate a
trend reversal, calculate duration or infer movement across regions.

Arrival is the first score at or above the High threshold. Zero means already
at threshold, a positive multiple of 15 means a projected crossing, and None
means unknown within four hours. No end time is inferred. A model crossing
can differ from the generator's scripted onset.

## Independent replay

Seed 731, 14 days, 28 scripted storms. The evaluator creates temporary data
and replays only the observation file through five-reading windows. Only
after all forecasts are fixed does it open events.csv. It excludes active
storm intervals and windows without four hours of follow-up. Recovery is
included. Each of 6,332 eligible region-times counts once. A positive is a
hit if a same-region onset occurs in (now, now + 4h]. Repeated alerts count
individually for false alarms and positive hits. Event detection counts each
onset once. Lead is time from earliest qualifying warning to scripted onset,
summarized over detected events only.

| Signal | Hit issue times | False alarm times | Detected | Missed | Median lead |
|---|---:|---:|---:|---:|---:|
| Current or projected High | 133 | 188 | 28 | 0 | 75 min |
| Persistence (hold current score fixed) | 80 | 188 | 21 | 7 | 60 min |
| Projected crossing only, excluding current High | 53 | 0 | 28 | 0 | 75 min |

The last row isolates added signals. All 188 false alarm times were already
High or Critical. This test counts those as false for a *new onset*, even
if weather remains hazardous. Across 53 positive future ETA hits the mean
absolute difference between modeled crossing and scripted onset was 45.8 min.
For example, seed 42 Eastern Basin on Jan 1 at 04:15 UTC projected 04:45,
while the scripted start was 05:30.

A different seed still shares the same generator, forced daily incidence,
smooth precursors and correlated dust and visibility. Consecutive windows
overlap. Perfect event coverage and zero incremental false alarms on this
replay provide no evidence of real-world accuracy or calibrated timing.
