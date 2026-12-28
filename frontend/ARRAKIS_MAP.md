# Arrakis Scan | Member 2 handover

## Start here

The public entry point is `src/components/arrakis-map/ArrakisMap.jsx`. The renderer takes complete snapshots via React props. All field names and units below are **provisional** pending team agreement. Keep schema translations in `data/adapter.js`. The map performs no fetches, navigation, mission allocation or prediction.

From the existing frontend folder, use Node 22.12+ and npm.

```sh
npm ci
node --test tests/*.test.js
npm run build
npm run preview -- --host 127.0.0.1
```

Open the printed address with `/#resource-mapping` and wait for the opening sequence. The integrated Arrakis Scan page explicitly opts into the demo. Select SP-742, enable Active Sites, then Risk Zones and Restricted. Reset the view with the crosshair. Use SP-750 to switch telemetry and SP-746 to clear it. These actions do not submit operational commands.

## Public component

Mount inside the existing MapSection or a relatively positioned parent with nonzero width and height. The canvas uses an absolute inset. All props are optional. Omitting data in external mode yields bare terrain. Pass a new array or Set when data changes. Keep unchanged collections referentially stable, especially sites.

| Prop | Type and default | Behaviour |
|---|---|---|
| demoMode | boolean, false | Only literal true enables scripted records. It overrides all five data arrays together. Filters and selection remain controlled. |
| sites | array, empty | Marker locations and overlay measurements |
| machinery | array, empty | Crawler snapshots linked to valid sites |
| threats | array, empty | Independent active events in sector coordinates |
| shields | array, empty | Protection linked by machineryId |
| missions | array, empty | Read-only telemetry linked by machineryId |
| siteRiskUpdates | array, empty | Optional risk updates joined to current sites by exact `siteId`; site positions remain map-owned. |
| activeFilters | Set or array of strings, resource-rich only | Empty collection hides all overlays. Markers remain selectable. |
| selectedId | string or null, null | Selected site. Unknown or removed IDs clear highlighting and readout. The owner clears its own panel. |
| onSelect | function, optional | Receives the complete normalized site on click, keyboard selection or fallback selection. Store its ID and resolve future details from current data. |
| onReady | function, optional | Receives a camera handle on 3D mount and null on cleanup. Pass a stable callback and clear stale handles. |

The camera handle exposes `zoomIn()`, `zoomOut()`, `resetCamera()` and `focusSite(id)`. Focus uses the latest committed sites and maximum zoom. Unknown IDs return false. Focusing and selecting are independent. A selection does not automatically move the camera. Call focus after new sites commit. Without WebGL 2, or after context loss, the current site's data collection remains available through a native selector. Camera methods are unavailable until 3D mounts again. Reload to retry after context loss.

| Filter | Display |
|---|---|
| resource-rich | Spice contours for readings of 80% or more |
| risk-zones | Low, moderate and high risk footprints plus storm and seismic effects |
| active-sites | Active footprints, supplied crawlers, associated shields and selected telemetry |
| restricted | Striped exclusion footprints |

## Member 1 integration

This example is relative to `src/components/arrakis-scan/`. The parent owns the latest snapshot, filters and selection. Use either the existing demo prop or the external inputs below. Never turn on demo mode automatically after a network failure.

```jsx
import { useCallback, useRef } from 'react';
import MapSection from './MapSection.jsx';
import ArrakisMap from '../arrakis-map/ArrakisMap.jsx';

export function ResourceMap({ snapshot, filters, selectedId, onSelectedId }) {
  const camera = useRef(null);
  const ready = useCallback(handle => { camera.current = handle; }, []);

  return (
    <MapSection>
      <ArrakisMap
        demoMode={false}
        sites={snapshot.sites}
        machinery={snapshot.machinery}
        threats={snapshot.threats}
        shields={snapshot.shields}
        missions={snapshot.missions}
        activeFilters={filters}
        selectedId={selectedId}
        onSelect={site => onSelectedId(site.id)}
        onReady={ready}
      />
    </MapSection>
  );
}
```

Use `camera.current?.focusSite(id)` in a parent action. Use `normalizeSites` from `data/adapter.js` if the panel also needs the normalized fields. Handle a missing selection and unavailable percentages before rendering Member 1's numeric meters. Keep the selected ID above the screen if it must survive navigation. The current Proceed callback still navigates only.

In `ArrakisScan.jsx`, replace the explicit demo mount with the controlled version when the team is ready. Update the summary counts, connection notice and panel from the same snapshot. The current page preserves its existing API calls and initial matching region metadata. The demo totals come from its displayed sites, including the union of restricted and high-risk IDs. The dashboard's DB count may differ. Coordinates, event expiry, mission authority and ID mappings still require team agreement.

## Example external snapshot

The example is JSON. Pass each collection as its own prop. Times, equipment assignment and decisions belong to the supplying system.

```json
{
  "demoMode": false,
  "activeFilters": ["resource-rich", "active-sites", "risk-zones", "restricted"],
  "selectedId": "SP-742",
  "sites": [
    {
      "id": "SP-742", "x": 0, "z": 1, "type": "Resource Rich Zone",
      "resourcePotential": 92, "estimatedAvailability": "~ 8.5M tons",
      "environmentalRiskLevel": 67, "siteStatus": "Active",
      "caution": "Elevated sand activity."
    }
  ],
  "machinery": [
    {
      "id": "CR-001", "siteId": "SP-742", "type": "crawler",
      "position": { "x": 3.1, "z": 1.8 }, "heading": 1.57,
      "status": "harvesting", "operational": true, "missionId": "MS-001"
    }
  ],
  "threats": [
    {
      "id": "ST-001", "kind": "storm", "label": "Sandstorm",
      "position": { "x": -12, "z": -7 }, "radius": 6.4,
      "severity": 0.86, "active": true
    },
    {
      "id": "SW-001", "kind": "worm", "label": "Seismic",
      "position": { "x": 10, "z": 6 }, "radius": 4.2,
      "severity": 0.95, "active": true
    }
  ],
  "shields": [
    {
      "id": "SH-001", "machineryId": "CR-001", "active": true,
      "activation": 1, "energy": 0.82, "integrity": 0.93, "radius": 2.1,
      "impact": { "active": true, "intensity": 0.65, "bearing": 1.2 }
    }
  ],
  "missions": [
    {
      "id": "MS-001", "machineryId": "CR-001", "siteId": "SP-742",
      "status": "Harvesting", "progress": 0.64, "load": 0.72,
      "resourceRemaining": 0.91
    }
  ]
}
```

## Validation and units

- Each array uses nonempty, unique string IDs. Strings are trimmed. First valid duplicate wins. Send finite JSON numbers and booleans. Missing collections, invalid references and unsupported records produce no matching visual. There is no implicit percentage conversion, coordinate projection or mock fill.
- Sector centre is (0, 0). X increases east from −48 to +48, Z south from −40 to +40. Coordinates and radii are fictional world units. Geographic degrees and kilometres require an upstream mapping. Y comes from terrainHeight(x, z). A decorative terrain margin surrounds the navigable region.
- **Sites** require id and x/z, also accepted under position. Optional siteStatus is Active, Surveyed or Restricted. Unknown status gets a neutral marker. Optional resourcePotential and environmentalRiskLevel use 0–100. Missing or invalid readings have no corresponding footprint. The risk label is derived from the numeric reading using cutoffs 34 and 67. Type, estimatedAvailability and caution are optional display strings. The selection callback returns flat x/z, the fields shown above and environmentalRisk. Extra wire fields are discarded.
- **Machinery** requires id, siteId, position, heading and status. Heading is radians around +Y from +Z toward +X. Type defaults to crawler, the only supported model. Optional operational false forces disabled. Optional missionId narrows the mission join. Moving, harvesting and evacuating use smooth position and shortest-angle interpolation. Idle, unloading and disabled snap to the received stopped transform. Use lowercase statuses `moving`, `harvesting`, `evacuating`, `idle`, `unloading`, `disabled`. Only harvesting spins the intake. Evacuation and unloading have distinct lamps. Disabled lamps go dark. Send successive transforms for movement. Speed alone does not advance a vehicle.
- **Threats** require id, kind, active true, position, radius from 0.01 through 128 and severity from 0 through 1. Optional label overrides the default. Use storm, worm or sandworm (alias of worm). The first four valid active events per kind have independent slots. Prioritise upstream. Remove or deactivate expired events. Particles and ripples animate locally. Supply new positions for motion. The renderer does not integrate velocity, predict arrival or infer severity.
- **Shields** require id, machineryId, boolean active and energy from 0 through 1. Optional activation defaults to full visibility when active. Optional integrity changes the tint and mesh. Optional radius is positive through 48, default 2.1. Impact needs active true, intensity and bearing in radians from +X toward +Z. Charge, integrity, activation and intensity are fractions. A false active flag hides the dome. Missing impacts produce no ripple. Supply measured charge separately from capacity.
- **Missions** require id and machineryId. Optional siteId must match when present. Status is a display string. Progress, load and resourceRemaining are optional fractions from 0 through 1. Missing readings are omitted. The first matching shield and mission per machine are used. The first machine at the selected site supplies the readout. Send consistent status and associations.

## Simulation and limits

Only `data/demo.js` and its fixtures supply demo routes and operational scenarios. The shared display clock runs while an operational layer is visible and pauses when both are off. Hidden demo threats can still affect simulated shields. External mode never runs the demo sampling functions. Changing filters does not modify the parent's data. With reduced motion the local animation clock freezes and external positions update directly.

Geometry persists across snapshots. Site changes update typed resource and risk buffers. Keep the sites array stable during high-frequency machinery updates. Full site changes recompute both fields. The renderer has no region streaming, persistence, scheduling, allocation logic or independent backend subscription. `siteRiskUpdates` is supplied by the page: finite storm, worm and combined risk indices (0–100) update a site only when the exact `siteId` matches. Unknown IDs and invalid records are ignored. The map retains its own coordinates and uses the matching site's sector position for risk and threat indicators. Their fixed visual radius is not a modeled physical threat footprint; the engine does not provide event locations or threat radii. The integrated regional demo and its site-to-region associations are synthetic. The scale bar remains decorative. Dense labels can still overlap. Test sustained performance and physical touch on presentation hardware.

## Verification on shaina

- Production build succeeded. The lazy map bundle is about 245 KB gzip. Vite still warns about the minified chunk size.
- 17 Node tests passed including the original terrain, overlay, demo motion and event checks. External tests cover invalid data, removal, limits, in-place field updates, camera bounds, machine states, interpolation and shield transitions.
- A temporary browser fixture exercised two storms and two worms, live position and measurement replacement, shield deactivation, missing selection, empty and malformed data, demo switching and context loss. The same WebGL context survived snapshot changes. Unmount released it. The empty scene settled to zero continuous redraws. Short samples measured about 30 FPS with the animated layers enabled. These are local observations, not hardware guarantees.
- For a manual regression, enable all four dashboard layers, select SP-750, zoom and reset, then return to Command and reopen. Test the snapshot above in a parent, replace sites and threats with empty arrays, then restore them without changing the component key.
