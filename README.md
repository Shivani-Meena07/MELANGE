# MELANGE

**The Arrakis Extraction Protocol**  
**Control the spice. Survive the sands.**

MELANGE is a Dune-inspired operations-room prototype for exploring resource
mapping, extraction workflows and environmental threat response on Arrakis.
It combines a cinematic opening, monitor-based command room and seven
interactive modules. Most operational records are local demonstration data;
the threat engine currently runs fictional, advisory simulations rather than
live sensor forecasts or equipment commands.

## Modules

1. **ARRAKIS SCAN** — interactive 3D sector terrain, extraction-site selection,
   spice/risk layers, crawler and shield demonstrations. Engine risk updates
   are matched to map sites by exact ID; map-owned sector coordinates are
   retained. If the API is unavailable, the page clearly indicates that its
   map overlays are local demo data.
2. **SPICE OPERATIONS** — extraction sites, machinery, resources, personnel
   and reports, using local demo records.
3. **SANDSTORM PROTOCOL** — forecasts, threat zones, model recommendations and
   predicted alerts from the threat API's explicitly fictional regional
   simulation when available. It falls back to local demo records when that
   API cannot be reached. Acknowledgements, response plans, readiness controls
   and personnel actions remain local to the page.
4. **IMPERIAL COMMAND** — portfolio and command-centre dashboard prototype.
5. **STILLSUIT RESERVES** — water-reserve dashboard prototype.
6. **HARVESTER CONTROL** — machinery allocation and maintenance prototype.
7. **DUNE ARCHIVES** — incident, maintenance and operational-history prototype.

The opening sequence, control-room background, monitor navigation and
Arrakis-inspired visual theme are part of the existing application.

## Technology and architecture

- **Frontend:** React 19, Vite 7, Three.js with React Three Fiber and Drei,
  Framer Motion, and native CSS/SVG charts.
- **Backend:** Python FastAPI and Pydantic. The non-persistent threat engine
  provides sandstorm and sandworm risk assessment, regional forecasts, shield
  assessment, impact estimates, alerts and advisory response recommendations.
- **Resource API:** the existing FastAPI routes use PyMongo for regions and
  extraction sites. A reachable MongoDB instance and its project data are
  required for those routes.
- **Threat API:** registered on the main FastAPI application under
  `/api/threats`. It does not read or write MongoDB and does not issue
  operational commands. Its demo routes are labelled fictional.

The map renderer owns map coordinates. The map demo integration sends exact
site IDs to the threat API, then joins returned risk updates to those IDs;
the API does not invent or return geographic coordinates. The current
five-region engine demo is synthetic. No live weather, seismic, personnel,
machinery or shield telemetry source is connected, and threat predictions are
not calibrated for real-world use.

## Prerequisites

- Node.js 22.12 or newer and npm.
- Python 3.11 or newer.
- MongoDB only if using the existing regions/extraction-sites database routes.

## Run locally

### Frontend

From the repository root, in PowerShell:

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). To build and test:

```powershell
npm run build
node --test tests/*.test.js
```

Set `VITE_API_BASE_URL` before starting Vite to use a different backend API
root. It defaults to `http://127.0.0.1:8080/api`.

### Main backend

From the repository root, in PowerShell:

```powershell
Set-Location backend
Copy-Item .env.example .env
# Edit .env if your MongoDB URI or database name differs.
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -B -m uvicorn app.main:app --host 127.0.0.1 --port 8080
```

The example `.env` uses a local MongoDB URI. The main app can serve the
non-persistent threat routes without a reachable MongoDB server, but the
region/site database routes need MongoDB and populated project collections.
Local Vite origins on ports 5173 and 5174 are allowed by the backend CORS
configuration.

For threat-engine development without the rest of the main API, the standalone
app remains available from `backend`:

```powershell
python -B -m uvicorn app.member3_threats.dev_app:app --host 127.0.0.1 --port 8000
```

This app serves the same `/api/threats` router and enables the same local
frontend CORS origins. The main application and standalone development app
are separate alternatives; do not register the router twice on one app.
Interactive API documentation is available at `/docs`.

### Backend tests

From `backend`:

```powershell
python -B -m unittest discover -s app/member3_threats/tests -v
Set-Location src
python -B -m unittest discover -s threat_engine/tests -v
```

The router tests use FastAPI TestClient and do not require a running database.

## Team contributions

- **Member 1 — Frontend, UI/UX and integration:** opening/control-room experience,
  seven module navigation, cross-module interface integration and project setup
  documentation.
- **Member 2 — 3D Arrakis map:** terrain, sites, overlays, machinery, shields,
  threat visualization, demo snapshots and external snapshot contracts.
- **Member 3 — Threat prediction engine and API:** sandstorm/sandworm assessment,
  regional projections, shield/impact/response calculations, FastAPI adapter
  and API documentation.

## Current data limitations

The map's risk bridge associates five named fictional engine regions with
specific existing demo map-site IDs. Those associations and the engine
measurements are for demonstration only. They are not database-backed site
geography. The other modules continue to use local demo fixtures where noted.
No response action, alert lifecycle, resource mutation or machinery command is
persisted or sent to a live system.
