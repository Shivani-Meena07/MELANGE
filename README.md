# MELANGE · The Arrakis Extraction Protocol

**DUNESDAY — Round 2, Track 2** · Team Chani

**Control the spice. Survive the sands.**

[Live demo](https://melange-vert.vercel.app) · [Backend API](https://melange-api.onrender.com) · [Interactive API docs](https://melange-api.onrender.com/docs)

A storm is approaching. The shield has an hour of energy left, and seismic activity is rising. **Should the crew keep harvesting?**

MELANGE is a Dune-inspired decision support prototype built by **Team Chani**. It brings a 3D extraction map, resource records and explainable threat simulations into one control room. Operators can see which sites are exposed, compare shielded and unshielded production losses, and inspect the reasoning behind a recommendation.

![MELANGE command room with the mission briefing and a bank of interactive monitors](docs/images/command-room.jpg)

## Try the demo

No login required. Enter the control room and follow this route without changing shared records.

> **First visit?** After 15 minutes of inactivity, a [free Render service](https://render.com/docs/free) can take about a minute to wake up. The control room may appear before the API responds. If a dashboard still shows fallback data, reopen it once [API health](https://melange-api.onrender.com/api/health) responds.

1. **Arrakis Scan** — Select `SP-742` to inspect saved assessments. Compare it with `SP-750`, a simulation-only site. Both appear on the map, but only a registered site can have assessment history.
2. **Sandstorm Protocol** — Compare the four-hour forecast with regional warnings. Check the estimated arrival and the recommended precautions.
3. **Harvester Control** and **Water Reserves** — Inspect fleet readiness and available water before deciding whether an extraction plan is viable.

> The public demo shares a database. Creating an assessment or editing operational records can persist changes. Threat predictions use fictional inputs and never issue equipment commands.

## Inside MELANGE

| Opening sequence | Arrakis Scan |
| :--- | :--- |
| ![Harvester and sandworms on the MELANGE title screen](docs/images/opening.jpg) | ![3D terrain with extraction sites, risk zones and the SP-742 panel](docs/images/arrakis-scan.jpg) |
| The opening frames the mission through a harvester caught between sandworms. | Select a site to compare its resource potential with nearby simulated hazards. |

| Sandstorm Protocol | Harvester Control |
| :--- | :--- |
| ![Environmental conditions and the regional forecast dashboard](docs/images/sandstorm-protocol.jpg) | ![Fleet inventory and equipment readiness in Harvester Control](docs/images/harvester-control.jpg) |
| Track changing conditions and compare forecast risk across regions. | Check fleet availability and upcoming maintenance before allocating equipment. |

## The seven modules

| Module | What you can do | Data source |
| --- | --- | --- |
| **Arrakis Scan** | Explore 3D terrain, select sites, toggle risk layers and review assessment history. | Simulated map and overlays, with MongoDB site metadata and saved assessments matched by exact site ID. |
| **Spice Operations** | Review production, plan extraction windows and inspect resource and personnel assignments. | Local demonstration records. |
| **Sandstorm Protocol** | Compare forecasts, threat zones, alerts and response options. | Fictional API simulations with a local fallback. Acknowledgements and response plans stay local. |
| **Imperial Command** | Compare spice reserves, inventory, allocations and production trends. | Simulated portfolio data. |
| **Water Reserves** | Monitor tanks, update reserves and manage site allocations. | MongoDB through the water API. |
| **Harvester Control** | Inspect equipment, update fleet status and manage maintenance records. | MongoDB through the machinery and maintenance APIs. |
| **Dune Archives** | Explore incidents, maintenance logs, operational history and reports. | Simulated archive, separate from Harvester Control’s stored maintenance records. |

## How the threat engine works

The [Python engine](backend/src/threat_engine/SERVICE.md) runs independently of FastAPI and MongoDB. Its seven reproducible scenarios use synthetic observations sampled every 15 minutes. Predictions use only readings available at the assessment time.

- **[Sandstorms](backend/src/threat_engine/SANDSTORM.md)** — Wind, dust, visibility loss and worsening trends drive a four-hour projection. The dashboard summarizes hourly conditions. Arrival is the first modeled threshold crossing. An unsupported ETA stays unknown.
- **[Sandworms](backend/src/threat_engine/SANDWORM.md)** — Seismic activity, machinery vibration, extraction intensity and accumulated exposure drive a 60-minute outlook. Shutting down machinery can leave residual risk.
- **[Shields](backend/src/threat_engine/SHIELD.md) and [impact](backend/src/threat_engine/IMPACT.md)** — Compare modeled storm load with shield strength, coverage and energy. Estimate exposed resources and lost spice in metric tonnes. Shields offer no modeled sandworm protection.
- **[Regional assessment](backend/src/threat_engine/REGIONAL.md) and [response](backend/src/threat_engine/RESPONSE.md)** — Synchronize sites across five regions, deduplicate shared resources where IDs permit and rank advice by personnel safety, machinery protection and production continuity.

Scores are **simulated indices from 0 to 100**. Low spans 0–24, Moderate 25–49, High 50–79 and Critical 80–100. A regional score is the highest site score for that threat. Neither score represents a calibrated probability.

## Architecture

```mermaid
flowchart TD
    V["Vercel · Vite production build"] -->|Static assets| UI["Browser · React control room"]
    UI --> Map["Three.js · terrain and site coordinates"]
    UI <-->|HTTPS| API["Render · FastAPI and Pydantic"]
    API --> Sim["Stateless threat simulations"]
    API --> Saved["Registered site assessments"]
    API --> Ops["Sites, regions, water, fleet and maintenance"]
    Sim --> Engine["Python threat engine"]
    Saved --> Engine
    Saved <-->|PyMongo| DB[(MongoDB)]
    Ops <-->|PyMongo| DB
```

**Frontend** — React 19, Vite 7, Three.js, React Three Fiber, Drei and Framer Motion. The map owns coordinates. The [presentation adapter](backend/src/threat_engine/PRESENTATION.md) supplies risk values keyed by site ID without inventing locations or movement paths.

**Backend** — Python 3.13, FastAPI, Pydantic, Uvicorn and PyMongo. The storage boundary is explicit.

| API | Behavior |
| --- | --- |
| [GET /api/threats/dashboard/demo](https://melange-api.onrender.com/api/threats/dashboard/demo) | Calculate a fictional five-region dashboard without saving it. |
| `POST /api/threats/simulate` and `POST /api/threats/regions/simulate` | Assess caller-supplied snapshots without persistence. |
| `POST /api/threat-assessment` | Calculate and save a registered site's assessment. |
| `GET /api/threat-assessments/{site_id}` | Retrieve saved history for a site. |

### Production deployment

| Service | Build and runtime | Configuration |
| --- | --- | --- |
| Vercel · `frontend/` | `npm ci` → `npm run build` → `dist/` | `VITE_API_BASE_URL=https://melange-api.onrender.com/api` |
| Render · `backend/` | `pip install -r requirements.txt` → `uvicorn app.main:app --host 0.0.0.0 --port $PORT` | `APP_ENV=production`, `CORS_ALLOWED_ORIGINS=https://melange-vert.vercel.app` |

Keep `MONGO_URI` and `DATABASE_NAME` on the backend. Vite exposes `VITE_*` values to browsers. Production disables `/api/db-debug`. Check [API health](https://melange-api.onrender.com/api/health) and [database connectivity](https://melange-api.onrender.com/api/db-health) separately.

The frontend uses a CLI-linked Vercel project without Git integration. Frontend changes require a [manual production deployment](https://vercel.com/docs/cli/deploy) from the linked `frontend/` directory. Pushing to GitHub does not update the live site.

## Run locally

Use Python 3.13, Node.js 24 and npm. Start each PowerShell block at the repository root.

**Backend** — Use a dedicated local MongoDB database. Set `MONGO_URI` and `DATABASE_NAME` in `backend/.env` before starting Uvicorn. Existing site and region records are needed for registered-site workflows.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
# Configure the local database in .env before continuing.
python -m uvicorn app.main:app --host 127.0.0.1 --port 8080
```

**Frontend** — In a second terminal, start Vite and open [localhost:5173](http://localhost:5173).

```powershell
cd frontend
npm ci
$env:VITE_API_BASE_URL = "http://127.0.0.1:8080/api"
npm run dev
```

**Engine only** — Run a complete scenario without MongoDB or a web server.

```powershell
cd backend/src
python -m threat_engine.demo approaching
```

## Verification

**171 tests and 40 subtests passed** in the pre-deployment regression run. The production frontend build also passed.

| Suite | Passed |
| --- | ---: |
| Core threat engine | 93 |
| FastAPI integration with mocked MongoDB | 52 + 40 subtests |
| Frontend | 26 |

### Production integration

During the production check, the public site returned **HTTP 200** without a login. All seven modules opened in Chrome. Arrakis Scan loaded saved assessments for **SP-742** after an initial offline warning.

- All **11 read-only API checks** returned HTTP 200, including MongoDB connectivity, site history, fleet, maintenance, water and the threat dashboard.
- CORS accepted the exact Vercel origin and rejected preflight requests from three unapproved origins. The database debug route returned **404**.
- The deployed JavaScript referenced the Render API and contained no localhost API URLs. Production writes were excluded from verification.

### Repeat the regression tests

Run the suites after local setup. The backend test dependencies are installed separately from the runtime requirements.

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m pip install "pytest>=9" mongomock
$env:MONGO_URI = "mongodb://127.0.0.1:27017"
$env:DATABASE_NAME = "melange_test"
python -m pytest -q app/tests app/member3_threats/tests
cd src
python -m unittest discover -s threat_engine/tests
cd ../../frontend
npm test
npm run build
```

## Limitations and next steps

- **Forecast validation** — Synthetic scenarios demonstrate model behavior. Independent observations would be needed to establish real-world accuracy.
- **Data coverage** — The demo maps 24 locations, six of which were registered at verification. Expanding the site registry and connecting planning and archives to stored records would improve consistency.
- **Operational controls** — Recommendations are advisory. Add authentication, role-based permissions and audit logs before using shared write workflows for real operations.

## Team Chani

| Member | Contributions |
| --- | --- |
| **Member 1 — Shivani Meena** | Frontend architecture, UI/UX, cinematic opening, control-room experience, seven-module navigation and frontend integration. |
| **Member 2 — Shaina Roy** | Interactive 3D Arrakis map, terrain, resource overlays, machinery, shields and threat visualization. |
| **Member 3 — Sadhika Rana** | Threat prediction engine, sandstorm and sandworm assessment, regional forecasting, shield and impact modeling, advisory response logic, FastAPI integration, regression testing, production integration and deployment. |
| **Member 4 — Shruti Kumari** | Operational backend APIs, MongoDB integration, machinery management, maintenance and water reserve workflows. |
